#!/usr/bin/env node
/* qstored-shared 242bd71 · check-shared.mjs · sha256:d5e34c5b560ad3d7 · a copy: change it in no5tyle/qstored-shared, then run its scripts/sync.mjs */
/*
 * Checks this app's copies of qStored's shared files (the app switcher, the sign-in session) haven't been edited
 * here: each starts with a header from no5tyle/qstored-shared's scripts/sync.mjs giving a fingerprint of the rest.
 * Run in CI: `node scripts/check-shared.mjs`. A change belongs in qstored-shared, synced from there.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const SKIP = new Set(['node_modules', '.git', 'build', 'dist', '.svelte-kit', 'test-results', '_site', 'playwright-report']);
const HEADER = /^(?:#![^\n]*\n)?\/\* qstored-shared (\S+) · (\S+) · sha256:([0-9a-f]{16}) · [^\n]*\*\/\n/;

function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.(m?js|css|d\.ts)$/.test(name)) yield path;
  }
}

let copies = 0;
const edited = [];
for (const path of files(process.cwd())) {
  const text = readFileSync(path, 'utf8');
  const m = HEADER.exec(text);
  if (!m) continue;
  copies++;
  const body = text.replace(HEADER, (all) => (all.startsWith('#!') ? all.slice(0, all.indexOf('\n') + 1) : ''));
  if (createHash('sha256').update(body).digest('hex').slice(0, 16) !== m[3]) edited.push(`${relative(process.cwd(), path)} (from qstored-shared ${m[1]}, ${m[2]})`);
}
if (edited.length) {
  console.error(`These copies of qStored's shared files have been edited here; change them in no5tyle/qstored-shared and sync instead:\n  ${edited.join('\n  ')}`);
  process.exit(1);
}
console.log(`${copies} shared file${copies === 1 ? '' : 's'}, unedited.`);
