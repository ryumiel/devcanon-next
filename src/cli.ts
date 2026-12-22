import { parseArgs } from 'node:util';
import { manageLinks } from './links.ts';
import { inspect, skillPaths } from './skills.ts';

function report(label: string, path: string, expectedDirectory?: string) {
  const { kind, detail } = inspect(path, expectedDirectory);
  console.log(`  ${label}: ${path} — ${kind}${detail ? `: ${detail}` : ''}`);
  if (kind === 'error') process.exitCode = 1;
  return kind;
}

function main() {
  const { values, positionals } = parseArgs({
    options: { help: { type: 'boolean' }, 'dry-run': { type: 'boolean' } },
    allowPositionals: true,
  });
  const [command, extra] = positionals;
  if (command !== undefined && command !== 'status' && command !== 'install' && command !== 'uninstall') {
    throw new Error(`Unknown command: "${command}"`);
  }
  if (extra !== undefined) throw new Error(`Unexpected argument: "${extra}"`);
  if (command === 'install' || command === 'uninstall') {
    if (values.help) {
      console.log(`Usage: pnpm devcanon ${command} [--dry-run] [--help]

${command === 'install' ? 'Create' : 'Remove'} direct directory symlinks for this checkout's three OpenCode user Skills.
There is no manifest. Uninstall also removes matching manually created symlinks.
Keep other writers stopped. Windows EPERM may indicate missing symlink privileges.
  --dry-run  Show the plan and conflicts without changing files or directories.`);
    } else {
      manageLinks(command, !!values['dry-run']);
    }
    return;
  }
  if (values['dry-run']) throw new Error('--dry-run requires install or uninstall');
  if (!command) {
    console.log(`Usage: pnpm devcanon [--help]
       pnpm devcanon status [--help]
       pnpm devcanon install [--dry-run] [--help]
       pnpm devcanon uninstall [--dry-run] [--help]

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
