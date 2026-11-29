#!/usr/bin/env node
/**
 * Deployment gate: `package.json` and BOTH lockfiles must agree.
 *
 * Why this exists
 * ---------------
 * On 2026-11-18 (`c1b2473`) `motion` and `esbuild` were removed from
 * `package.json` but `bun.lock` kept declaring them. Cloudflare Pages installs
 * with `bun install --frozen-lockfile`, which aborts with
 *
 *     error: lockfile had changes, but lockfile is frozen
 *
 * Every deployment in that window failed, the live site kept serving the old
 * SPA shell, and nothing in the build output said the release had not happened.
 * Checking the three files against each other *before* a deploy turns that
 * silent failure into a loud, local one.
 *
 * Usage: node scripts/check-lockfiles.mjs   (exit 0 = consistent, exit 1 = not)
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const problems = [];

const readText = async (file) => {
  try {
    return await readFile(path.join(ROOT, file), 'utf8');
  } catch {
    problems.push(`${file} is missing`);
    return null;
  }
};

/** Read a balanced `{ ... }` block that starts at the first `{` after `marker`. */
function balancedObject(text, marker, from = 0) {
  const at = text.indexOf(marker, from);
  if (at === -1) return null;
  const open = text.indexOf('{', at + marker.length);
  if (open === -1) return null;
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = open; i < text.length; i += 1) {
    const ch = text[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === '\\') {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{') depth += 1;
    if (ch === '}') {
      depth -= 1;
      if (depth === 0) return text.slice(open + 1, i);
    }
  }
  return null;
}

/** `"name": "specifier"` pairs from a block of a JSONC/JSON object body. */
function dependencyPairs(block) {
  const out = new Map();
  if (!block) return out;
  for (const match of block.matchAll(/"([^"\\]+)"\s*:\s*"([^"]*)"/g)) {
    out.set(match[1], match[2]);
  }
  return out;
}

const pkgText = await readText('package.json');
const pkg = pkgText ? JSON.parse(pkgText) : {};

const expected = {
  dependencies: pkg.dependencies || {},
  devDependencies: pkg.devDependencies || {},
};

/** Compare one lockfile's declared ranges with package.json. */
function compare(label, actual, field) {
  for (const [name, range] of Object.entries(expected[field] || {})) {
    if (!actual.has(name)) {
      problems.push(`${label} does not declare "${name}" (package.json ${field} has "${range}")`);
    } else if (actual.get(name) !== range) {
      problems.push(
        `${label} has "${name}": "${actual.get(name)}" but package.json ${field} has "${range}"`,
      );
    }
  }
  for (const name of actual.keys()) {
    if (!(name in (expected[field] || {}))) {
      problems.push(`${label} still declares "${name}", which is no longer in package.json ${field}`);
    }
  }
}

// 1. bun.lock — what Cloudflare's `bun install --frozen-lockfile` reads.
const bunLock = await readText('bun.lock');
if (bunLock) {
  const workspacesAt = bunLock.indexOf('"workspaces"');
  const rootAt = workspacesAt === -1 ? -1 : bunLock.indexOf('"":', workspacesAt);
  if (rootAt === -1) {
    problems.push('bun.lock has no root workspace entry ("" : { ... })');
  } else {
    const deps = balancedObject(bunLock, '"dependencies":', rootAt);
    const devDeps = balancedObject(bunLock, '"devDependencies":', rootAt);
    if (!deps) problems.push('bun.lock root workspace has no "dependencies" block');
    if (!devDeps) problems.push('bun.lock root workspace has no "devDependencies" block');
    compare('bun.lock', dependencyPairs(deps), 'dependencies');
    compare('bun.lock', dependencyPairs(devDeps), 'devDependencies');
  }
}

// 2. package-lock.json — what `npm ci` reads.
const npmLockText = await readText('package-lock.json');
if (npmLockText) {
  let npmLock;
  try {
    npmLock = JSON.parse(npmLockText);
  } catch {
    problems.push('package-lock.json is not valid JSON');
  }
  const root = npmLock?.packages?.[''];
  if (!root) {
    problems.push('package-lock.json has no packages[""] root entry');
  } else {
    compare('package-lock.json', new Map(Object.entries(root.dependencies || {})), 'dependencies');
    compare('package-lock.json', new Map(Object.entries(root.devDependencies || {})), 'devDependencies');
  }
}

// 3. Runtime pins are declared where both CI and humans can read them.
const nvmrc = (await readText('.nvmrc'))?.trim();
const nodeVersion = (await readText('.node-version'))?.trim();
if (nvmrc && nodeVersion && nvmrc !== nodeVersion) {
  problems.push(`.nvmrc (${nvmrc}) and .node-version (${nodeVersion}) disagree`);
}
if (!pkg.engines?.node) {
  problems.push('package.json has no "engines.node" pin, so a deploy can silently use the wrong Node');
}
if (!pkg.packageManager) {
  problems.push('package.json has no "packageManager" pin, so the deploy can silently use another package manager');
}

if (problems.length) {
  console.error(`\n[lockfiles] FAIL — ${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error(
    '\nFix: regenerate the lockfile with the same package manager Cloudflare uses ' +
      '(`bun install` for bun.lock) and commit it. `bun install --frozen-lockfile` aborts when ' +
      'package.json and bun.lock disagree, which fails the deployment.',
  );
  process.exit(1);
}

const count = (obj) => Object.keys(obj || {}).length;
console.log(
  `[lockfiles] OK — package.json (${count(expected.dependencies)} deps, ` +
    `${count(expected.devDependencies)} devDeps) matches bun.lock and package-lock.json; ` +
    `Node ${pkg.engines.node}, ${pkg.packageManager}`,
);
