import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const script = join(process.cwd(), 'scripts', 'gsc-custom-analysis.mjs');

function csv(dir: string, name: string, header: string, rows: string[] = []) {
  writeFileSync(join(dir, name), `${header}\n${rows.join('\n')}${rows.length ? '\n' : ''}`);
}

test('gsc-custom-analysis: valid exports produce a report', () => {
  const current = mkdtempSync(join(tmpdir(), 'gsc-current-'));
  const previous = mkdtempSync(join(tmpdir(), 'gsc-previous-'));
  const output = mkdtempSync(join(tmpdir(), 'gsc-output-'));
  try {
    csv(current, 'Queries.csv', 'Top queries,Clicks,Impressions,CTR,Position', ['resume help,1,5,20,4']);
    csv(current, 'Pages.csv', 'Top pages,Clicks,Impressions,CTR,Position', ['https://globecareer.online/,1,5,20,4']);
    csv(current, 'Countries.csv', 'Country,Clicks,Impressions,CTR,Position', ['Pakistan,1,5,20,4']);
    csv(current, 'Devices.csv', 'Device,Clicks,Impressions,CTR,Position', ['MOBILE,1,5,20,4']);
    csv(current, 'Chart.csv', 'Date,Clicks,Impressions,CTR,Position', ['2026-12-01,1,5,20,4']);
    csv(current, 'Search appearance.csv', 'Search Appearance,Clicks,Impressions,CTR,Position', []);
    csv(previous, 'Queries.csv', 'Top queries,Clicks,Impressions,CTR,Position', ['resume help,0,3,0,6']);
    csv(previous, 'Chart.csv', 'Date,Clicks,Impressions,CTR,Position', ['2026-11-01,0,3,0,6']);
    const result = spawnSync(process.execPath, [script, current, previous, output], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /Scope note/);
    assert.ok(existsSync(join(output, 'CUSTOM-QUERY-ANALYSIS.csv')));
  } finally {
    rmSync(current, { recursive: true, force: true });
    rmSync(previous, { recursive: true, force: true });
    rmSync(output, { recursive: true, force: true });
  }
});

test('gsc-custom-analysis: missing export is reported as DATA UNAVAILABLE', () => {
  const current = mkdtempSync(join(tmpdir(), 'gsc-current-'));
  const output = mkdtempSync(join(tmpdir(), 'gsc-output-'));
  try {
    csv(current, 'Pages.csv', 'Top pages,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Countries.csv', 'Country,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Devices.csv', 'Device,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Chart.csv', 'Date,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Search appearance.csv', 'Search Appearance,Clicks,Impressions,CTR,Position', []);
    const result = spawnSync(process.execPath, [script, current, join(tmpdir(), 'missing-previous'), output], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /DATA UNAVAILABLE/);
  } finally {
    rmSync(current, { recursive: true, force: true });
    rmSync(output, { recursive: true, force: true });
  }
});

test('gsc-custom-analysis: empty export runs and is not treated as missing', () => {
  const current = mkdtempSync(join(tmpdir(), 'gsc-current-'));
  const output = mkdtempSync(join(tmpdir(), 'gsc-output-'));
  try {
    csv(current, 'Queries.csv', 'Top queries,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Pages.csv', 'Top pages,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Countries.csv', 'Country,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Devices.csv', 'Device,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Chart.csv', 'Date,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Search appearance.csv', 'Search Appearance,Clicks,Impressions,CTR,Position', []);
    const result = spawnSync(process.execPath, [script, current, join(tmpdir(), 'missing-previous'), output], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.ok(existsSync(join(output, 'CUSTOM-QUERY-ANALYSIS.csv')));
  } finally {
    rmSync(current, { recursive: true, force: true });
    rmSync(output, { recursive: true, force: true });
  }
});

test('gsc-custom-analysis: invalid columns are reported clearly', () => {
  const current = mkdtempSync(join(tmpdir(), 'gsc-current-'));
  const output = mkdtempSync(join(tmpdir(), 'gsc-output-'));
  try {
    csv(current, 'Queries.csv', 'Top queries,Impressions,CTR,Position', []);
    csv(current, 'Pages.csv', 'Top pages,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Countries.csv', 'Country,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Devices.csv', 'Device,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Chart.csv', 'Date,Clicks,Impressions,CTR,Position', []);
    csv(current, 'Search appearance.csv', 'Search Appearance,Clicks,Impressions,CTR,Position', []);
    const result = spawnSync(process.execPath, [script, current, join(tmpdir(), 'missing-previous'), output], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /missing required column/);
  } finally {
    rmSync(current, { recursive: true, force: true });
    rmSync(output, { recursive: true, force: true });
  }
});
