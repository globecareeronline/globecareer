// GlobeCareer Intelligence Platform - Cloudflare Worker entry point
// Handles cron triggers and HTTP dashboard/API requests

import { handleScheduled } from './scheduler';
import { handleRequest } from './router';

export interface Env {
  DB: D1Database;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GOOGLE_REFRESH_TOKEN: string;
  GOOGLE_API_KEY: string;
  GA4_PROPERTY_ID: string;
  BING_API_KEY: string;
  DASHBOARD_PASSWORD: string;
  ADMIN_TOKEN: string;
  SITE_URL: string;
  GSC_PROPERTY: string;
  ENVIRONMENT: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return handleRequest(request, env, ctx);
  },
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(handleScheduled(event, env));
  },
};