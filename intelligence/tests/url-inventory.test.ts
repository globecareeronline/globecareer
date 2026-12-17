import { test } from 'node:test';
import assert from 'node:assert/strict';
import { populateUrlInventory } from '../src/jobs/url-inventory';
import { createTestDb, createEnv, mockFetch, captureConsole } from './helpers.ts';

function xmlResponse(xml: string, status = 200, finalUrl = '') {
  const res = new Response(xml, { status, headers: { 'Content-Type': 'application/xml' } });
  if (finalUrl) Object.defineProperty(res, 'url', { value: finalUrl });
  return res;
}

test('URL inventory: parses urlset, sets in_sitemap=1, and clears removed URLs', async () => {
  const { d1, raw, close } = createTestDb();
  const first = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url><loc>https://globecareer.online/</loc></url>
      <url><loc>https://globecareer.online/ats-checker</loc></url>
    </urlset>`;
  const second = `<urlset><url><loc>https://globecareer.online/</loc></url></urlset>`;
  let body = first;
  const fetchMock = mockFetch(call => {
    assert.equal(call.url, 'https://globecareer.online/sitemap.xml');
    return xmlResponse(body);
  });
  try {
    const env = createEnv(d1);
    assert.equal(await populateUrlInventory(env), 2);
    let rows = raw.prepare('SELECT url, in_sitemap FROM urls ORDER BY url').all() as any[];
    assert.equal(rows.length, 2);
    assert.ok(rows.every(r => r.in_sitemap === 1));

    body = second;
    assert.equal(await populateUrlInventory(env), 1);
    rows = raw.prepare('SELECT url, in_sitemap FROM urls ORDER BY url').all() as any[];
    assert.equal(rows.find(r => r.url === 'https://globecareer.online/')?.in_sitemap, 1);
    assert.equal(rows.find(r => r.url === 'https://globecareer.online/ats-checker')?.in_sitemap, 0);
  } finally {
    fetchMock.restore();
    close();
  }
});

test('URL inventory: reads sitemap index children from the same origin', async () => {
  const { d1, raw, close } = createTestDb();
  const fetchMock = mockFetch(call => {
    if (call.url === 'https://globecareer.online/sitemap.xml') {
      return xmlResponse(`<sitemapindex><sitemap><loc>https://globecareer.online/sitemap-pages.xml</loc></sitemap></sitemapindex>`);
    }
    if (call.url === 'https://globecareer.online/sitemap-pages.xml') {
      return xmlResponse(`<urlset><url><loc>https://globecareer.online/a?x=1&amp;y=2</loc></url></urlset>`);
    }
    throw new Error('unexpected URL');
  });
  try {
    const count = await populateUrlInventory(createEnv(d1));
    assert.equal(count, 1);
    const row = raw.prepare('SELECT url, in_sitemap FROM urls').get() as any;
    assert.equal(row.url, 'https://globecareer.online/a?x=1&y=2');
    assert.equal(row.in_sitemap, 1);
  } finally {
    fetchMock.restore();
    close();
  }
});

test('URL inventory: repeated run in the same millisecond still clears removed URLs', async () => {
  const { d1, raw, close } = createTestDb();
  let body = `<urlset><url><loc>https://globecareer.online/</loc></url><url><loc>https://globecareer.online/removed</loc></url></urlset>`;
  const fetchMock = mockFetch(() => xmlResponse(body));
  try {
    const env = createEnv(d1);
    await populateUrlInventory(env);
    body = `<urlset><url><loc>https://globecareer.online/</loc></url></urlset>`;
    await populateUrlInventory(env);
    const rows = raw.prepare('SELECT url, in_sitemap FROM urls ORDER BY url').all() as any[];
    assert.equal(rows.find(r => r.url === 'https://globecareer.online/')?.in_sitemap, 1);
    assert.equal(rows.find(r => r.url === 'https://globecareer.online/removed')?.in_sitemap, 0);
  } finally {
    fetchMock.restore();
    close();
  }
});

test('URL inventory: failures throw and leave existing inventory unchanged', async () => {
  const { d1, raw, close } = createTestDb();
  raw.prepare("INSERT INTO urls (url, is_indexable, in_sitemap, first_seen, last_seen) VALUES ('https://globecareer.online/keep', 1, 1, ?, ?)")
    .run(new Date().toISOString(), new Date().toISOString());
  const consoleMock = captureConsole();
  let response = () => xmlResponse('', 404);
  const fetchMock = mockFetch(() => response());
  try {
    const env = createEnv(d1);
    await assert.rejects(() => populateUrlInventory(env), /HTTP 404/);
    assert.equal((raw.prepare("SELECT in_sitemap FROM urls WHERE url='https://globecareer.online/keep'").get() as any).in_sitemap, 1);

    response = () => xmlResponse('<urlset><url><loc>https://globecareer.online/unclosed</loc></url>');
    await assert.rejects(() => populateUrlInventory(env), /Malformed sitemap/);
    assert.equal((raw.prepare("SELECT in_sitemap FROM urls WHERE url='https://globecareer.online/keep'").get() as any).in_sitemap, 1);
    assert.equal((raw.prepare('SELECT COUNT(*) c FROM urls').get() as any).c, 1);

    response = () => xmlResponse('<urlset><url><loc>https://evil.example/page</loc></url></urlset>');
    await assert.rejects(() => populateUrlInventory(env), /invalid or off-site URL/);

    response = () => xmlResponse('<urlset><url><loc>https://globecareer.online/</loc></url></urlset>', 200, 'https://evil.example/sitemap.xml');
    await assert.rejects(() => populateUrlInventory(env), /redirected to a different origin/);
  } finally {
    consoleMock.restore();
    fetchMock.restore();
    close();
  }
});
