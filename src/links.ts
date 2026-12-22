import { readFileSync, symlinkSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { createParents, inspect, skillPaths } from './skills.ts';

type Command = 'install' | 'uninstall';
type Skill = ReturnType<typeof skillPaths>[number];

function describe({ kind, detail }: ReturnType<typeof inspect>) {
  return detail ? `${kind}: ${detail}` : kind;
}

function plan(command: Command, { source, destination }: Skill) {
  const problems: string[] = [];
  const directory = inspect(source);
  if (directory.kind !== 'directory') {
    problems.push(`${source}: ${describe(directory)}`);
  } else {
    const file = join(source, 'SKILL.md');
    const doc = inspect(file);
    if (doc.kind !== 'file') {
      problems.push(`${file}: ${describe(doc)}`);
    } else {
      try {
        readFileSync(file);
      } catch (error) {
        problems.push(String(error));
      }
    }
  }

  const link = inspect(destination, directory.kind === 'directory' ? source : undefined);
  if (link.kind !== 'absent' && link.kind !== 'matching link') {
    problems.push(`${destination}: ${describe(link)}`);
  }
  const change = command === 'install' ? link.kind === 'absent' : link.kind === 'matching link';
  const action = problems.length ? 'conflict' : change ? command : 'unchanged';
  return { action, problems, missingParent: link.kind === 'absent' ? link.detail : undefined };
}

export function manageLinks(command: Command, preview: boolean) {
  const steps = skillPaths().map(skill => ({ skill, ...plan(command, skill) }));
  console.log(`${preview ? 'Dry run: ' : ''}${command} plan`);
  for (const { skill, action, problems, missingParent } of steps) {
    console.log(`${action}: ${skill.destination} -> ${skill.source}`);
    if (action === 'install' && missingParent) {
      console.log(`  Create missing parent directories starting at ${missingParent}`);
    }
    for (const problem of problems) console.error(`  ${problem}`);
  }
  if (steps.some(step => step.problems.length)) {
    throw new Error('Conflicts found. No changes made.');
  }
  if (preview) return;

  const created: string[] = [];
  const applied: string[] = [];
  for (const { action, skill } of steps) {
    if (action === 'unchanged') continue;
    const { source, destination } = skill;
    try {
      if (command === 'install') createParents(destination, created);
      const current = plan(command, skill);
      if (current.action !== command) {
        throw new Error(`State changed: ${current.problems.join('; ') || current.action}`);
      }
      if (command === 'install') symlinkSync(source, destination, 'dir');
      else unlinkSync(destination);
      applied.push(destination);
      console.log(`Applied ${command}: ${destination}`);
    } catch (error) {
      const hint = process.platform === 'win32' && (error as NodeJS.ErrnoException).code === 'EPERM'
        ? ' Windows EPERM: check symlink privileges and directory permissions. No copy fallback.' : '';
      throw new Error(`${command} failed at ${destination}: ${error}.${hint}
Created directories: ${created.join(', ') || 'none'}
Applied ${command}: ${applied.join(', ') || 'none'}
Stopped without rollback. Resolve the error, preview with --dry-run and retry.`);
    }
  }
}
