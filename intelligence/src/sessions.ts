// Dashboard session validation

import type { Env } from './index';

export async function isSessionValid(request: Request, env: Env): Promise<boolean> {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)gc_session=([^;]*)/);
  if (!match) return false;
  const token = match[1];
  const session = await env.DB.prepare(
    'SELECT token, expires_at FROM dashboard_sessions WHERE token = ?'
  ).bind(token).first() as any;
  if (!session) return false;
  return new Date(session.expires_at).getTime() > Date.now();
}