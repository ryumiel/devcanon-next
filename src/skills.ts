import { lstatSync, readlinkSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, resolve } from 'node:path';

const ids = ['devcanon-shape', 'devcanon-issue', 'devcanon-lead'] as const;

export function skillPaths() {
  const config = process.env.XDG_CONFIG_HOME || join(homedir(), '.config');
  if (!isAbsolute(config)) throw new Error('XDG_CONFIG_HOME must be absolute');
  return ids.map(id => ({
    id,
    source: resolve(import.meta.dirname, '../skills', id),
    destination: join(config, 'opencode', 'skills', id),
  }));
}

function missing(error: unknown) {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

function entry(path: string) {
  try {
    return lstatSync(path);
  } catch (error) {
    if (!missing(error)) throw error;
  }
}

// Walk from the root so even a dangling ancestor cannot look like a free slot.
function parentProblem(path: string): Inspection | undefined {
  const parents = [];
  for (let p = dirname(path); p !== dirname(p); p = dirname(p)) parents.push(p);
  for (const parent of parents.reverse()) {
    const info = entry(parent);
    if (!info) return { kind: 'absent' };
    if (info.isSymbolicLink()) return { kind: 'linked parent', detail: parent };
    if (!info.isDirectory()) return { kind: 'non-directory parent', detail: parent };
  }
}

type Inspection = {
  kind: 'absent' | 'directory' | 'file' | 'special entry' | 'matching link'
    | 'other link' | 'dangling link' | 'linked parent' | 'non-directory parent'
    | 'error';
  detail?: string;
};

export function inspect(path: string, expectedDirectory?: string): Inspection {
  try {
    const problem = parentProblem(path);
    if (problem) return problem;
    const info = entry(path);
    if (!info) return { kind: 'absent' };
    if (info.isDirectory()) return { kind: 'directory' };
    if (info.isFile()) return { kind: 'file' };
    if (!info.isSymbolicLink()) return { kind: 'special entry' };

    const target = readlinkSync(path);
    let followed;
    try {
      followed = statSync(path);
    } catch (error) {
      if (missing(error)) return { kind: 'dangling link', detail: target };
      throw error;
    }
    // Check the direct spelling as well as the filesystem destination:
    // aliases can lead to the same directory, and links before ".." can redirect it.
    const matches = expectedDirectory && followed.isDirectory()
      && resolve(dirname(path), target) === expectedDirectory
      && realpathSync.native(path) === realpathSync.native(expectedDirectory);
    return { kind: matches ? 'matching link' : 'other link', detail: target };
  } catch (error) {
    return { kind: 'error', detail: String(error) };
  }
}
