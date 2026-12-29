import React, { useState, useEffect, useRef } from 'react';
import { ResumeData, SeniorityLevel, EmploymentType, TemplateId } from '../../types/resume';
import { COUNTRIES, getCountryById } from '../../data/countries';
import { JOB_CATEGORIES } from '../../data/jobCategories';
import { generateSampleResume, SamplePersonaType } from '../../data/sampleResumes';
import { analyzeResumeATS } from '../../utils/atsScorer';
import { getCountryTemplateRecommendation } from '../../utils/countryTemplates';

import { PersonalEditor } from '../editor/PersonalEditor';
import { SummaryEditor } from '../editor/SummaryEditor';
import { ExperienceEditor } from '../editor/ExperienceEditor';
import { EducationEditor } from '../editor/EducationEditor';
import { SkillsEditor } from '../editor/SkillsEditor';
import { AdditionalSectionsEditor } from '../editor/AdditionalSectionsEditor';
import { DesignCustomizer } from '../editor/DesignCustomizer';
import { ResumeRenderer } from '../templates/ResumeRenderer';
import { OutputLanguageSelector } from '../common/OutputLanguageSelector';
import { useOutputLanguage } from '../../i18n/useOutputLanguage';
import { ATSJobMatcherModal } from '../ats/ATSJobMatcherModal';
import { WorkflowNavigation, WorkflowStep } from '../common/WorkflowNavigation';
import { UnifiedDownloadButton, DownloadFormatOption } from '../common/UnifiedDownloadButton';
import { exportResumeToDocx, exportResumeToTxt, exportResumeToHtml } from '../../utils/documentExport';
import { useTranslation } from '../../context/LanguageContext';

import confetti from 'canvas-confetti';
import { 
  Download, Printer, Undo2, Redo2, Sparkles, FileText, 
  Settings, ZoomIn, ZoomOut, RotateCcw, Save, Upload, 
  Check, AlertTriangle, Layers, User, Briefcase, GraduationCap, 
  Wrench, Globe, ArrowRight, Cloud, CheckCircle2, X, ShieldCheck
} from 'lucide-react';

interface ResumeBuilderViewProps {
  initialResumeData?: ResumeData;
  onDataChange?: (data: ResumeData) => void;
  onOpenCloudResumes?: () => void;
}

type EditorTab = 
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'more'
  | 'design';

export const ResumeBuilderView: React.FC<ResumeBuilderViewProps> = ({
  initialResumeData,
  onDataChange,
  onOpenCloudResumes
}) => {
  const { t } = useTranslation();

  // Language of the document being built (section headings and fixed phrases).
  const {
    language: outputLanguage,
    setLanguage: setOutputLanguage,
    countryLanguages,
  } = useOutputLanguage();

  // Current active resume data state
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    if (initialResumeData) return initialResumeData;
    const saved = localStorage.getItem('globecareer_resume_data') || localStorage.getItem('globecv_resume_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return generateSampleResume('us', 'experienced');
  });

  // Undo / Redo history stack
  const [history, setHistory] = useState<ResumeData[]>([resumeData]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const isUndoRedoAction = useRef(false);

  // Active section tab
  const [activeTab, setActiveTab] = useState<EditorTab>('personal');

  // Preview zoom. zoomFactor 1 = "fit the pane": the scale is measured from the
  // preview container, so on a phone the sheet fits the screen instead of being
  // clipped (a fixed 85% scale left most of the page off-screen at 390 px).
  const [zoomFactor, setZoomFactor] = useState<number>(1);
  const [previewWidth, setPreviewWidth] = useState<number>(0);

  // Preview container ref for section-aware scrolling
  const previewScrollRef = useRef<HTMLDivElement>(null);

  const paperWidthPx = resumeData.design.paperSize === 'letter' ? 816 : 794; // 8.5in / 210mm at 96 dpi
  const previewPad = previewWidth < 640 ? 24 : 64; // p-3 (24px total) on mobile, sm:p-8 (64px) above
  const fitScale = previewWidth > 0
    ? Math.min(1, Math.max(0.3, (previewWidth - previewPad) / paperWidthPx))
    : 0.85;
  const effectiveZoom = Math.min(1.3, Math.max(0.3, fitScale * zoomFactor));

  useEffect(() => {
    const el = previewScrollRef.current;
    if (!el) return;
    const update = () => setPreviewWidth(el.clientWidth);
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Modals & indicators
  const [isATSModalOpen, setIsATSModalOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string>('Auto-saved locally');
  const [showImportModal, setShowImportModal] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState('');

  // Toolbar menus are click-driven (not hover-driven) so they stay open while
  // the pointer travels to an item, and work on touch devices too.
  const [showSampleMenu, setShowSampleMenu] = useState(false);
  const [showBackupMenu, setShowBackupMenu] = useState(false);
  const sampleMenuRef = useRef<HTMLDivElement>(null);
  const backupMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showSampleMenu && !showBackupMenu) return;
    const onDocDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (showSampleMenu && !sampleMenuRef.current?.contains(target)) setShowSampleMenu(false);
      if (showBackupMenu && !backupMenuRef.current?.contains(target)) setShowBackupMenu(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowSampleMenu(false);
        setShowBackupMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showSampleMenu, showBackupMenu]);

  const country = getCountryById(resumeData.targetCountryId);
  const atsResult = analyzeResumeATS(resumeData);

  // Workflow steps definition
  const WORKFLOW_STEPS: WorkflowStep[] = [
    { id: 'personal', label: t('builder.stepPersonal', 'Personal'), description: 'Contact & personal details' },
    { id: 'summary', label: t('builder.stepSummary', 'Summary'), description: 'Professional objective' },
    { id: 'experience', label: t('builder.stepExperience', 'Experience'), description: 'Work history' },
    { id: 'education', label: t('builder.stepEducation', 'Education'), description: 'Degrees & schools' },
    { id: 'skills', label: t('builder.stepSkills', 'Skills'), description: 'Technical & soft competencies' },
    { id: 'more', label: t('builder.stepMore', 'More'), description: 'Certifications & languages' },
    { id: 'design', label: t('builder.stepDesign', 'Design'), description: 'Template & typography' },
  ];

  // Auto-scroll preview to the section currently being edited
  useEffect(() => {
    if (!previewScrollRef.current) return;
    const targetSection = activeTab === 'design' ? 'personal' : activeTab;
    const sectionEl = previewScrollRef.current.querySelector<HTMLElement>(`[data-resume-section="${targetSection}"]`);
    if (sectionEl) {
      sectionEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      sectionEl.classList.add('ring-2', 'ring-blue-500/50', 'rounded-lg', 'transition-all');
      const timer = setTimeout(() => {
        sectionEl.classList.remove('ring-2', 'ring-blue-500/50');
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  // Sync to local storage & parent
  useEffect(() => {
    localStorage.setItem('globecareer_resume_data', JSON.stringify(resumeData));
    localStorage.setItem('globecv_resume_data', JSON.stringify(resumeData));
    onDataChange?.(resumeData);

    if (isUndoRedoAction.current) {
      isUndoRedoAction.current = false;
      return;
    }

    // Push to undo stack
    setHistory(prev => {
      const newHist = prev.slice(0, historyIndex + 1);
      newHist.push(resumeData);
      return newHist.slice(-25); // retain last 25 states
    });
    setHistoryIndex(prev => Math.min(prev + 1, 24));
    setSaveStatus('Saved');
    const timer = setTimeout(() => setSaveStatus('All changes saved'), 2000);
    return () => clearTimeout(timer);
  }, [resumeData]);

  // Undo / Redo Handlers
  const handleUndo = () => {
    if (historyIndex > 0) {
      isUndoRedoAction.current = true;
      const targetIndex = historyIndex - 1;
      setHistoryIndex(targetIndex);
      setResumeData(history[targetIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      isUndoRedoAction.current = true;
      const targetIndex = historyIndex + 1;
      setHistoryIndex(targetIndex);
      setResumeData(history[targetIndex]);
    }
  };

  // Change Country handler: adapts paper size, photo defaults, phone code, and legal notices
  const handleCountryChange = (newCountryId: string) => {
    const newCountry = getCountryById(newCountryId);
    const rec = getCountryTemplateRecommendation(newCountryId);
    const shouldShowPhoto = rec.formattingNotes.photoIsStandard;

    const updated: ResumeData = {
      ...resumeData,
      targetCountryId: newCountryId,
      design: {
        ...resumeData.design,
        paperSize: newCountry.paperSize,
        showPhoto: shouldShowPhoto,
        templateId: rec.templateId
      },
      personal: {
        ...resumeData.personal,
        country: newCountry.name,
        hasPhoto: shouldShowPhoto,
        phone: resumeData.personal.phone?.startsWith('+') 
          ? `${newCountry.phonePrefix} ${resumeData.personal.phone.split(' ').slice(1).join(' ')}` 
          : `${newCountry.phonePrefix} 555-0149`,
        gdprConsentClause: newCountry.personalDataRules.requiresGDPRClause ? newCountry.personalDataRules.gdprClauseText : undefined
      }
    };
    setResumeData(updated);
  };

  // Reset to blank or sample
  const handleLoadSample = (persona: SamplePersonaType = 'experienced') => {
    const sample = generateSampleResume(resumeData.targetCountryId, persona, resumeData.targetJobCategory);
    setResumeData(sample);
  };

  const handleResetBlank = () => {
    if (window.confirm('Reset resume to a blank canvas? Entered information will be cleared.')) {
      const blank: ResumeData = {
        id: `resume-${Date.now()}`,
        targetCountryId: resumeData.targetCountryId,
        targetJobCategory: resumeData.targetJobCategory,
        seniority: 'Mid-Level (3-6 yrs)',
        employmentType: 'Full-time',
        lastModified: Date.now(),
        personal: {
          fullName: '',
          jobTitle: '',
          email: '',
          phone: `${country.phonePrefix} `,
          city: '',
          stateOrRegion: '',
          country: country.name,
          hasPhoto: false
        },
        summary: '',
        experience: [],
        education: [],
        skills: [],
        certifications: [],
        projects: [],
        languages: [],
        awards: [],
        volunteer: [],
        publications: [],
        references: [],
        referencesUponRequestOnly: true,
        customSections: [],
        sectionsOrder: [
          { id: 'summary', title: 'Professional Summary', enabled: true },
          { id: 'experience', title: 'Work Experience', enabled: true },
          { id: 'education', title: 'Education', enabled: true },
          { id: 'skills', title: 'Skills & Competencies', enabled: true },
          { id: 'certifications', title: 'Certifications', enabled: true },
          { id: 'projects', title: 'Projects', enabled: true },
          { id: 'languages', title: 'Languages', enabled: true },
          { id: 'references', title: 'References', enabled: true }
        ],
        design: {
          templateId: 'ats_classic',
          fontFamily: 'sans',
          fontSize: 'normal',
          spacing: 'normal',
          accentColor: '#1e3a8a',
          paperSize: country.paperSize,
          showPhoto: false,
          photoShape: 'circle',
          photoPosition: 'top-right'
        }
      };
      setResumeData(blank);
    }
  };

  // Export Handlers
  const handlePrintPDF = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.85 }
      });
    } catch (e) {
      // ignore
    }
    const originalTitle = document.title;
    document.title = `${resumeData.personal.fullName || 'Resume'}_${country.name}_CV`;
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  const handleDownloadDocx = () => {
    const filename = `${resumeData.personal.fullName || 'Resume'}_${country.name}_${resumeData.design.templateId}`;
    exportResumeToDocx(resumeData, filename, { language: outputLanguage });
    try {
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.85 }
      });
    } catch (e) {
      // ignore
    }
  };

  const handleDownloadJSON = () => {
    const blob = new Blob([JSON.stringify(resumeData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GlobeCareer_${resumeData.personal.fullName || 'Draft'}_Backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFinishResume = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }
    setShowCompletionModal(true);
  };

  const downloadFormats: DownloadFormatOption[] = [
    {
      id: 'pdf',
      label: 'Vector PDF Document',
      extension: '.pdf',
      description: 'Print-ready vector PDF formatted for direct applications',
      badge: 'Recommended',
      isPrimary: true,
      onExport: () => handlePrintPDF()
    },
    {
      id: 'docx',
      label: 'Microsoft Word (.docx)',
      extension: '.docx',
      description: 'Native editable Word document with structured headers and tables',
      badge: 'Editable',
      onExport: () => handleDownloadDocx()
    },
    {
      id: 'txt',
      label: 'Clean ATS Plain Text',
      extension: '.txt',
      description: 'Standard text layout optimized for corporate applicant tracking systems',
      badge: 'ATS-Friendly',
      onExport: () => {
        const filename = `${resumeData.personal.fullName || 'Resume'}_${country.name}_ATS`;
        exportResumeToTxt(resumeData, filename, { language: outputLanguage });
      }
    },
    {
      id: 'html',
      label: 'Standalone Web Resume',
      extension: '.html',
      description: 'Self-contained HTML file viewable in any web browser without software',
      badge: 'Web',
      onExport: () => {
        const filename = `${resumeData.personal.fullName || 'Resume'}_${country.name}_Web`;
        exportResumeToHtml(resumeData, filename, { language: outputLanguage });
      }
    },
    {
      id: 'json',
      label: 'GlobeCareer JSON Backup',
      extension: '.json',
      description: 'Full data backup to restore or transfer to other devices',
      badge: 'Backup',
      onExport: () => handleDownloadJSON()
    }
  ];

  const handleImportJSON = () => {
    try {
      const parsed = JSON.parse(importJsonText);
      if (!parsed.personal || !parsed.targetCountryId) {
        throw new Error('Invalid GlobeCareer resume JSON schema.');
      }
      setResumeData(parsed);
      setShowImportModal(false);
      setImportJsonText('');
      setImportError('');
    } catch (err: any) {
      setImportError(err.message || 'Invalid JSON format. Please verify and try again.');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 flex flex-col">
      {/* The builder UI is a dense editor with no visual page title; this H1 keeps
          the page accessible and gives the document a single, unique heading. */}
      <h1 className="sr-only">Free International Resume Builder</h1>
      {/* Top Application Ribbon */}
      <div className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 py-2.5 sticky top-0 z-30 shadow-xs no-print">
        <div className="max-w-[1700px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left Controls: Country & Job Repertoire */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {/* Country Selector */}
            <div className="flex items-center gap-1 min-w-0 max-w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 px-2 py-1.5 rounded-xl shadow-xs">
              <span className="text-xs leading-none shrink-0">{country.flag}</span>
              <select
                value={resumeData.targetCountryId}
                onChange={(e) => handleCountryChange(e.target.value)}
                aria-label="Target country and CV terminology"
                className="bg-transparent text-xs font-bold text-neutral-800 dark:text-neutral-200 focus:outline-none cursor-pointer pr-0.5 min-w-0 max-w-[9rem] truncate"
              >
                {COUNTRIES.map(c => (
                  <option key={c.id} value={c.id} className="dark:bg-neutral-900">
                    {c.cvTerminology === 'Resume' ? c.name : `${c.name} (${c.cvTerminology})`}
                  </option>
                ))}
              </select>
            </div>

            {/* Job Category Selector */}
            <select
              value={resumeData.targetJobCategory}
              onChange={(e) => setResumeData({ ...resumeData, targetJobCategory: e.target.value })}
              aria-label="Target job category"
              className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs font-semibold px-2.5 py-1.5 rounded-xl text-neutral-800 dark:text-neutral-200 focus:outline-none cursor-pointer shadow-xs max-w-[190px] truncate"
            >
              {JOB_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id} className="dark:bg-neutral-900">
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Undo / Redo */}
            <div className="flex items-center gap-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg p-0.5">
              <button
                type="button"
                disabled={historyIndex <= 0}
                onClick={handleUndo}
                className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 disabled:opacity-30 rounded transition-colors"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={historyIndex >= history.length - 1}
                onClick={handleRedo}
                className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 disabled:opacity-30 rounded transition-colors"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-[11px] text-neutral-400 font-medium hidden xl:inline">
              {saveStatus}
            </span>
          </div>

          {/* Right Action Tools: ATS Score, Samples, Export DOCX, Print PDF.
              flex-wrap + min-w-0 lets the cluster reflow onto a second line on
              narrow phones instead of forcing page-level horizontal scroll. */}
          <div className="flex items-center gap-2 flex-wrap justify-end min-w-0 ms-auto">
            {/* ATS Score Button */}
            <button
              type="button"
              onClick={() => setIsATSModalOpen(true)}
              className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-xl hover:bg-blue-100 flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('ats.badge', 'ATS Score')}: {atsResult.score}/100</span>
            </button>

            {/* ATS Guardrail Status */}
            {['ats_classic', 'ivy_compact', 'uk_corporate', 'nordic_minimal'].includes(resumeData.design.templateId) && (
              <button
                type="button"
                onClick={() => setIsATSModalOpen(true)}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-xl hover:bg-emerald-100 transition-colors shadow-xs cursor-pointer"
                title="Single-column ATS format locked. Click to run ATS audit."
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden lg:inline">ATS Mode Active</span>
              </button>
            )}

            {/* Right toolbar actions, in this order: Fill Sample, Output
                Language, Download, then Backup & Import. */}
            <div className="flex flex-wrap items-center justify-end gap-2 min-w-0 max-w-full">
              {/* Load Sample Dropdown */}
              <div className="relative shrink-0" ref={sampleMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowSampleMenu(v => !v)}
                  aria-haspopup="menu"
                  aria-expanded={showSampleMenu}
                  className="px-2.5 py-1.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 rounded-xl hover:bg-neutral-50 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-neutral-400" />
                  Fill Sample
                </button>
                <div
                  role="menu"
                  className={`absolute right-0 mt-1 w-48 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl py-1 z-50 text-xs ${showSampleMenu ? 'block' : 'hidden'}`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { setShowSampleMenu(false); handleLoadSample('experienced'); }}
                    className="w-full text-left px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                  >
                    Senior Professional
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { setShowSampleMenu(false); handleLoadSample('graduate'); }}
                    className="w-full text-left px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                  >
                    Recent Graduate
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { setShowSampleMenu(false); handleLoadSample('career_changer'); }}
                    className="w-full text-left px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                  >
                    Career Transition
                  </button>
                  <div className="border-t border-neutral-100 dark:border-neutral-800 my-1"></div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { setShowSampleMenu(false); handleResetBlank(); }}
                    className="w-full text-left px-3 py-2 hover:bg-red-50 text-red-600"
                  >
                    Reset to Blank Canvas
                  </button>
                </div>
              </div>

              {/* Language of the document */}
              <OutputLanguageSelector
                variant="inline"
                size="sm"
                language={outputLanguage}
                onChange={setOutputLanguage}
                countryLanguages={countryLanguages}
              />

              {/* Unified Download Button */}
              <UnifiedDownloadButton
                documentTitle="Resume"
                formats={downloadFormats}
                size="sm"
              />

              {/* Backup & Import: cloud library, JSON backup, JSON restore */}
              <div className="relative shrink-0" ref={backupMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowBackupMenu(v => !v)}
                  aria-haspopup="menu"
                  aria-expanded={showBackupMenu}
                  className="inline-flex h-7 items-center gap-1.5 px-2 text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-700/60 cursor-pointer"
                  title={t('builder.backupImport', 'Backup & Import')}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline text-[11px] font-semibold">Backup</span>
                </button>
                <div
                  role="menu"
                  className={`absolute right-0 mt-1 w-52 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl py-1 z-50 text-xs ${showBackupMenu ? 'block' : 'hidden'}`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { setShowBackupMenu(false); onOpenCloudResumes?.(); }}
                    className="w-full flex items-center gap-2 text-left px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                  >
                    <Cloud className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    Cloud Saved Resume
                  </button>
                  <div className="border-t border-neutral-100 dark:border-neutral-800 my-1"></div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { setShowBackupMenu(false); handleDownloadJSON(); }}
                    className="w-full text-left px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                  >
                    Download JSON Backup
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { setShowBackupMenu(false); setShowImportModal(true); }}
                    className="w-full text-left px-3 py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
                  >
                    Import JSON Draft
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace Split View */}
      <div className="max-w-[1700px] mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 lg:divide-x divide-neutral-200 dark:divide-neutral-800 print:block print:w-full print:m-0 print:p-0">
        {/* LEFT COLUMN: EDITOR SECTIONS */}
        <div className="lg:col-span-5 xl:col-span-5 bg-white dark:bg-neutral-900 flex flex-col h-[calc(100vh-55px)] overflow-hidden no-print">
          {/* Sub-navigation tabs */}
          <div className="flex items-center gap-1 p-2 bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 overflow-x-auto no-scrollbar shrink-0 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('personal')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'personal' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              {t('builder.stepPersonal', 'Personal')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'summary' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {t('builder.stepSummary', 'Summary')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('experience')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'experience' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              {t('builder.stepExperience', 'Experience')} ({resumeData.experience?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('education')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'education' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              {t('builder.stepEducation', 'Education')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'skills' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              {t('builder.stepSkills', 'Skills')} ({resumeData.skills?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('more')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'more' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {t('builder.stepMore', 'More')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('design')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'design' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              {t('builder.stepDesign', 'Design')}
            </button>
          </div>

          {/* Tab content area */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {activeTab === 'personal' && (
              <PersonalEditor data={resumeData} onChange={setResumeData} />
            )}
            {activeTab === 'summary' && (
              <SummaryEditor data={resumeData} onChange={setResumeData} />
            )}
            {activeTab === 'experience' && (
              <ExperienceEditor data={resumeData} onChange={setResumeData} />
            )}
            {activeTab === 'education' && (
              <EducationEditor data={resumeData} onChange={setResumeData} />
            )}
            {activeTab === 'skills' && (
              <SkillsEditor data={resumeData} onChange={setResumeData} />
            )}
            {activeTab === 'more' && (
              <AdditionalSectionsEditor data={resumeData} onChange={setResumeData} />
            )}
            {activeTab === 'design' && (
              <DesignCustomizer data={resumeData} onChange={setResumeData} />
            )}

            {/* Guided Step-by-Step Workflow Navigation */}
            <WorkflowNavigation
              steps={WORKFLOW_STEPS}
              currentStepId={activeTab}
              onStepChange={(stepId) => setActiveTab(stepId as EditorTab)}
              onFinish={handleFinishResume}
              finishLabel="Complete & Preview Resume"
              className="mt-8 pb-24"
            />
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE RESUME PREVIEW */}
        <div className="lg:col-span-7 xl:col-span-7 bg-neutral-200/70 dark:bg-neutral-950 flex flex-col h-[calc(100vh-55px)] overflow-hidden print:h-auto print:overflow-visible print:bg-white print:p-0 print:m-0 print:block print:w-full">
          {/* Preview Toolbar */}
          <div className="p-3 bg-neutral-100/90 dark:bg-neutral-900/90 border-b border-neutral-300 dark:border-neutral-800 flex items-center justify-between gap-4 shrink-0 no-print">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider">
                Live Document Preview
              </span>
              <span className="text-[11px] text-neutral-500 font-mono">
                [{country.paperSize.toUpperCase()}] · {country.cvTerminology}
              </span>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1.5 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 px-2 py-1 rounded-xl shadow-xs">
              <button
                type="button"
                onClick={() => setZoomFactor(prev => Math.max(0.8, prev - 0.1))}
                className="p-1 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono font-medium text-neutral-700 dark:text-neutral-300 w-12 text-center">
                {Math.round(effectiveZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomFactor(prev => Math.min(1.5, prev + 0.1))}
                className="p-1 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomFactor(1)}
                className="text-[10px] text-neutral-400 hover:text-neutral-600 pl-1 border-l"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Scaled Render Container with Section Auto-Scroll Ref */}
          <div 
            ref={previewScrollRef}
            className={`flex-1 overflow-auto p-3 sm:p-8 flex items-start print:overflow-visible print:p-0 print:m-0 print:block print:w-full scroll-smooth ${effectiveZoom * paperWidthPx > previewWidth - previewPad + 1 ? 'justify-start' : 'justify-center'}`}
          >
            <ResumeRenderer data={resumeData} scale={effectiveZoom} outputLanguage={outputLanguage} />
          </div>
        </div>
      </div>

      {/* ATS Job Matcher & Scanner Modal */}
      <ATSJobMatcherModal
        isOpen={isATSModalOpen}
        onClose={() => setIsATSModalOpen(false)}
        data={resumeData}
      />

      {/* Import JSON Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-2xl p-6 space-y-4 border border-neutral-200 dark:border-neutral-800 shadow-2xl">
            <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              Import GlobeCareer JSON Draft
            </h3>
            <p className="text-xs text-neutral-500">
              Paste your previously exported GlobeCareer JSON payload below to restore your work:
            </p>
            <textarea
              rows={8}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder='Paste JSON here (e.g. { "personal": { ... } })'
              className="w-full p-3 font-mono text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:outline-none"
            />
            {importError && (
              <p className="text-xs text-red-600 font-medium">{importError}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportJSON}
                className="px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700"
              >
                Import Draft
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Completion & Preview Celebration Modal */}
      {showCompletionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl p-6 sm:p-8 space-y-6 border border-neutral-200 dark:border-neutral-800 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowCompletionModal(false)}
              className="absolute top-5 right-5 p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Workflow Completed
                </span>
                <h3 className="text-xl font-extrabold text-neutral-900 dark:text-neutral-100">
                  Your Resume is Ready!
                </h3>
              </div>
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Congratulations! Your CV is formatted for <strong>{country.name}</strong> standards, calibrated for applicant tracking systems, and ready for job applications.
            </p>

            <div className="p-4 bg-neutral-50 dark:bg-neutral-800/60 rounded-2xl border border-neutral-200 dark:border-neutral-700 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-neutral-500">Applicant:</span>
                <span className="font-bold text-neutral-800 dark:text-neutral-200">{resumeData.personal.fullName || 'Alex Rivera'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-500">Target Country:</span>
                <span className="font-semibold">{country.flag} {country.name} ({country.paperSize.toUpperCase()})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-500">ATS Score:</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">{atsResult.score} / 100 ({atsResult.score >= 80 ? 'ATS High Match' : atsResult.score >= 60 ? 'Good' : 'Needs Optimization'})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-500">Selected Template:</span>
                <span className="font-mono text-[11px] font-semibold">{resumeData.design.templateId}</span>
              </div>
            </div>

            {/* Quick Export Choices */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
                Quick Download Options
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handlePrintPDF();
                    setShowCompletionModal(false);
                  }}
                  className="p-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-emerald-400" />
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadDocx();
                    setShowCompletionModal(false);
                  }}
                  className="p-3 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4 text-blue-600" />
                  <span>Download DOCX</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => {
                  setShowCompletionModal(false);
                  setIsATSModalOpen(true);
                }}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Review Full ATS Report</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCompletionModal(false)}
                className="px-4 py-2 text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-xl transition-colors cursor-pointer"
              >
                Keep Editing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Static FAQ below the editor: answers the questions people search for
          before choosing a free ATS resume builder, and gives the page indexable text. */}
      <section className="no-print bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 px-4 py-10 print:hidden">
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Free ATS resume builder: common questions
          </h2>
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
            {[
              {
                q: 'Is this ATS resume builder free?',
                a: 'Yes. You can write your resume in the builder and download it as PDF or DOCX without paying. There is no watermark and no paywall before download.'
              },
              {
                q: 'Does this free resume builder make an ATS-friendly CV?',
                a: 'Yes. The templates use a single column, standard section headings and selectable text, so applicant tracking systems such as Workday, Taleo, Greenhouse and Lever can read your job titles, dates, skills and education in the right order. The builder also checks your keywords against the job description as you write.'
              },
              {
                q: 'Which country formats does the CV maker support?',
                a: 'Choose from 47 country standards. The builder sets the local document name (resume or CV), the paper size (US Letter or A4), the date order and the photo convention, so the same content is ready for each market.'
              }
            ].map((item) => (
              <details key={item.q} className="group py-3">
                <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  <span>{item.q}</span>
                  <span className="text-neutral-400 group-open:rotate-45 transition-transform shrink-0">+</span>
                </summary>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
