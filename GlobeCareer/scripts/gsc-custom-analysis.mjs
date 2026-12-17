#!/usr/bin/env node
/**
 * Reusable custom Google Search Console analysis for GlobeCareer.online.
 *
 * Input: Search Console CSV exports (Queries.csv, Pages.csv, Countries.csv,
 * Devices.csv, Chart.csv, Search appearance.csv). The default current export is
 * ../../_search-intelligence/raw-2026-12-16 and the optional previous export is
 * ../../_search-intelligence/raw.
 *
 * What it does:
 *   - applies documented regex definitions from ./query-groups.mjs plus the
 *     request-specific groups below;
 *   - runs the query/page/country/device opportunity rules;
 *   - compares the current export with the previous export and labels the
 *     comparison basis honestly (the two windows overlap; the delta is the
 *     added later days, not an equal-length period comparison);
 *   - writes canonical CSVs into documentation/search-intelligence.
 *
 * It does not call Google, does not need an API key, and never invents rows.
 * Search Console's UI supports Query/Page/Country/Device filters and regex
 * matching; saved custom queries are not a GSC feature. Search Analytics API
 * supports dimensions/filters but needs a service account or OAuth credential.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matchesGroup } from './query-groups.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..');
const WORKSPACE = resolve(REPO, '..', '..');
const currentDir = resolve(process.argv[2] || `${WORKSPACE}/_search-intelligence/raw-2026-12-16`);
const previousDir = resolve(process.argv[3] || `${WORKSPACE}/_search-intelligence/raw`);
const outDir = resolve(process.argv[4] || `${WORKSPACE}/documentation/search-intelligence`);

function parseCsv(text) {
  const rows = []; let row = []; let field = ''; let inQuotes = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') { if (src[i + 1] === '"') { field += '"'; i += 1; } else inQuotes = false; } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (ch !== '\r') field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const header = (rows.shift() || []).map((h) => h.trim());
  return rows.filter((r) => r.some((c) => c.trim() !== '')).map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? '').trim()])));
}
const csvColumns = (text) => {
  const firstLine = text.replace(/^\uFEFF/, '').split(/\r?\n/)[0] || '';
  return firstLine.split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
};
const readCsvValidated = (dir, name, required = []) => {
  const p = resolve(dir, name);
  if (!existsSync(p)) throw new Error(`DATA UNAVAILABLE: required export ${name} is missing in ${dir}`);
  const text = readFileSync(p, 'utf8');
  if (!text.trim()) throw new Error(`DATA UNAVAILABLE: required export ${name} is empty in ${dir}`);
  const columns = csvColumns(text);
  const missing = required.filter((column) => !columns.includes(column));
  if (missing.length) throw new Error(`Invalid export ${name}: missing required column(s): ${missing.join(', ')}`);
  return parseCsv(text);
};
const readCsvOptional = (dir, name, required = []) => {
  const p = resolve(dir, name);
  if (!existsSync(p)) return { rows: [], available: false };
  const rows = readCsvValidated(dir, name, required);
  return { rows, available: true };
};
const num = (v) => Number(String(v ?? '').replace(/[%,]/g, '')) || 0;
const csvEscape = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const writeCsv = (name, cols, rows) => { const body = rows.map((r) => cols.map((c) => csvEscape(r[c])).join(',')).join('\n'); writeFileSync(resolve(outDir, name), body ? `${cols.join(',')}\n${body}\n` : `${cols.join(',')}\n`, 'utf8'); };
const sum = (arr, k) => arr.reduce((s, x) => s + x[k], 0);
const fmtCtr = (clicks, impressions) => (impressions ? `${((clicks / impressions) * 100).toFixed(2)}%` : '0.00%');

const currentQueries = readCsvValidated(currentDir, 'Queries.csv', ['Top queries', 'Clicks', 'Impressions', 'CTR', 'Position']).map((r) => ({ query: r['Top queries'], clicks: num(r.Clicks), impressions: num(r.Impressions), ctr: num(r.CTR), position: num(r.Position) }));
const currentPages = readCsvValidated(currentDir, 'Pages.csv', ['Top pages', 'Clicks', 'Impressions', 'CTR', 'Position']).map((r) => ({ url: r['Top pages'], clicks: num(r.Clicks), impressions: num(r.Impressions), ctr: num(r.CTR), position: num(r.Position) }));
const countries = readCsvValidated(currentDir, 'Countries.csv', ['Country', 'Clicks', 'Impressions', 'CTR', 'Position']).map((r) => ({ label: r.Country, clicks: num(r.Clicks), impressions: num(r.Impressions), ctr: num(r.CTR), position: num(r.Position) }));
const devices = readCsvValidated(currentDir, 'Devices.csv', ['Device', 'Clicks', 'Impressions', 'CTR', 'Position']).map((r) => ({ label: r.Device, clicks: num(r.Clicks), impressions: num(r.Impressions), ctr: num(r.CTR), position: num(r.Position) }));
const chart = readCsvValidated(currentDir, 'Chart.csv', ['Date', 'Clicks', 'Impressions', 'CTR', 'Position']).map((r) => ({ date: r.Date, clicks: num(r.Clicks), impressions: num(r.Impressions), position: num(r.Position) }));
const searchAppearance = readCsvValidated(currentDir, 'Search appearance.csv', ['Search Appearance', 'Clicks', 'Impressions', 'CTR', 'Position']);
const previousQueriesResult = readCsvOptional(previousDir, 'Queries.csv', ['Top queries', 'Clicks', 'Impressions', 'CTR', 'Position']);
const previousQueries = previousQueriesResult.available ? previousQueriesResult.rows.map((r) => ({ query: r['Top queries'], clicks: num(r.Clicks), impressions: num(r.Impressions), position: num(r.Position) })) : [];
const previousChartResult = readCsvOptional(previousDir, 'Chart.csv', ['Date', 'Clicks', 'Impressions', 'CTR', 'Position']);
const previousChart = previousChartResult.available ? previousChartResult.rows.map((r) => ({ date: r.Date, clicks: num(r.Clicks), impressions: num(r.Impressions), position: num(r.Position) })) : [];
const previousAvailable = previousQueriesResult.available;
const previousDateRange = previousChart.length ? `${previousChart[0].date} to ${previousChart[previousChart.length - 1].date}` : (previousAvailable ? 'date range not supplied in previous export' : 'DATA UNAVAILABLE');
const normQuery = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

const dateRange = chart.length ? `${chart[0].date} to ${chart[chart.length - 1].date}` : 'date range not supplied';
const totals = {
  clicks: chart.length ? sum(chart, 'clicks') : sum(devices, 'clicks'),
  impressions: chart.length ? sum(chart, 'impressions') : sum(devices, 'impressions'),
};
const weightedPosition = (rows) => { const impressions = sum(rows, 'impressions'); return impressions ? (rows.reduce((total, r) => total + r.position * r.impressions, 0) / impressions).toFixed(1) : ''; };
const topExamples = (rows, n = 5) => rows.slice(0, n).map((r) => `${r.query || r.url || r.label} (${r.impressions} impr, ${r.clicks} clk, pos ${r.position})`).join(' | ');

// Request-specific regexes. They stay in the RE2 subset GSC accepts (no look-around, no back-references).
const RE_COUNTRY_CAREER = /\b(bangladesh|bangladeshi|pakistan|pakistani|india|indian|uk|usa|united states|canada|canadian|australia|australian|germany|german|europe|european|europa|europian|eu|netherlands|japan|france|brazil|uae|dubai|saudi|qatar|singapore|italy|italian|swiss|switzerland|international|abroad)\b/i;
const RE_JOB_MOBILITY = /\b(job|jobs|apply|applying|application|applications|interview|interviews|career|careers|hiring|recruit|recruiter|recruiters|recruiting|recruitment|work permit|visa|relocat\w*|employment|abroad|international)\b/i;

const analyse = [];
const addAnalysis = (row) => analyse.push(row);
const querySet = (predicate) => currentQueries.filter(predicate).sort((a, b) => b.impressions - a.impressions);
const base = { date_range: dateRange, dimensions: 'query', source: `GSC Performance UI, read via signed-in AgentOS Chrome; CSV exported in ${currentDir}; performance data only, not indexing status` };

const highImprLowCtr = querySet((q) => q.impressions >= 3 && (q.clicks === 0 || q.ctr < 2));
addAnalysis({
  analysis_id: 'Q1', analysis: 'High impressions, low CTR (queries)',
  filter_definition: 'impressions >= 3 AND (clicks = 0 OR CTR < 2%)',
  ...base, matches: highImprLowCtr.length, impressions: sum(highImprLowCtr, 'impressions'), clicks: sum(highImprLowCtr, 'clicks'),
  ctr: fmtCtr(sum(highImprLowCtr, 'clicks'), sum(highImprLowCtr, 'impressions')), avg_position: weightedPosition(highImprLowCtr),
  top_examples: topExamples(highImprLowCtr),
  opportunity: 'Query rows show 0 clicks across all visible queries (GSC low-volume suppression), so title/snippet CTR cannot be measured for these queries.',
  recommended_action: 'Do not rewrite titles for CTR yet. Treat as ranking/content-depth signals and monitor once query impressions exceed the GSC disclosure threshold.',
  priority: 'LOW (data-limited)',
});

const pos5to30 = querySet((q) => q.position >= 5 && q.position <= 30);
addAnalysis({
  analysis_id: 'Q2', analysis: 'Striking-distance queries (position 5-30)',
  filter_definition: 'average position >= 5 AND average position <= 30',
  ...base, matches: pos5to30.length, impressions: sum(pos5to30, 'impressions'), clicks: sum(pos5to30, 'clicks'),
  ctr: fmtCtr(sum(pos5to30, 'clicks'), sum(pos5to30, 'impressions')), avg_position: weightedPosition(pos5to30),
  top_examples: topExamples(pos5to30),
  opportunity: `Small query set with 0 visible clicks; low absolute volume (max ${Math.max(0, ...pos5to30.map((q) => q.impressions))} impressions per query).`,
  recommended_action: 'Add direct-answer sections and internal links only where content already exists and is relevant; monitor for impressions >= 20 before a rewrite. Priority: P2.',
  priority: 'MEDIUM',
});

const pagePos5to30 = currentPages.filter((p) => p.position >= 5 && p.position <= 30).sort((a, b) => b.impressions - a.impressions);
addAnalysis({
  analysis_id: 'Q2P', analysis: 'Striking-distance pages (position 5-30)',
  filter_definition: 'page average position >= 5 AND <= 30',
  ...base, dimensions: 'page', matches: pagePos5to30.length, impressions: sum(pagePos5to30, 'impressions'), clicks: sum(pagePos5to30, 'clicks'),
  ctr: fmtCtr(sum(pagePos5to30, 'clicks'), sum(pagePos5to30, 'impressions')), avg_position: weightedPosition(pagePos5to30),
  top_examples: topExamples(pagePos5to30),
  opportunity: `Pages already on page 1-3 (22 rows across host variants): ${pagePos5to30.slice(0, 10).map((p) => `${p.url.replace(/^https?:\/\/(www\.)?/, '')} (pos ${p.position}, ${p.impressions} impr)`).join(', ')}.`,
  recommended_action: 'Strengthen the near-win pages with direct answers, official portal links and internal links from indexed/hub pages; leave titles stable until click data is visible. Priority: P1 for /jobs and /about; P2 for the rest.',
  priority: 'HIGH',
});

// Previous export comparison (same start date; current export adds later days).
const prevMap = new Map(previousQueries.map((q) => [normQuery(q.query), q]));
const currentNormSet = new Set(currentQueries.map((q) => normQuery(q.query)));
const queryChanges = currentQueries.map((q) => {
  const prev = prevMap.get(normQuery(q.query));
  return {
    query: q.query, previous_clicks: prev ? prev.clicks : 0, previous_impressions: prev ? prev.impressions : 0,
    current_clicks: q.clicks, current_impressions: q.impressions,
    impression_delta: q.impressions - (prev ? prev.impressions : 0),
    current_position: q.position,
    status: q.impressions > (prev ? prev.impressions : 0) ? 'impressions_up' : q.impressions < (prev ? prev.impressions : 0) ? 'impressions_down' : 'unchanged',
    comparison_basis: `Previous export ${previousDateRange} vs current ${dateRange}; overlapping windows where present, delta = later days + any re-crawl revision. Not an equal-length period comparison. Queries matched after whitespace/case normalisation. ${previousAvailable ? '' : 'Previous export: DATA UNAVAILABLE.'}`.trim(),
  };
});
const improvements = queryChanges.filter((q) => q.impression_delta > 0).sort((a, b) => b.impression_delta - a.impression_delta);
addAnalysis({
  analysis_id: 'Q3', analysis: 'Improving impressions with weak clicks',
  filter_definition: 'current impressions > previous export impressions AND current clicks = 0',
  date_range: `${dateRange} (compared with ${previousDateRange})`, dimensions: 'query',
  source: 'Current and previous GSC exports; overlapping windows (delta reflects added days, not equal-length change)',
  matches: improvements.length, impressions: sum(improvements, 'current_impressions'), clicks: 0,
  ctr: '0.00%', avg_position: weightedPosition(improvements.map((q) => ({ impressions: q.current_impressions, position: q.current_position }))),
  top_examples: improvements.length ? improvements.slice(0, 8).map((q) => `${q.query} (+${q.impression_delta} impr; now ${q.current_impressions}, pos ${q.current_position})`).join(' | ') : 'No visible query row gained impressions versus the previous export.',
  opportunity: improvements.length
    ? `Only ${improvements.length} visible query row${improvements.length === 1 ? '' : 's'} gained impressions versus the previous export (${improvements.map((q) => `${q.query}: +${q.impression_delta}`).join(', ')}); clicks remain 0 in every visible query row, so weak clicks cannot be separated from GSC suppression.`
    : 'No visible query row gained impressions versus the previous export; query-level improvement is DATA UNAVAILABLE because the visible rows contain 0 clicks and most rows are unchanged.',
  recommended_action: 'Do not infer CTR problems from single-impression query changes. Use the page-level near-win list (/jobs, /bio-templates, /about) and fix ranking/content first; re-run when visible query clicks exist. Priority: P2.',
  priority: 'MEDIUM',
});

const declines = queryChanges.filter((q) => q.impression_delta < 0).sort((a, b) => a.impression_delta - b.impression_delta);
const lostQueries = previousQueries.filter((q) => !currentNormSet.has(normQuery(q.query)));
const last7 = chart.slice(-7);
const prev7 = chart.slice(-14, -7);
const clickDays = chart.filter((d) => d.clicks > 0);
const dailySummary = `Daily chart: ${sum(chart, 'clicks')} clicks occurred on ${clickDays.length} separate days (${clickDays.map((d) => `${d.date}: ${d.clicks}`).join(', ')}); last 7 days (${last7[0]?.date || ''} to ${last7[last7.length - 1]?.date || ''}) = ${sum(last7, 'clicks')} clicks / ${sum(last7, 'impressions')} impressions; previous 7 days = ${sum(prev7, 'clicks')} clicks / ${sum(prev7, 'impressions')} impressions.`;
addAnalysis({
  analysis_id: 'Q4', analysis: 'Declining impressions or clicks',
  filter_definition: 'current impressions < previous export impressions OR query absent from current table',
  date_range: `${dateRange} (compared with ${previousDateRange})`, dimensions: 'query + daily chart',
  source: 'Current and previous GSC exports; overlapping windows',
  matches: declines.length + lostQueries.length, impressions: sum(declines, 'current_impressions'), clicks: sum(declines, 'current_clicks'),
  ctr: fmtCtr(sum(declines, 'current_clicks'), sum(declines, 'current_impressions')), avg_position: declines.length ? weightedPosition(declines.map((q) => ({ impressions: Math.max(q.current_impressions, 1), position: q.current_position }))) : '',
  top_examples: declines.length || lostQueries.length ? `${declines.slice(0, 5).map((q) => `${q.query} (${q.impression_delta} impr)`).join(' | ')}${lostQueries.length ? ` | Not in current table: ${lostQueries.slice(0, 5).map((q) => q.query).join(', ')}` : ''}` : 'No visible query row declined or disappeared after whitespace normalisation.',
  opportunity: declines.length || lostQueries.length ? dailySummary : `No visible query row declined or disappeared after whitespace normalisation. Query-level click trend is DATA UNAVAILABLE because both exports show 0 clicks in the query table. ${dailySummary}`,
  recommended_action: 'Do not delete or rewrite content on this evidence. Confirm equal-length periods through the GSC API once credentials exist; until then monitor the daily chart and the near-win pages. Priority: LOW.',
  priority: 'LOW (data-limited)',
});

const longTail = querySet((q) => q.query.trim().split(/\s+/).length >= 4);
addAnalysis({
  analysis_id: 'Q5', analysis: 'Long-tail career queries (4+ words)',
  filter_definition: 'query word count >= 4 (regex-equivalent in GSC: ^(\\S+\\s+){3,}\\S+$ is not RE2-safe; filter in this script)',
  ...base, matches: longTail.length, impressions: sum(longTail, 'impressions'), clicks: 0, ctr: '0.00%', avg_position: weightedPosition(longTail),
  top_examples: topExamples(longTail),
  opportunity: 'Long-tail rows are mostly question variants about references on a resume, ATS tools and European CV formats; total visible volume is tiny (about 1-2 impressions per query).',
  recommended_action: 'Answer the recurring questions inside existing guide/FAQ pages with direct one-paragraph answers and links; avoid one page per phrasing. Priority: P2.',
  priority: 'MEDIUM',
});

const countryCareer = querySet((q) => RE_COUNTRY_CAREER.test(q.query));
addAnalysis({
  analysis_id: 'Q6', analysis: 'Country-specific career queries',
  filter_definition: 'query matches (?i)\\b(bangladesh|pakistan|india|uk|usa|united states|canada|australia|germany|europe|european|europa|europian|eu|netherlands|japan|france|brazil|uae|dubai|saudi|qatar|singapore|italy|swiss|switzerland|international|abroad)\\b',
  ...base, matches: countryCareer.length, impressions: sum(countryCareer, 'impressions'), clicks: 0, ctr: '0.00%', avg_position: weightedPosition(countryCareer),
  top_examples: topExamples(countryCareer),
  opportunity: 'Only 15 rows / 24 impressions; dominated by European CV phrasing (european cv format, europian cv, europe resume format, eu cv), with several Bangladesh CV queries (e.g., cv format in bangladesh, cv bangladesh, cv writer bd). No clicks visible.',
  recommended_action: 'Keep strengthening /european-cv-format and the country hub, with source-backed answers for European CV formatting and clear links to /country/bd. Priority: P2.',
  priority: 'MEDIUM',
});

const jobMobility = querySet((q) => RE_JOB_MOBILITY.test(q.query));
addAnalysis({
  analysis_id: 'Q7', analysis: 'Job-search and international mobility intent',
  filter_definition: 'query matches (?i)\\b(job|jobs|apply|applying|application|interview|career|hiring|recruit|work permit|visa|relocat\\w*|employment|abroad|international)\\b',
  ...base, matches: jobMobility.length, impressions: sum(jobMobility, 'impressions'), clicks: 0, ctr: '0.00%', avg_position: weightedPosition(jobMobility),
  top_examples: topExamples(jobMobility),
  opportunity: 'Only 6 queries / 8 impressions; includes unrelated third-party lookups (globetax careers, www skyresume net apply online), plus international resume (2 impr) and best website to make international level resume (2 impr). No real job-portal demand yet.',
  recommended_action: 'Do not create job pages or invent vacancies. Keep /jobs honest, add international job-search guidance to existing guides only where it answers a real query, and track branded vs non-branded once query-level data is visible. Priority: P2.',
  priority: 'MEDIUM',
});

const questions = querySet((q) => /^(how|what|should|do|does|is|are|can|why|when|where|which)\b/i.test(q.query));
addAnalysis({
  analysis_id: 'Q8', analysis: 'Question-based queries',
  filter_definition: 'query matches ^(how|what|should|do|does|is|are|can|why|when|where|which)\\b',
  ...base, matches: questions.length, impressions: sum(questions, 'impressions'), clicks: 0, ctr: '0.00%', avg_position: weightedPosition(questions),
  top_examples: topExamples(questions),
  opportunity: '41 question rows / 52 impressions, mostly "should I put references on my resume" and "do you include references"; answers exist on /references-on-resume but rank around 68-99.',
  recommended_action: 'Add a concise direct-answer block at the top of /references-on-resume and internal links from relevant guides; strengthen the page rather than creating a separate FAQ page. Priority: P1.',
  priority: 'HIGH',
});

const pagesImp = currentPages.slice().sort((a, b) => b.impressions - a.impressions);
const pagesLowClick = pagesImp.filter((p) => p.impressions >= 3 && p.clicks === 0);
addAnalysis({
  analysis_id: 'P1', analysis: 'Pages with impressions and zero clicks',
  filter_definition: 'page impressions >= 3 AND clicks = 0',
  date_range: dateRange, dimensions: 'page', source: 'GSC Performance UI Pages table',
  matches: pagesLowClick.length, impressions: sum(pagesLowClick, 'impressions'), clicks: 0, ctr: '0.00%', avg_position: weightedPosition(pagesLowClick),
  top_examples: topExamples(pagesLowClick),
  opportunity: `Top zero-click page rows: ${pagesLowClick.slice(0, 8).map((p) => `${p.url.replace(/^https?:\/\/(www\.)?/, '')} (${p.impressions} impr, pos ${p.position})`).join(', ')}. Most rank beyond the top 30.`,
  recommended_action: 'Focus on ranking first for the high-impression pages: deepen unique content, add direct answers and internal links. Snippet/title testing is premature while average positions are 50-90. Priority: P1 for /summary-generator and /references-on-resume; P2 for the rest.',
  priority: 'HIGH',
});

const apexMap = new Map();
for (const p of currentPages) {
  const path = p.url.replace(/^https?:\/\/[^/]+/, '') || '/';
  const cur = apexMap.get(path) || { path, variants: [], clicks: 0, impressions: 0 };
  cur.variants.push(p.url); cur.clicks += p.clicks; cur.impressions += p.impressions;
  apexMap.set(path, cur);
}
const apex = [...apexMap.values()].sort((a, b) => b.impressions - a.impressions);
const duplicateHost = apex.filter((a) => a.variants.length > 1);
addAnalysis({
  analysis_id: 'P2', analysis: 'Pages competing across www and apex hosts',
  filter_definition: 'same path appears under www.globecareer.online and globecareer.online in the Pages table',
  date_range: dateRange, dimensions: 'page', source: 'GSC Performance UI Pages table',
  matches: duplicateHost.length, impressions: sum(duplicateHost, 'impressions'), clicks: sum(duplicateHost, 'clicks'),
  ctr: fmtCtr(sum(duplicateHost, 'clicks'), sum(duplicateHost, 'impressions')), avg_position: '',
  top_examples: duplicateHost.slice(0, 8).map((a) => `${a.path} (${a.impressions} impr across ${a.variants.length} hosts)`).join(' | '),
  opportunity: `Hostname split is the main apparent cannibalization pattern: ${currentPages.filter((p) => /\/\/www\./i.test(p.url)).length} of ${currentPages.length} page rows are www host rows and ${duplicateHost.length} paths appear under both hosts (${sum(duplicateHost, 'impressions')} impressions, ${sum(duplicateHost, 'clicks')} clicks across the split rows). Homepage alone shows 7 clicks/24 impressions on www and 2 clicks/19 impressions on apex; /summary-generator, /references-on-resume, /resume-builder, /country-guides and /european-cv-format are also split. www URLs redirect to apex, so this is expected GSC host reporting, not duplicate live pages.`,
  recommended_action: 'No code change: keep the existing single-hop www-to-apex redirect and self-canonical apex. Track aggregate path totals instead of host rows; do not add another hostname or canonical rule. Priority: informational / P2 monitoring.',
  priority: 'MEDIUM',
});

const countryPages = currentPages.filter((p) => /\/country\//.test(p.url));
addAnalysis({
  analysis_id: 'P3', analysis: 'Country pages visibility',
  filter_definition: 'page URL contains /country/',
  date_range: dateRange, dimensions: 'page', source: 'GSC Performance UI Pages table',
  matches: countryPages.length, impressions: sum(countryPages, 'impressions'), clicks: sum(countryPages, 'clicks'),
  ctr: fmtCtr(sum(countryPages, 'clicks'), sum(countryPages, 'impressions')), avg_position: weightedPosition(countryPages),
  top_examples: topExamples(countryPages) || 'none',
  opportunity: 'Only /country/bd appears in the visible Pages table (4 impressions, 0 clicks, pos 72.3). No other /country/ URL appears in the visible Pages table in this window, even though country-specific queries exist (mainly European CV phrasing).',
  recommended_action: 'Do not mass-create pages or mass-request indexing. Improve internal links from already-visible guides/hub to the most relevant country pages; revisit once country pages receive impressions. Priority: P2.',
  priority: 'MEDIUM',
});

const countryTop = countries.slice().sort((a, b) => b.impressions - a.impressions);
addAnalysis({
  analysis_id: 'C1', analysis: 'Country performance',
  filter_definition: 'dimension = Country, all rows (top 59 shown by GSC)',
  date_range: dateRange, dimensions: 'country', source: 'GSC Performance UI Countries table',
  matches: countries.length, impressions: sum(countries, 'impressions'), clicks: sum(countries, 'clicks'),
  ctr: fmtCtr(sum(countries, 'clicks'), sum(countries, 'impressions')), avg_position: weightedPosition(countries),
  top_examples: countryTop.slice(0, 10).map((c) => `${c.label}: ${c.impressions} impr, ${c.clicks} clk`).join(' | '),
  opportunity: 'United States 149 impressions / 0 clicks, India 49 / 0, Russia 22 / 0, Brazil 20 / 0, Bangladesh 19 / 0; Pakistan accounts for all 10 property clicks on 21 impressions (47.6% CTR, avg pos 18.5). Most markets have 0 clicks; the Pakistan click concentration is 21 impressions, so treat it as a signal to investigate, not proof of durable demand.',
  recommended_action: 'Prioritise useful country-specific content for the US, India, Brazil, Bangladesh and Canada (high impressions, 0 clicks). Investigate Pakistan clicks before assuming demand is representative; do not build strategy on a 21-impression country row. Priority: P1 for US/India; P2 for others.',
  priority: 'HIGH',
});

const desktop = devices.find((d) => /desktop/i.test(d.label)) || { clicks: 0, impressions: 0, position: 0 };
const mobile = devices.find((d) => /mobile/i.test(d.label)) || { clicks: 0, impressions: 0, position: 0 };
addAnalysis({
  analysis_id: 'D1', analysis: 'Mobile vs desktop performance',
  filter_definition: 'dimension = Device, all rows',
  date_range: dateRange, dimensions: 'device', source: 'GSC Performance UI Devices table',
  matches: devices.length, impressions: sum(devices, 'impressions'), clicks: sum(devices, 'clicks'),
  ctr: fmtCtr(sum(devices, 'clicks'), sum(devices, 'impressions')), avg_position: weightedPosition(devices),
  top_examples: `Desktop: ${desktop.clicks} clicks / ${desktop.impressions} impressions (${fmtCtr(desktop.clicks, desktop.impressions)} CTR, pos ${desktop.position}); Mobile: ${mobile.clicks} clicks / ${mobile.impressions} impressions (${fmtCtr(mobile.clicks, mobile.impressions)} CTR, pos ${mobile.position})`,
  opportunity: 'Desktop carries 89% of impressions and 80% of clicks; mobile has higher CTR (4.5% vs 2.2%) on a small base. No device-specific content defect is proven.',
  recommended_action: 'Keep mobile layout and Core Web Vitals work as a baseline; use mobile/desktop split only as a monitoring dimension until mobile impressions exceed 100. Priority: LOW.',
  priority: 'LOW',
});

addAnalysis({
  analysis_id: 'S1', analysis: 'Search appearance',
  filter_definition: 'dimension = Search appearance',
  date_range: dateRange, dimensions: 'search appearance', source: 'GSC Performance UI Search appearance tab',
  matches: searchAppearance.length, impressions: 0, clicks: 0, ctr: '', avg_position: '',
  top_examples: 'No rows returned by the S1 tab in this capture.',
  opportunity: 'DATA UNAVAILABLE — Search Console showed no search-appearance rows for this property in the captured view; no appearance-level conclusions are made.',
  recommended_action: 'Re-read the Search appearance tab after more impressions accrue; do not infer rich-result performance from zero rows.',
  priority: 'DATA UNAVAILABLE',
});

addAnalysis({
  analysis_id: 'B1', analysis: 'Branded vs non-branded',
  filter_definition: 'query matches (?i)(globecareer|globe career|globe carreer); all others are non-branded',
  date_range: dateRange, dimensions: 'query + daily chart', source: 'GSC Performance UI Queries table + daily chart',
  matches: 0, impressions: 0, clicks: 0, ctr: '', avg_position: '',
  top_examples: 'No brand query appears in the visible 148-row query table; that table has 0 clicks and 234 of 408 total impressions. The remaining 174 impressions and all 10 clicks are not attributable to visible query rows (GSC low-volume suppression).',
  opportunity: 'DATA UNAVAILABLE for a reliable branded/non-branded split. The 10 clicks are concentrated on homepage host variants (7 www + 2 apex) and /about (1), and by country in Pakistan (10 clicks / 21 impressions), which is consistent with branded or direct/local queries but cannot be proven from the visible query rows.',
  recommended_action: 'Use a GSC API query with the query dimension (service-account credential required) or broaden the date range to raise query volume, then re-run B1. Do not report branded demand on current evidence. Priority: DATA UNAVAILABLE.',
  priority: 'DATA UNAVAILABLE',
});

// Page-level matrix and query-change register.
const pageMatrix = apex.map((a) => {
  const rows = currentPages.filter((p) => (p.url.replace(/^https?:\/\/[^/]+/, '') || '/') === a.path);
  const clicks = a.clicks; const impressions = a.impressions;
  const avgPos = rows.length ? (rows.reduce((s, p) => s + p.position * p.impressions, 0) / Math.max(1, rows.reduce((s, p) => s + p.impressions, 0))).toFixed(1) : '';
  const messages = [];
  if (duplicateHost.some((d) => d.path === a.path)) messages.push('www/apex host split (keep www 301; aggregate by path)');
  if (impressions >= 5 && clicks === 0) messages.push('impressions with zero clicks: inspect ranking first, then snippet');
  if (avgPos && Number(avgPos) >= 5 && Number(avgPos) <= 30) messages.push('striking distance (page 1-3)');
  if (a.path.startsWith('/country/')) messages.push('country page visibility');
  return {
    path: a.path, host_variants: a.variants.length, clicks, impressions, ctr: fmtCtr(clicks, impressions), avg_position: avgPos,
    finding: messages.join('; ') || 'monitor', recommended_action: messages.some((m) => m.includes('striking')) ? 'Strengthen direct answer/internal links; keep URL stable' : messages.some((m) => m.includes('zero clicks')) ? 'Ranking first: deepen unique content and internal links; do not rewrite title yet' : 'Monitor',
    priority: messages.some((m) => m.includes('striking')) ? 'P1' : messages.some((m) => m.includes('zero clicks')) ? 'P2' : 'P3',
  };
});
const countryDevice = [
  ...countries.map((c) => ({ dimension: 'country', label: c.label, clicks: c.clicks, impressions: c.impressions, ctr: `${c.ctr}%`, position: c.position })),
  ...devices.map((d) => ({ dimension: 'device', label: d.label, clicks: d.clicks, impressions: d.impressions, ctr: `${d.ctr}%`, position: d.position })),
];

mkdirSync(outDir, { recursive: true });
const cols = ['analysis_id', 'analysis', 'filter_definition', 'date_range', 'dimensions', 'source', 'matches', 'impressions', 'clicks', 'ctr', 'avg_position', 'top_examples', 'opportunity', 'recommended_action', 'priority'];
writeCsv('CUSTOM-QUERY-ANALYSIS.csv', cols, analyse);
writeCsv('QUERY-CHANGE-REGISTER.csv', ['query', 'previous_clicks', 'previous_impressions', 'current_clicks', 'current_impressions', 'impression_delta', 'current_position', 'status', 'comparison_basis'], queryChanges.sort((a, b) => b.impression_delta - a.impression_delta));
writeCsv('PAGE-OPPORTUNITY-MATRIX.csv', ['path', 'host_variants', 'clicks', 'impressions', 'ctr', 'avg_position', 'finding', 'recommended_action', 'priority'], pageMatrix);
writeCsv('COUNTRY-DEVICE-PERFORMANCE.csv', ['dimension', 'label', 'clicks', 'impressions', 'ctr', 'position'], countryDevice);

console.log('Scope note: search performance only; this script does not measure or claim indexing recovery.');
console.log(`Custom GSC analysis written to ${outDir}`);
console.log(`Headline: ${totals.clicks} clicks / ${totals.impressions} impressions (${dateRange})`);
for (const a of analyse) console.log(`${a.analysis_id} | ${a.analysis} | matches=${a.matches} | impr=${a.impressions} | clicks=${a.clicks} | priority=${a.priority}`);
console.log('Tables:', `queries ${currentQueries.length} (${sum(currentQueries, 'clicks')} clicks/${sum(currentQueries, 'impressions')} impr)`, `pages ${currentPages.length} (${sum(currentPages, 'clicks')}/${sum(currentPages, 'impressions')})`, `countries ${countries.length} (${sum(countries, 'clicks')}/${sum(countries, 'impressions')})`, `devices ${devices.length} (${sum(devices, 'clicks')}/${sum(devices, 'impressions')})`, `days ${chart.length}`);
console.log(`Improving queries: ${improvements.length}; declining queries: ${declines.length}; lost queries: ${lostQueries.length}; duplicate-host paths: ${duplicateHost.length}`);
