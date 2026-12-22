import { readFileSync } from 'node:fs';
import { validate } from './pr-format.ts';

try {
  const path = process.argv[2];
  if (!path) throw new Error('Provide a GitHub event JSON file or - for stdin.');
  const event = JSON.parse(readFileSync(path === '-' ? 0 : path, 'utf8'));
  const errors = validate(event.pull_request);
  if (errors.length) throw new Error(errors.join('\n'));
} catch (error) {
  console.error(`PR format: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
