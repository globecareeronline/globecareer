// Google Analytics 4 data collection

import type { Env } from '../index';
import { getGoogleAccessToken, googleFetch } from '../google-auth';
import { JobBlockedError } from '../errors';

export async function runGa4Job(env: Env): Promise<number | { records: number; status: 'partial'; message: string }> {
  const propertyId = env.GA4_PROPERTY_ID;
  if (!propertyId) {
    throw new JobBlockedError('GA4_PROPERTY_ID not configured. Configure GA4 or remove it from scope.');
  }
  const token = await getGoogleAccessToken(env);
  let records = 0;
  let sectionsSucceeded = 0;
  const errors: string[] = [];

  // Discover GA4 properties (Admin API) with pagination
  try {
    let pageToken: string | null = null;
    do {
      const url = pageToken
        ? `https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200&pageToken=${encodeURIComponent(pageToken)}`
        : 'https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200';
      const accounts = await googleFetch(url, token);
      if (accounts.accountSummaries) {
        for (const acct of accounts.accountSummaries) {
          for (const prop of acct.propertySummaries || []) {
            const existing = await env.DB.prepare(
              "SELECT COUNT(*) as c FROM alerts WHERE category='ga4_discovery' AND message LIKE ?"
            ).bind(`%${prop.property}%`).first() as any;
            if (!existing?.c) {
              await env.DB.prepare(
                'INSERT INTO alerts (created_at, severity, category, title, message) VALUES (?, ?, ?, ?, ?)'
              ).bind(new Date().toISOString(), 'info', 'ga4_discovery',
                'GA4 property discovered', `${acct.displayName}: ${prop.displayName} (${prop.property})`).run();
            }
          }
        }
      }
      pageToken = accounts.nextPageToken || null;
    } while (pageToken);
    sectionsSucceeded++;
  } catch (e: any) {
    console.error('GA4 Admin API error:', e.message);
    errors.push(`admin discovery: ${e.message}`);
  }

  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const dateStr = yesterday.toISOString().split('T')[0];

  // Daily metrics
  try {
    const body = {
      dateRanges: [{ startDate: dateStr, endDate: dateStr }],
      metrics: [
        { name: 'activeUsers' },
        { name: 'newUsers' },
        { name: 'sessions' },
        { name: 'engagedSessions' },
        { name: 'engagementRate' },
        { name: 'averageSessionDuration' },
        { name: 'screenPageViews' },
        { name: 'screenPageViewsPerUser' },
      ],
    };
    const res = await googleFetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
      token,
      { method: 'POST', body: JSON.stringify(body) }
    );

    const metricNames = ['activeUsers', 'newUsers', 'sessions', 'engagedSessions', 'engagementRate', 'averageSessionDuration', 'screenPageViews', 'screenPageViewsPerUser'];
    if (res.rows && res.rows.length > 0) {
      for (const row of res.rows) {
        const vals = row.metricValues || [];
        for (let i = 0; i < metricNames.length; i++) {
          await env.DB.prepare(
            `INSERT INTO ga4_daily (date, metric_name, dimension_value, value) VALUES (?, ?, ?, ?)
             ON CONFLICT(date, metric_name, dimension_value) DO UPDATE SET value=excluded.value`
          ).bind(dateStr, metricNames[i], '(all)', parseFloat(vals[i]?.value || '0')).run();
          records++;
        }
      }
    } else {
      // Zero-traffic day: insert zeros for all metrics
      for (const m of metricNames) {
        await env.DB.prepare(
          `INSERT INTO ga4_daily (date, metric_name, dimension_value, value) VALUES (?, ?, ?, ?)
           ON CONFLICT(date, metric_name, dimension_value) DO UPDATE SET value=excluded.value`
        ).bind(dateStr, m, '(all)', 0).run();
        records++;
      }
    }
    sectionsSucceeded++;
  } catch (e: any) {
    console.error('GA4 Data API daily metrics error:', e.message);
    errors.push(`daily metrics: ${e.message}`);
  }

  // Landing pages
  try {
    const body = {
      dateRanges: [{ startDate: dateStr, endDate: dateStr }],
      dimensions: [{ name: 'landingPage' }],
      metrics: [
        { name: 'sessions' },
        { name: 'activeUsers' },
        { name: 'newUsers' },
        { name: 'engagedSessions' },
        { name: 'engagementRate' },
        { name: 'averageSessionDuration' },
        { name: 'screenPageViews' },
      ],
      limit: 200,
    };
    let offset = 0;
    while (true) {
      const res = await googleFetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
        token,
        { method: 'POST', body: JSON.stringify({ ...body, offset }) }
      );

      const rows = res.rows || [];
      for (const row of rows) {
        const lp = row.dimensionValues?.[0]?.value || '';
        const vals = row.metricValues || [];
        await env.DB.prepare(
          `INSERT INTO ga4_landing_pages (date, landing_page, sessions, users, new_users, engaged_sessions, engagement_rate, avg_session_duration, views)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(date, landing_page) DO UPDATE SET
             sessions=excluded.sessions, users=excluded.users, new_users=excluded.new_users,
             engaged_sessions=excluded.engaged_sessions, engagement_rate=excluded.engagement_rate,
             avg_session_duration=excluded.avg_session_duration, views=excluded.views`
        ).bind(dateStr, lp,
          parseInt(vals[0]?.value || '0', 10), parseInt(vals[1]?.value || '0', 10),
          parseInt(vals[2]?.value || '0', 10), parseInt(vals[3]?.value || '0', 10),
          parseFloat(vals[4]?.value || '0'), parseFloat(vals[5]?.value || '0'),
          parseInt(vals[6]?.value || '0', 10)).run();
        records++;
      }
      offset += rows.length;
      if (rows.length < body.limit || offset >= (res.rowCount ?? Infinity)) break;
    }
    sectionsSucceeded++;
  } catch (e: any) {
    console.error('GA4 landing pages error:', e.message);
    errors.push(`landing pages: ${e.message}`);
  }

  // Traffic acquisition
  try {
    const body = {
      dateRanges: [{ startDate: dateStr, endDate: dateStr }],
      dimensions: [{ name: 'sessionDefaultChannelGroup' }],
      metrics: [{ name: 'sessions' }, { name: 'activeUsers' }, { name: 'engagedSessions' }],
      limit: 50,
    };
    const res = await googleFetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
      token,
      { method: 'POST', body: JSON.stringify(body) }
    );
    if (res.rows) {
      for (const row of res.rows) {
        const channel = row.dimensionValues?.[0]?.value || '';
        const vals = row.metricValues || [];
        await env.DB.prepare(
          `INSERT INTO ga4_daily (date, metric_name, dimension_value, value) VALUES (?, ?, ?, ?)
           ON CONFLICT(date, metric_name, dimension_value) DO UPDATE SET value=excluded.value`
        ).bind(dateStr, 'sessions_by_channel', channel, parseInt(vals[0]?.value || '0', 10)).run();
        records++;
      }
    }
    sectionsSucceeded++;
  } catch (e: any) {
    console.error('GA4 acquisition error:', e.message);
    errors.push(`acquisition: ${e.message}`);
  }

  if (errors.length > 0) {
    if (sectionsSucceeded === 0) {
      throw new Error(errors.join('; '));
    }
    return { records, status: 'partial', message: errors.join('; ') };
  }
  return records;
}
