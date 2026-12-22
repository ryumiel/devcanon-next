import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/** @param {...string} args */
function node(...args) {
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

for (const file of readdirSync('scripts', { recursive: true, encoding: 'utf8' })) {
  if (/\.[cm]?js$/.test(file)) node('--check', join('scripts', file));
}
node('scripts/check-docs.mjs');
node('--test');
