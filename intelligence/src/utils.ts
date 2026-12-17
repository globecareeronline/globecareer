// Pure utility helpers (no Cloudflare bindings)

export function escapeCsvField(value: any): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isoTimeBefore(ms: number, nowMs = Date.now()): string {
  return new Date(nowMs - ms).toISOString();
}

export function randomHex(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, b => b.toString(16).padStart(2, '0')).join('');
}

export function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let result = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    result |= ca ^ cb;
  }
  return result === 0;
}

export function rateMetric(metric: any): string {
  if (!metric?.histogram) return 'unknown';
  const good = metric.histogram[0]?.density || 0;
  const ni = metric.histogram[1]?.density || 0;
  if (good >= 0.75) return 'good';
  if (good + ni >= 0.75) return 'needs_improvement';
  return 'poor';
}

export function validateDays(value: string | null): { ok: boolean; days: number; error?: string } {
  const days = parseInt(value || '28', 10);
  if (isNaN(days) || days < 1 || days > 365) {
    return { ok: false, days: 0, error: 'Invalid days parameter (1-365)' };
  }
  return { ok: true, days };
}

export function validateJobName(value: string): boolean {
  return ['daily', 'weekly', 'monthly'].includes(value);
}