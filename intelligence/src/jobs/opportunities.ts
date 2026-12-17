// Growth opportunities computation

import type { Env } from '../index';

export async function runOpportunitiesJob(env: Env): Promise<number> {
  // Opportunities are derived data. Replace the whole set so every run is idempotent
  // and no stale rows from previous runs remain.
  await env.DB.prepare('DELETE FROM opportunities').run();
  let records = 0;
  const now = new Date().toISOString();

  // 1. High impressions, low CTR (GSC)
  const highImpLowCtr = await env.DB.prepare(
    `SELECT page, query, SUM(impressions) as imp, SUM(clicks) as clk, AVG(ctr) as avg_ctr, AVG(position) as avg_pos
     FROM gsc_daily WHERE date >= date('now','-28 days')
     GROUP BY page, query HAVING imp > 100 AND avg_ctr < 0.02
     ORDER BY imp DESC LIMIT 50`
  ).all();

  for (const row of (highImpLowCtr.results || [])) {
    const r = row as any;
    await env.DB.prepare(
      'INSERT INTO opportunities (computed_at, type, url, query, metric_value, detail, priority) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(now, 'high_impressions_low_ctr', r.page, r.query, r.imp,
      `Impressions: ${r.imp}, CTR: ${(r.avg_ctr * 100).toFixed(2)}%, Position: ${r.avg_pos?.toFixed(1)}`, 'high').run();
    records++;
  }

  // 2. Pages losing traffic (compare last 7 days vs previous 7 days)
  const trafficLoss = await env.DB.prepare(
    `SELECT page,
       SUM(CASE WHEN date >= date('now','-7 days') THEN clicks ELSE 0 END) as recent,
       SUM(CASE WHEN date >= date('now','-14 days') AND date < date('now','-7 days') THEN clicks ELSE 0 END) as previous
     FROM gsc_daily WHERE date >= date('now','-14 days')
     GROUP BY page HAVING previous > 5 AND recent < previous * 0.8
     ORDER BY (previous - recent) DESC LIMIT 30`
  ).all();

  for (const row of (trafficLoss.results || [])) {
    const r = row as any;
    const drop = ((r.previous - r.recent) / r.previous * 100).toFixed(1);
    await env.DB.prepare(
      'INSERT INTO opportunities (computed_at, type, url, metric_value, detail, priority) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(now, 'traffic_loss', r.page, r.previous - r.recent,
      `Clicks dropped ${drop}% (${r.previous} -> ${r.recent})`, 'medium').run();
    records++;
  }

  // 3. Pages with poor CWV (PSI performance < 50 on mobile)
  const poorCwv = await env.DB.prepare(
    `SELECT url, performance_score, lcp, cls, tbt FROM psi_results
     WHERE strategy='mobile' AND tested_at >= date('now','-7 days') AND performance_score < 50
     ORDER BY performance_score ASC LIMIT 30`
  ).all();

  for (const row of (poorCwv.results || [])) {
    const r = row as any;
    await env.DB.prepare(
      'INSERT INTO opportunities (computed_at, type, url, metric_value, detail, priority) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(now, 'poor_cwv', r.url, r.performance_score,
      `Mobile performance score: ${r.performance_score}, LCP: ${r.lcp}ms, CLS: ${r.cls}, TBT: ${r.tbt}ms`, 'high').run();
    records++;
  }

  // 4. Landing pages with weak engagement (GA4)
  const weakEngagement = await env.DB.prepare(
    `SELECT landing_page, AVG(engagement_rate) as avg_er, SUM(sessions) as total_sessions
     FROM ga4_landing_pages WHERE date >= date('now','-14 days')
     GROUP BY landing_page HAVING total_sessions > 10 AND avg_er < 0.3
     ORDER BY total_sessions DESC LIMIT 30`
  ).all();

  for (const row of (weakEngagement.results || [])) {
    const r = row as any;
    await env.DB.prepare(
      'INSERT INTO opportunities (computed_at, type, url, metric_value, detail, priority) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(now, 'weak_engagement', r.landing_page, r.total_sessions,
      `Avg engagement rate: ${(r.avg_er * 100).toFixed(1)}%, Sessions: ${r.total_sessions}`, 'medium').run();
    records++;
  }

  return records;
}
