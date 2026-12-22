import { spawnSync } from 'node:child_process';

function node(...args: string[]) {
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

node('scripts/check-docs.ts');
node('--test');
