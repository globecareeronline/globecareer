-- GlobeCareer Intelligence Platform - Initial Schema
-- All timestamps in UTC (ISO 8601)

-- URL inventory (persistent URL-level record)
CREATE TABLE IF NOT EXISTS urls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT NOT NULL UNIQUE,
  first_seen TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  http_status INTEGER,
  canonical_url TEXT,
  robots_directive TEXT,
  is_indexable INTEGER DEFAULT 1,
  in_sitemap INTEGER DEFAULT 0,
  word_count INTEGER,
  last_modified TEXT,
  notes TEXT
);

-- Indexing status history (GSC URL Inspection)
CREATE TABLE IF NOT EXISTS indexing_status (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT NOT NULL,
  inspected_at TEXT NOT NULL,
  coverage_state TEXT,
  indexing_state TEXT,
  page_fetch_state TEXT,
  robots_txt_state TEXT,
  google_canonical TEXT,
  user_canonical TEXT,
  last_crawl_time TEXT,
  verdict TEXT,
  raw_json TEXT
);
CREATE INDEX IF NOT EXISTS idx_indexing_url ON indexing_status(url);
CREATE INDEX IF NOT EXISTS idx_indexing_time ON indexing_status(inspected_at);

-- GSC search analytics (daily aggregates)
CREATE TABLE IF NOT EXISTS gsc_daily (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  query TEXT,
  page TEXT,
  clicks INTEGER DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  ctr REAL,
  position REAL,
  device TEXT,
  country TEXT,
  UNIQUE(date, query, page, device, country)
);
CREATE INDEX IF NOT EXISTS idx_gsc_date ON gsc_daily(date);
CREATE INDEX IF NOT EXISTS idx_gsc_page ON gsc_daily(page);

-- GSC sitemap status
CREATE TABLE IF NOT EXISTS gsc_sitemaps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recorded_at TEXT NOT NULL,
  sitemap_url TEXT NOT NULL,
  type TEXT,
  last_submitted TEXT,
  last_downloaded TEXT,
  errors INTEGER DEFAULT 0,
  warnings INTEGER DEFAULT 0,
  urls_submitted INTEGER,
  urls_indexed INTEGER,
  is_pending INTEGER DEFAULT 0
);

-- GA4 daily metrics
CREATE TABLE IF NOT EXISTS ga4_daily (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  metric_name TEXT NOT NULL,
  dimension_value TEXT,
  value REAL,
  UNIQUE(date, metric_name, dimension_value)
);
CREATE INDEX IF NOT EXISTS idx_ga4_date ON ga4_daily(date);

-- GA4 landing pages
CREATE TABLE IF NOT EXISTS ga4_landing_pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  landing_page TEXT NOT NULL,
  sessions INTEGER DEFAULT 0,
  users INTEGER DEFAULT 0,
  new_users INTEGER DEFAULT 0,
  engaged_sessions INTEGER DEFAULT 0,
  engagement_rate REAL,
  avg_session_duration REAL, -- seconds; GA4 averageSessionDuration
  views INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  UNIQUE(date, landing_page)
);
CREATE INDEX IF NOT EXISTS idx_ga4_lp_date ON ga4_landing_pages(date);

-- PageSpeed Insights results
CREATE TABLE IF NOT EXISTS psi_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT NOT NULL,
  tested_at TEXT NOT NULL,
  strategy TEXT NOT NULL, -- mobile or desktop
  performance_score INTEGER,
  accessibility_score INTEGER,
  best_practices_score INTEGER,
  seo_score INTEGER,
  fcp REAL,
  lcp REAL,
  speed_index REAL,
  tbt REAL,
  cls REAL,
  tti REAL,
  raw_json TEXT
);
CREATE INDEX IF NOT EXISTS idx_psi_url ON psi_results(url);
CREATE INDEX IF NOT EXISTS idx_psi_time ON psi_results(tested_at);

-- CrUX field data
CREATE TABLE IF NOT EXISTS crux_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url_or_origin TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  form_factor TEXT NOT NULL, -- PHONE or DESKTOP
  lcp_p75 REAL,
  inp_p75 REAL,
  cls_p75 REAL,
  lcp_rating TEXT,
  inp_rating TEXT,
  cls_rating TEXT,
  data_available INTEGER DEFAULT 0,
  raw_json TEXT
);
CREATE INDEX IF NOT EXISTS idx_crux_url ON crux_results(url_or_origin);

-- Bing data
CREATE TABLE IF NOT EXISTS bing_daily (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recorded_at TEXT NOT NULL,
  metric_type TEXT NOT NULL,
  value TEXT,
  raw_json TEXT
);

-- Bing sitemap status
CREATE TABLE IF NOT EXISTS bing_sitemaps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recorded_at TEXT NOT NULL,
  sitemap_url TEXT NOT NULL,
  status TEXT,
  urls_submitted INTEGER,
  urls_indexed INTEGER,
  last_crawled TEXT,
  errors TEXT,
  raw_json TEXT
);

-- Execution log (all scheduled runs)
CREATE TABLE IF NOT EXISTS execution_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_name TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  status TEXT NOT NULL, -- running, success, partial, blocked, failed
  records_processed INTEGER DEFAULT 0,
  error_message TEXT,
  details TEXT
);
CREATE INDEX IF NOT EXISTS idx_exec_job ON execution_log(job_name);
CREATE INDEX IF NOT EXISTS idx_exec_time ON execution_log(started_at);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  severity TEXT NOT NULL, -- info, warning, critical
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  resolved INTEGER DEFAULT 0,
  resolved_at TEXT
);

-- OAuth tokens (encrypted at rest by D1, access via Worker secrets)
CREATE TABLE IF NOT EXISTS oauth_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider TEXT NOT NULL UNIQUE, -- google, bing
  access_token TEXT,
  refresh_token TEXT,
  expires_at TEXT,
  scope TEXT,
  updated_at TEXT NOT NULL
);

-- Growth opportunities (computed)
CREATE TABLE IF NOT EXISTS opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  computed_at TEXT NOT NULL,
  type TEXT NOT NULL, -- high_impressions_low_ctr, traffic_loss, unindexed_important, poor_cwv, weak_engagement, new_query
  url TEXT,
  query TEXT,
  metric_value REAL,
  detail TEXT,
  priority TEXT -- high, medium, low
);