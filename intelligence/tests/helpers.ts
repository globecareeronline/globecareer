import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';

export interface TestDbOptions {
  beforeRun?: (sql: string, params: any[]) => void;
}

export function createTestDb(options: TestDbOptions = {}) {
  const db = new DatabaseSync(':memory:');
  const root = new URL('../migrations/', import.meta.url);
  for (const file of ['0001_initial.sql', '0002_remediation.sql']) {
    db.exec(fs.readFileSync(new URL(file, root), 'utf8'));
  }

  class Statement {
    sql: string;
    params: any[];
    constructor(sql: string, params: any[] = []) {
      this.sql = sql;
      this.params = params;
    }
    bind(...params: any[]) {
      return new Statement(this.sql, params);
    }
    async first() {
      return db.prepare(this.sql).get(...this.params) ?? null;
    }
    async all() {
      return { success: true, results: db.prepare(this.sql).all(...this.params), meta: {} };
    }
    async run() {
      options.beforeRun?.(this.sql, this.params);
      const res = db.prepare(this.sql).run(...this.params);
      return {
        success: true,
        results: [],
        meta: { changes: Number(res.changes), last_row_id: Number(res.lastInsertRowid) },
      };
    }
  }

  return {
    raw: db,
    d1: {
      prepare(sql: string) {
        return new Statement(sql);
      },
    },
    close() {
      db.close();
    },
  };
}

export function createEnv(db: any, overrides: Record<string, any> = {}) {
  return {
    DB: db,
    SITE_URL: 'https://globecareer.online',
    GSC_PROPERTY: 'sc-domain:globecareer.online',
    GOOGLE_CLIENT_ID: 'test-client-id',
    GOOGLE_CLIENT_SECRET: 'test-client-secret',
    GOOGLE_REFRESH_TOKEN: '',
    GOOGLE_API_KEY: '',
    GA4_PROPERTY_ID: '',
    BING_API_KEY: '',
    DASHBOARD_PASSWORD: 'test-password',
    ADMIN_TOKEN: 'admin-token',
    ENVIRONMENT: 'test',
    ...overrides,
  };
}

export interface MockFetchCall {
  url: string;
  method: string;
  body: string | null;
  headers: any;
}

export function mockFetch(handler: (call: MockFetchCall) => Promise<Response> | Response) {
  const original = globalThis.fetch;
  const calls: MockFetchCall[] = [];
  globalThis.fetch = (async (input: any, init?: any) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const call: MockFetchCall = {
      url,
      method: init?.method || 'GET',
      body: typeof init?.body === 'string' ? init.body : null,
      headers: init?.headers,
    };
    calls.push(call);
    return handler(call);
  }) as typeof fetch;
  return {
    calls,
    restore() {
      globalThis.fetch = original;
    },
  };
}

export function jsonResponse(body: any, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function captureConsole() {
  const original = { error: console.error, log: console.log };
  const errors: string[] = [];
  const logs: string[] = [];
  console.error = (...args: any[]) => errors.push(args.map(a => String(a)).join(' '));
  console.log = (...args: any[]) => logs.push(args.map(a => String(a)).join(' '));
  return {
    errors,
    logs,
    restore() {
      console.error = original.error;
      console.log = original.log;
    },
  };
}
