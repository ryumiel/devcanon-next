import { parseArgs } from 'node:util';
import { inspect, skillPaths } from './skills.ts';

function report(label: string, path: string, expectedDirectory?: string) {
  const { kind, detail } = inspect(path, expectedDirectory);
  console.log(`  ${label}: ${path} — ${kind}${detail ? `: ${detail}` : ''}`);
  if (kind === 'error') process.exitCode = 1;
  return kind;
}

function main() {
  const { values, positionals } = parseArgs({
    options: { help: { type: 'boolean' } },
    allowPositionals: true,
  });
  const [command, extra] = positionals;
  if (command !== undefined && command !== 'status') {
    throw new Error(`Unknown command: "${command}"`);
  }
  if (extra !== undefined) throw new Error(`Unexpected argument: "${extra}"`);
  if (!command) {
    console.log(`Usage: pnpm devcanon [--help]
       pnpm devcanon status [--help]

  status  Inspect user-level OpenCode Skill links (read-only).
  --help  Show help.`);
    return;
  }
  if (values.help) {
    console.log(`Usage: pnpm devcanon status [--help]

Compare OpenCode user Skill links with this checkout without changing files.
This does not verify discovery or loading.`);
    return;
  }

  console.log('OpenCode user Skills (filesystem only; discovery and loading unverified)');
  for (const { id, source, destination } of skillPaths()) {
    console.log(id);
    const kind = report('Source', source);
    report('Destination', destination, kind === 'directory' ? source : undefined);
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  console.error('Run "pnpm devcanon --help" for usage.');
  process.exitCode = 1;
}
