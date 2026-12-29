import React, { useState } from 'react';
import {
  User,
  Copy,
  Check,
  Download,
  Sparkles,
  RotateCcw,
  Briefcase,
  Share2,
  ArrowRight,
  FileText,
  Building,
  GraduationCap,
  Layers,
  Globe,
  Search,
  BookOpen,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { BIO_TEMPLATES, BIO_CATEGORIES, BioTemplate } from '../../data/bioTemplates';
import { WorkflowNavigation, WorkflowStep } from '../common/WorkflowNavigation';
import { OutputLanguageSelector } from '../common/OutputLanguageSelector';
import { useOutputLanguage } from '../../i18n/useOutputLanguage';
import { buildBio } from '../../i18n/generation';

export type BioTone = 'professional' | 'executive' | 'creative' | 'friendly' | 'academic';
export type BioPerspective = 'first' | 'third';
export type BioLength = 'short' | 'medium' | 'extended';

interface BioFormData {
  fullName: string;
  currentRole: string;
  companyOrBrand: string;
  yearsOfExperience: string;
  coreSkills: string;
  keyAchievements: string;
  educationOrCert: string;
  personalTouch: string;
  tone: BioTone;
  perspective: BioPerspective;
}

const INITIAL_FORM: BioFormData = {
  fullName: '',
  currentRole: '',
  companyOrBrand: '',
  yearsOfExperience: '7',
  coreSkills: '',
  keyAchievements: '',
  educationOrCert: '',
  personalTouch: '',
  tone: 'professional',
  perspective: 'third',
};

export const ProfessionalBioGenerator: React.FC<{
  initialView?: 'generator' | 'templates';
  initialTab?: 'generator' | 'templates';
  onNavigate?: (page: string) => void;
}> = ({ initialView, initialTab, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'generator' | 'templates'>(initialTab || initialView || 'generator');
  // There are two URLs and one component: /bio-templates is the template
  // library, /bio-generator is the tool. The reading copy below is chosen from
  // the URL that was opened, not from the tab the reader clicks, so the two
  // pages answer two different questions instead of repeating one page twice.
  const isLibrary = (initialTab || initialView) === 'templates';
  const [formData, setFormData] = useState<BioFormData>(INITIAL_FORM);
  const [generatedBio, setGeneratedBio] = useState<{
    short: string;
    medium: string;
    extended: string;
  } | null>(null);

  const [activeLength, setActiveLength] = useState<BioLength>('medium');
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Language of the generated biography (independent of the site UI language).
  const {
    language: outputLanguage,
    setLanguage: setOutputLanguage,
    info: outputLanguageInfo,
    countryLanguages,
  } = useOutputLanguage();

  // Guided step-by-step workflow, matching the Resume Builder stepper.
  const BIO_STEPS: WorkflowStep[] = [
    { id: 'identity', label: 'Identity', description: 'Name, role and experience' },
    { id: 'expertise', label: 'Expertise', description: 'Skills, achievements and background' },
    { id: 'style', label: 'Style', description: 'Voice, tone and perspective' },
  ];
  const [currentStep, setCurrentStep] = useState<string>('identity');
  const canProceed =
    currentStep !== 'identity' ||
    (formData.fullName.trim().length > 0 && formData.currentRole.trim().length > 0);

  // Template Library Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [templatePerspective, setTemplatePerspective] = useState<BioPerspective>('third');
  const [templateLength, setTemplateLength] = useState<BioLength>('medium');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setValidationError(null);
  };

  const loadPreset = (presetData: Partial<BioFormData>) => {
    setFormData(prev => ({ ...prev, ...presetData }));
    setValidationError(null);
  };

  const useTemplate = (tpl: BioTemplate) => {
    const newFormData: BioFormData = {
      fullName: tpl.defaultData.fullName,
      currentRole: tpl.defaultData.currentRole,
      companyOrBrand: tpl.defaultData.companyOrBrand,
      yearsOfExperience: tpl.defaultData.yearsOfExperience,
      coreSkills: tpl.defaultData.coreSkills,
      keyAchievements: tpl.defaultData.keyAchievements,
      educationOrCert: tpl.defaultData.educationOrCert,
      personalTouch: tpl.defaultData.personalTouch,
      tone: tpl.defaultData.tone,
      perspective: tpl.defaultData.perspective,
    };

    setFormData(newFormData);
    setValidationError(null);

    // Auto-generate bios using template's sample outputs
    const sample = tpl.defaultData.perspective === 'first' ? tpl.sampleOutputs.firstPerson : tpl.sampleOutputs.thirdPerson;
    setGeneratedBio({
      short: sample.short,
      medium: sample.medium,
      extended: sample.extended,
    });

    setActiveTab('generator');
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const generateBios = () => {
    if (!formData.fullName.trim()) {
      setValidationError('Please provide your full name.');
      return;
    }
    if (!formData.currentRole.trim()) {
      setValidationError('Please provide your current or target professional role.');
      return;
    }

    // Non-English output is generated natively from the selected language's
    // own sentence frames; the English path below is unchanged.
    if (outputLanguage !== 'en') {
      setGeneratedBio(
        buildBio(outputLanguage, {
          name: formData.fullName.trim(),
          role: formData.currentRole.trim(),
          company: formData.companyOrBrand.trim(),
          years: formData.yearsOfExperience.trim(),
          skills: formData.coreSkills.trim(),
          achievement: formData.keyAchievements.trim(),
          education: formData.educationOrCert.trim(),
          personal: formData.personalTouch.trim(),
          tone: formData.tone,
          perspective: formData.perspective,
        })
      );
      return;
    }

    const name = formData.fullName.trim();
    const role = formData.currentRole.trim();
    const org = formData.companyOrBrand.trim();
    const orgPhrase = org ? ` at ${org}` : '';
    const years = formData.yearsOfExperience.trim();
    const expPhrase = years ? `over ${years} years of experience` : 'extensive industry experience';
    const skills = formData.coreSkills.trim() || 'strategic leadership and technical innovation';
    const achievements = formData.keyAchievements.trim();
    const edu = formData.educationOrCert.trim();
    const personal = formData.personalTouch.trim();

    const isFirst = formData.perspective === 'first';

    let shortText = '';
    let mediumText = '';
    let extendedText = '';

    if (formData.tone === 'executive') {
      shortText = isFirst
        ? `I am a ${role}${orgPhrase} specializing in ${skills}. With ${expPhrase}, I drive high-impact organizational transformation and operational scale.`
        : `${name} is a ${role}${orgPhrase} specializing in ${skills}. With ${expPhrase}, ${name.split(' ')[0]} drives high-impact organizational transformation and operational scale.`;

      mediumText = isFirst
        ? `I am a ${role}${orgPhrase} with ${expPhrase} leading strategic initiatives in ${skills}. Throughout my career, I have focused on building resilient systems and sustainable business value${achievements ? `, having recently ${achievements}` : ''}. ${edu ? `I hold credentials including ${edu}.` : ''}`
        : `${name} is a ${role}${orgPhrase} with ${expPhrase} leading strategic initiatives in ${skills}. Recognized for executive stewardship and cross-functional alignment, ${name.split(' ')[0]} has focused on building resilient systems and sustainable business value${achievements ? `, having recently ${achievements}` : ''}. ${edu ? `${name.split(' ')[0]} holds credentials including ${edu}.` : ''}`;

      extendedText = `${mediumText} ${personal ? (isFirst ? `Beyond executive leadership, ${personal}.` : `Outside of professional commitments, ${personal}.`) : ''}`;

    } else if (formData.tone === 'creative') {
      shortText = isFirst
        ? `I'm a ${role}${orgPhrase} dedicated to crafting meaningful work at the intersection of ${skills}.`
        : `${name} is a ${role}${orgPhrase} dedicated to crafting meaningful work at the intersection of ${skills}.`;

      mediumText = isFirst
        ? `I'm a ${role}${orgPhrase} with ${expPhrase} shaping modern solutions in ${skills}. My approach pairs creative rigor with purposeful execution${achievements ? `, including ${achievements}` : ''}. ${personal ? `When I'm not creating, ${personal}.` : ''}`
        : `${name} is a ${role}${orgPhrase} with ${expPhrase} shaping modern solutions in ${skills}. Pairing creative rigor with purposeful execution, ${name.split(' ')[0]} delivers human-centered impact${achievements ? `, including ${achievements}` : ''}. ${personal ? `Outside of studio work, ${personal}.` : ''}`;

      extendedText = `${mediumText} ${edu ? (isFirst ? `I earned credentials in ${edu}.` : `${name.split(' ')[0]} holds credentials including ${edu}.`) : ''}`;

    } else {
      // Professional default
      shortText = isFirst
        ? `I am a ${role}${orgPhrase} specializing in ${skills} with ${expPhrase} delivering measurable career results.`
        : `${name} is a ${role}${orgPhrase} specializing in ${skills} with ${expPhrase} delivering measurable industry results.`;

      mediumText = isFirst
        ? `I am a ${role}${orgPhrase} with ${expPhrase} driving impactful outcomes in ${skills}. I bring a disciplined commitment to excellence and collaborative problem-solving${achievements ? `, having ${achievements}` : ''}. ${edu ? `My background includes ${edu}.` : ''}`
        : `${name} is a ${role}${orgPhrase} with ${expPhrase} driving impactful outcomes in ${skills}. Bringing a disciplined commitment to excellence and collaborative problem-solving, ${name.split(' ')[0]} has demonstrated consistent performance${achievements ? `, having ${achievements}` : ''}. ${edu ? `${name.split(' ')[0]} holds credentials including ${edu}.` : ''}`;

      extendedText = `${mediumText} ${personal ? (isFirst ? `Outside of work, ${personal}.` : `In their personal time, ${personal}.`) : ''}`;
    }

    setGeneratedBio({
      short: shortText.trim(),
      medium: mediumText.trim(),
      extended: extendedText.trim(),
    });
  };

  const currentDisplayBio = generatedBio ? generatedBio[activeLength] : '';

  const handleCopy = async () => {
    if (!currentDisplayBio) return;
    try {
      await navigator.clipboard.writeText(currentDisplayBio);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // fallback
    }
  };

  const handleCopyTemplateText = async (text: string, templateId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTemplateId(templateId);
      setTimeout(() => setCopiedTemplateId(null), 2000);
    } catch (e) {
      // fallback
    }
  };

  const handleDownloadTxt = (textToDownload?: string, nameFallback?: string) => {
    const text = textToDownload || currentDisplayBio;
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const filename = nameFallback || formData.fullName || 'Professional';
    a.download = `${filename.replace(/\s+/g, '_')}_Bio.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter templates
  const filteredTemplates = BIO_TEMPLATES.filter(tpl => {
    const matchesCat = selectedCategory === 'all' || tpl.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query ||
      tpl.title.toLowerCase().includes(query) ||
      tpl.targetAudience.toLowerCase().includes(query) ||
      tpl.defaultData.currentRole.toLowerCase().includes(query) ||
      tpl.defaultData.coreSkills.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider">
          <User className="w-3.5 h-3.5" />
          <span>Professional Identity &amp; Branding</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight">
              {isLibrary ? 'Professional Bio Templates and Examples' : 'Professional Bio Generator'}
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-3xl leading-relaxed mt-1">
              {isLibrary
                ? 'Copy-ready bios by situation — LinkedIn About, conference introduction, portfolio page, press kit and team profile — with the length, voice and level of detail each one expects.'
                : 'Write a professional bio from your role, experience and achievements, in the length and voice you need. The text is produced in your browser and nothing you type is uploaded.'}
            </p>
          </div>

          {/* Primary View Toggle: Generator vs Templates */}
          <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 p-1 rounded-2xl shrink-0 border border-neutral-200 dark:border-neutral-700">
            <button
              type="button"
              onClick={() => setActiveTab('generator')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'generator'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Interactive Generator</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'templates'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>Bio Templates ({BIO_TEMPLATES.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* URL-specific guidance: the library page explains how to choose, the tool
          page explains what the tool actually does with the input. */}
      {isLibrary ? (
        <section className="space-y-4 p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Which bio template fits your situation
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Every template below is a full piece of prose, not a fill-in-the-blank form. Choose by where the bio will
            be read, because that decides its length and voice more than your job title does.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              {
                where: 'LinkedIn “About” section',
                pick: 'First person, 120–180 words. It sits under a feed of posts, so it should read like you talking, not like a profile entry.',
              },
              {
                where: 'Conference or webinar introduction',
                pick: 'Third person, 50–80 words. An organiser reads it aloud, so lead with what you work on and end with why this session is worth attending.',
              },
              {
                where: 'Portfolio or personal site',
                pick: 'First person, 80–150 words, followed by links. Keep the claims checkable and name the tools or sectors you actually work in.',
              },
              {
                where: 'Press kit or media page',
                pick: 'Third person, 100–150 words, written so a journalist can lift a sentence. Avoid adjectives you could not defend in an interview.',
              },
              {
                where: 'Company team page',
                pick: 'Third person, 40–70 words. It is read alongside colleagues\u2019 bios, so match their length and tone rather than standing out.',
              },
              {
                where: 'Award, grant or programme application',
                pick: 'Third person, 150–250 words, weighted towards evidence: roles held, output delivered, and what the selection panel is deciding on.',
              },
            ].map((row) => (
              <div key={row.where} className="p-4 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
                <span className="font-bold text-neutral-900 dark:text-neutral-100 block">{row.where}</span>
                <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">{row.pick}</p>
              </div>
            ))}
          </div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 pt-2">
            Adapting a template without making it untrue
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            <li>Replace every placeholder with something you could defend if asked about it in an interview.</li>
            <li>Keep the sentence rhythm but change the specifics; a bio that sounds like every other bio is not doing its job.</li>
            <li>If a template claims a credential, sector or scale you do not have, delete the claim rather than softening it.</li>
            <li>Read the finished bio aloud. Anything you stumble over is usually a phrase you would never say.</li>
          </ul>
        </section>
      ) : (
        <section className="space-y-4 p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            What the generator does with what you type
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-4 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
              <span className="font-bold text-neutral-900 dark:text-neutral-100 block">Input</span>
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Role or target title, years of experience, sector, two or three concrete achievements, and the voice you
                want. Nothing else is required, and nothing is sent to a server.
              </p>
            </div>
            <div className="p-4 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
              <span className="font-bold text-neutral-900 dark:text-neutral-100 block">Output</span>
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Three lengths (short, medium, third person) built from your facts, which you can copy, download, or
                paste into a profile. The third-person version is written for introductions, not for your own page.
              </p>
            </div>
            <div className="p-4 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-1">
              <span className="font-bold text-neutral-900 dark:text-neutral-100 block">Limit</span>
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                It assembles the facts you supply; it does not know your work and will not invent achievements. Text
                that reads as generic usually means the input was generic.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          TAB 1: INTERACTIVE GENERATOR VIEW
          ========================================================================= */}
      {activeTab === 'generator' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          {/* Preset Bar */}
          <div className="p-5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Quick-Load Template Presets
              </span>
              <button
                type="button"
                onClick={() => {
                  setFormData(INITIAL_FORM);
                  setGeneratedBio(null);
                }}
                className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Form
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {BIO_TEMPLATES.slice(0, 3).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => useTemplate(tpl)}
                  className="p-3 text-left bg-neutral-50 dark:bg-neutral-800/60 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 border border-neutral-200 dark:border-neutral-700 hover:border-blue-400 rounded-xl transition-all cursor-pointer group"
                >
                  <div className="font-bold text-xs text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 flex items-center justify-between">
                    <span>{tpl.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                    {tpl.targetAudience}
                  </div>
                </button>
              ))}
            </div>
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => setActiveTab('templates')}
                className="text-xs text-blue-600 hover:underline font-semibold"
              >
                View all 15+ role templates in the library →
              </button>
            </div>
          </div>

          {/* Generator Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Input Form (7 cols) */}
            <div className="lg:col-span-7 p-6 sm:p-8 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl space-y-6 shadow-xs">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                <span>Your Professional Details</span>
              </h2>

              {validationError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 font-semibold flex items-center gap-2">
                  <span>⚠</span>
                  <span>{validationError}</span>
                </div>
              )}

              {currentStep === 'identity' && (
                <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="e.g. Alex Vance"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Current / Target Role <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="currentRole"
                    value={formData.currentRole}
                    onChange={handleInputChange}
                    placeholder="e.g. Principal Cloud Architect"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Company, Brand, or Independent
                  </label>
                  <input
                    type="text"
                    name="companyOrBrand"
                    value={formData.companyOrBrand}
                    onChange={handleInputChange}
                    placeholder="e.g. Nexis Enterprise Systems"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    name="yearsOfExperience"
                    value={formData.yearsOfExperience}
                    onChange={handleInputChange}
                    min="0"
                    max="50"
                    placeholder="e.g. 8"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

                </>
              )}

              {currentStep === 'expertise' && (
                <>
              <div>
                <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Core Skills &amp; Focus Areas
                </label>
                <input
                  type="text"
                  name="coreSkills"
                  value={formData.coreSkills}
                  onChange={handleInputChange}
                  placeholder="e.g. AWS architectures, Kubernetes, Terraform automation, zero-trust security"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Key Achievement or Milestone
                </label>
                <textarea
                  name="keyAchievements"
                  value={formData.keyAchievements}
                  onChange={handleInputChange}
                  rows={2}
                  placeholder="e.g. directed high-throughput cloud migration trimming latency by 42% and saving $1.2M annually"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Education or Certifications
                  </label>
                  <input
                    type="text"
                    name="educationOrCert"
                    value={formData.educationOrCert}
                    onChange={handleInputChange}
                    placeholder="e.g. M.S. in Computer Science, AWS Certified"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Personal Touch or Passion
                  </label>
                  <input
                    type="text"
                    name="personalTouch"
                    value={formData.personalTouch}
                    onChange={handleInputChange}
                    placeholder="e.g. mentors early-career engineers and contributes to open-source"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

                </>
              )}

              {currentStep === 'style' && (
                <>
              {/* Tone & Perspective Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <div>
                  <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Voice &amp; Tone
                  </label>
                  <select
                    aria-label="Voice and tone"
                    name="tone"
                    value={formData.tone}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="professional">Professional (Balanced &amp; Credible)</option>
                    <option value="executive">Executive (Authoritative &amp; Strategic)</option>
                    <option value="creative">Creative (Warm &amp; Visionary)</option>
                    <option value="friendly">Friendly (Approachable &amp; Modern)</option>
                    <option value="academic">Academic (Rigor &amp; Scholarly)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 block mb-1">
                    Perspective (POV)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, perspective: 'first' }))}
                      className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                        formData.perspective === 'first'
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300'
                          : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      1st Person ("I am")
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, perspective: 'third' }))}
                      className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                        formData.perspective === 'third'
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300'
                          : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      3rd Person ("Alex is")
                    </button>
                  </div>
                </div>
              </div>

                </>
              )}

              {/* Guided Step-by-Step Workflow Navigation */}
              <WorkflowNavigation
                steps={BIO_STEPS}
                currentStepId={currentStep}
                onStepChange={setCurrentStep}
                onFinish={generateBios}
                finishLabel="Generate Professional Bios"
                canProceed={canProceed}
              />
            </div>

            {/* Right: Output Card with Length Tiers (5 cols) */}
            <div className="lg:col-span-5 p-6 sm:p-8 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl space-y-6 shadow-xs sticky top-20">
              <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-4">
                <div>
                  <h2 className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
                    Generated Bio Output
                  </h2>
                  <span className="text-[11px] text-neutral-500">
                    {formData.perspective === 'first' ? 'First Person POV' : 'Third Person POV'} · {formData.tone} · {outputLanguageInfo.nativeName}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <OutputLanguageSelector
                    variant="inline"
                    size="sm"
                    language={outputLanguage}
                    onChange={setOutputLanguage}
                    countryLanguages={countryLanguages}
                  />
                  {generatedBio && (
                    <>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="px-3 py-1.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Copy to clipboard"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied!' : 'Copy'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadTxt()}
                      className="p-1.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 text-xs transition-colors cursor-pointer"
                      title="Download as TXT"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    </>
                  )}
                </div>
              </div>

              {/* Length Tier Tabs */}
              {generatedBio && (
                <div className="flex items-center gap-1.5 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setActiveLength('short')}
                    className={`flex-1 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                      activeLength === 'short'
                        ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-xs'
                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                    }`}
                  >
                    Short (~50w)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLength('medium')}
                    className={`flex-1 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                      activeLength === 'medium'
                        ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-xs'
                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                    }`}
                  >
                    Medium (~120w)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLength('extended')}
                    className={`flex-1 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                      activeLength === 'extended'
                        ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-xs'
                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                    }`}
                  >
                    Long (~200w)
                  </button>
                </div>
              )}

              {/* Bio Display Container */}
              {generatedBio ? (
                <div className="space-y-4">
                  <div
                    dir={outputLanguageInfo.rtl ? 'rtl' : 'ltr'}
                    className="p-6 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-neutral-800 dark:text-neutral-200 text-sm leading-relaxed font-sans min-h-[160px]"
                  >
                    {currentDisplayBio}
                  </div>

                  <div className="p-4 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <span className="text-blue-900 dark:text-blue-200">
                      Need this in your resume profile or outreach email?
                    </span>
                    <div className="flex items-center gap-3 font-semibold text-blue-700 dark:text-blue-300">
                      <button
                        type="button"
                        onClick={() => onNavigate?.('builder')}
                        className="hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Resume Builder</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => onNavigate?.('email-generator')}
                        className="hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Email Generator</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3">
                  <User className="w-8 h-8 text-neutral-400 mx-auto" />
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                    No Biography Generated Yet
                  </h4>
                  <p className="text-xs text-neutral-500 max-w-sm mx-auto leading-relaxed">
                    Fill in your professional details on the left, or browse our 15+ curated templates to generate your personalized bio in seconds.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('templates')}
                    className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Browse 15+ Bio Templates</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: TEMPLATE LIBRARY BROWSE VIEW (15+ ROLES)
          ========================================================================= */}
      {activeTab === 'templates' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Search & Category Filter Controls */}
          <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl space-y-5 shadow-xs">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Search input */}
              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search bio templates by role, skill, or industry..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* View options: 1st vs 3rd person & Length */}
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setTemplatePerspective('first')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      templatePerspective === 'first' ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-2xs font-bold' : 'text-neutral-500'
                    }`}
                  >
                    1st Person ("I am")
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemplatePerspective('third')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      templatePerspective === 'third' ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-2xs font-bold' : 'text-neutral-500'
                    }`}
                  >
                    3rd Person ("[Name] is")
                  </button>
                </div>

                <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setTemplateLength('short')}
                    className={`px-2.5 py-1.5 rounded-lg transition-all ${
                      templateLength === 'short' ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-2xs font-bold' : 'text-neutral-500'
                    }`}
                  >
                    Short
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemplateLength('medium')}
                    className={`px-2.5 py-1.5 rounded-lg transition-all ${
                      templateLength === 'medium' ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-2xs font-bold' : 'text-neutral-500'
                    }`}
                  >
                    Medium
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemplateLength('extended')}
                    className={`px-2.5 py-1.5 rounded-lg transition-all ${
                      templateLength === 'extended' ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-2xs font-bold' : 'text-neutral-500'
                    }`}
                  >
                    Long
                  </button>
                </div>
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {BIO_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map(tpl => {
              const sampleSet = templatePerspective === 'first' ? tpl.sampleOutputs.firstPerson : tpl.sampleOutputs.thirdPerson;
              const displayText = sampleSet[templateLength];
              const isCopied = copiedTemplateId === tpl.id;

              return (
                <div
                  key={tpl.id}
                  className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md transition-all group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900">
                        {tpl.badge}
                      </span>
                      <span className="text-[11px] text-neutral-400 capitalize">
                        {tpl.defaultData.tone} tone
                      </span>
                    </div>

                    <div>
                      <h2 className="font-bold text-sm text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 transition-colors">
                        {tpl.title}
                      </h2>
                      <p className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                        Target: {tpl.targetAudience}
                      </p>
                    </div>

                    {/* Pre-rendered bio snippet */}
                    <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed font-sans min-h-[110px]">
                      {displayText}
                    </div>
                  </div>

                  {/* Template Actions */}
                  <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => useTemplate(tpl)}
                      className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Use Template</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyTemplateText(displayText, tpl.id)}
                      className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 text-xs transition-colors cursor-pointer"
                      title="Copy this bio"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadTxt(displayText, tpl.defaultData.fullName)}
                      className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 text-xs transition-colors cursor-pointer"
                      title="Download as TXT"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredTemplates.length === 0 && (
            <div className="p-12 text-center bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl space-y-3">
              <Search className="w-8 h-8 text-neutral-400 mx-auto" />
              <h2 className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
                No Bio Templates Found
              </h2>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                No templates matched "{searchQuery}". Try selecting "All Templates" or search for a broader industry term.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      )}
      {/* Editorial guidance. The two URLs answer different questions, so the
          sections below are deliberately not shared: the tool page explains what
          the generator does with your input, the library page explains how to
          adapt ready-written prose. */}
      {isLibrary ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <div className="max-w-4xl space-y-10">
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Turning a template into your own bio in four edits
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                A template is a shape, not a finished statement about you. These four edits are what separates a
                published bio from a stock paragraph.
              </p>
              <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                <li>
                  <strong>Replace the role, organisation and place</strong> with the ones you actually hold. Keep the
                  sentence rhythm; that is the part the template got right.
                </li>
                <li>
                  <strong>Swap the described achievement for one of yours</strong>, with a number if you have one. A
                  template&rsquo;s figure is an illustration of the shape, never your result.
                </li>
                <li>
                  <strong>Delete what does not apply</strong> rather than inventing a substitute. A shorter truthful bio
                  beats a longer padded one, and readers notice the padding.
                </li>
                <li>
                  <strong>Read it aloud, then check tense and voice.</strong> Present tense for your current role, past
                  for earlier ones; first person on your own profile, third person where an organiser is introducing you.
                </li>
              </ol>
            </div>

            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Before and after: one template, one person
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Both versions are fictional and written for comparison, so look at the edits rather than the wording.
              </p>
              <div className="grid grid-cols-1 gap-3">
                <div className="p-4 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-xl">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Before &mdash; the template as written</span>
                  <p className="mt-1.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    &ldquo;A results-driven marketing professional with 10+ years of experience across B2B and B2C
                    markets, passionate about delivering innovative campaigns that drive growth and build brand
                    awareness. Proven track record of leading cross-functional teams to exceed targets.&rdquo;
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-neutral-900 border border-emerald-200 dark:border-emerald-900 rounded-xl">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">After &mdash; four edits, same person</span>
                  <p className="mt-1.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    &ldquo;I run lifecycle marketing for a B2B software company in Utrecht, where I look after the email
                    and in-product messages new customers see in their first 90 days. Last year that work cut
                    trial-to-paid drop-off by about a fifth. Before this I spent six years in consumer retail marketing,
                    which is where I learned to test copy against real buyers instead of opinions.&rdquo;
                  </p>
                </div>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                The second version is shorter and names one channel, one place and one result. Every claim in it is
                something the person could answer a question about.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Reusing one bio across platforms
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                <li><strong>Shorten, do not fork.</strong> The same facts at 50 and 120 words stay recognisably one person; two rewritten versions start to disagree with each other.</li>
                <li><strong>Your own profile is first person.</strong> LinkedIn, a portfolio or a personal site reads as you talking, in the present tense.</li>
                <li><strong>Someone else&rsquo;s introduction is third person.</strong> Conference programmes, press pages and team pages are read aloud or quoted by a third party.</li>
                <li><strong>Keep one source of truth for numbers and dates</strong>, and update every version on the day a role changes. Stale copies are the most common reason a bio contradicts a CV.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                Bio templates: common questions
              </h2>
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
                {[
                  {
                    q: 'Can I use one template on LinkedIn and in a conference programme?',
                    a: 'Yes, but change the voice and the length. LinkedIn reads best in the first person at about 120 words; a programme introduction is third person and closer to 50–80 words. Reuse the facts, not the sentence.'
                  },
                  {
                    q: 'What if my role is not in the library?',
                    a: 'Pick the closest adjacent role and rewrite the nouns: an operations analyst can start from the analyst template, a support lead from the customer-facing one. If the structure still fights your work, build the bio from your own facts in the generator instead of forcing a template.'
                  },
                  {
                    q: 'The template contains a percentage. Can I keep it?',
                    a: 'No. Every figure in a published bio has to come from your own work, because you are the person who will be asked about it. Replace it with your number or delete the sentence that carried it.'
                  },
                  {
                    q: 'Can I combine two templates?',
                    a: 'Yes — an opening from one and a proof point from another is a normal way to build a bio. Keep one voice and one tense throughout, otherwise the seam shows in the first paragraph.'
                  },
                  {
                    q: 'Do I have to credit GlobeCareer?',
                    a: 'No. Edit and publish the result freely. The templates are starting points, and the accuracy of the published bio is yours.'
                  }
                ].map((item) => (
                  <details key={item.q} className="group py-3">
                    <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-xs sm:text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                      <span>{item.q}</span>
                      <span className="text-neutral-400 group-open:rotate-45 transition-transform shrink-0">+</span>
                    </summary>
                    <p className="mt-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Would you rather start from your own facts than from prose? The{' '}
              <a href="/bio-generator" className="font-semibold text-blue-600 dark:text-blue-400 underline">
                professional bio generator
              </a>{' '}
              turns your role, achievements and preferred voice into three lengths you can edit.
            </p>
          </div>
        </section>
      ) : (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="max-w-4xl space-y-10">
          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              What this professional bio generator produces
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              The generator turns a short set of facts about your work into a finished bio in three lengths: roughly
              50 words for a social profile or a conference introduction, roughly 120 words for a LinkedIn About
              section or a portfolio page, and roughly 200 words for a speaker page or a book-jacket style biography.
              You choose a tone (professional, executive, creative, friendly or academic) and whether the bio speaks in
              the first person ("I lead...") or the third person ("She leads..."). Output is text you can edit inline
              and download as a plain text file.
            </p>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Prefer to start from finished prose? The{' '}
              <a href="/bio-templates" className="font-semibold text-blue-600 dark:text-blue-400 underline">
                bio template library
              </a>{' '}
              has ready-written bios by role and seniority that you can adapt.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              How to use it in three steps
            </h2>
            <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              <li>Enter your name, current role and the organisation or context the bio is for. These three fields unlock generation.</li>
              <li>Add the specifics the bio should carry: years of experience, a domain, one or two achievements, and what you are looking for next.</li>
              <li>Pick a tone, a perspective and a length, generate, then edit the result. The generated text is a draft to be sharpened, not a final statement about you.</li>
            </ol>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Choosing a length and a perspective
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Length is decided by where the bio will be read, not by how much you have to say. A 50-word bio has room
              for a role, a domain and one proof point. A 120-word bio can add a career arc and a line about what you
              want next. The 200-word version exists for pages where a reader has already chosen to read about you.
              Perspective matters just as much: first person reads as a self-introduction on a profile, while third
              person is the convention for speaker programmes, conference handouts and press material, where someone
              else is nominally introducing you.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              What separates a useful bio from a forgettable one
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              <li><strong>Say what you do, not how you feel.</strong> "Payments engineer working on fraud detection" beats "passionate innovator".</li>
              <li><strong>Name the audience's benefit.</strong> A speaker bio should tell organisers what the audience will learn.</li>
              <li><strong>Use one concrete number or named system.</strong> Specifics are what make a bio credible and memorable.</li>
              <li><strong>Keep tense consistent.</strong> Present tense for your current role, past tense for previous ones.</li>
              <li><strong>Cut adjectives before cutting facts.</strong> When you need to shorten, remove "results-driven" and "dynamic" first.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              What the output looks like
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Three illustrative examples, written for fictional people so you can see the shape of each length:
            </p>
            <div className="space-y-3">
              <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Short (~50 words)</span>
                <p className="mt-1.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  "Ana Ruiz is a logistics analyst at a regional freight operator in Valencia, where she models route
                  costs for temperature-controlled shipments. She previously cut empty-mileage spend by 14% across a
                  40-vehicle fleet and writes about freight data for operations teams."
                </p>
              </div>
              <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Medium (~120 words)</span>
                <p className="mt-1.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  "I am a backend engineer with eight years building payment systems for marketplaces, most recently
                  at a Berlin fintech where I led the migration of settlement processing from a nightly batch job to an
                  event-driven pipeline. That work cut reconciliation errors by roughly two thirds and removed a manual
                  review step from the finance team's week. Before that I built fraud scoring services in Python and
                  Go. I care about systems that fail loudly rather than quietly, and I am currently looking for a
                  platform role where reliability is treated as a product feature."
                </p>
              </div>
              <div className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Third person (~50 words, speaker style)</span>
                <p className="mt-1.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  "Dr. Samuel Adeyemi is a clinical epidemiologist at a teaching hospital in Lagos, where he runs
                  surveillance for antimicrobial resistance. His session covers how small laboratories can build
                  usable resistance data without a dedicated data team."
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              Professional bio: common questions
            </h2>
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
              {[
                {
                  q: 'Is a professional bio the same as a resume summary?',
                  a: 'No. A resume summary is written for one job and argues why you fit it. A bio is a standing description of who you are professionally and is reused across profiles, speaker pages and portfolios. Keep the two documents separate, even when they share facts.'
                },
                {
                  q: 'Which length should I start with?',
                  a: 'Start with the 120-word version, then cut it down to 50 for short profile fields. Writing short first tends to produce a list of adjectives; writing medium first and trimming keeps the concrete details.'
                },
                {
                  q: 'Should my LinkedIn About be in first or third person?',
                  a: 'First person is the norm on LinkedIn and reads more naturally in a feed. Third person is better for pages where an organiser, publisher or colleague is introducing you, such as a conference programme or a press kit.'
                },
                {
                  q: 'Can I use the generated text word for word?',
                  a: 'You can, but read it first. Generated phrasing is generic by design because it only knows the facts you entered; adding one specific project, number or named tool is what makes the bio yours. You are responsible for the accuracy of every claim in it.'
                },
                {
                  q: 'Does the generator store my bio?',
                  a: 'Your inputs stay in the browser. The generator runs locally in the page, so nothing you type is sent to a server, and the downloaded file is created on your device.'
                },
                {
                  q: 'Can I use this as a resume bio generator?',
                  a: 'Yes, for the profile line at the top of a resume or CV. A short 50-word bio in third person fits a resume header, but an employer-specific resume summary is usually better: it names the target role and one measurable result. Use this generator for a bio that stays the same across applications, and the resume summary generator for each new job.'
                },
                {
                  q: 'Is this professional biography maker free?',
                  a: 'Yes. The professional bio generator is free, needs no account or sign-up, and the generated text is yours to edit and publish. There is no watermark and no paid download.'
                }
              ].map((item) => (
                <details key={item.q} className="group py-3">
                  <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-xs sm:text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    <span>{item.q}</span>
                    <span className="text-neutral-400 group-open:rotate-45 transition-transform shrink-0">+</span>
                  </summary>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
      )}

    </div>
  );
};
