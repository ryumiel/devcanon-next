import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, readlinkSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, parse, resolve, sep } from 'node:path';

const ids = ['devcanon-shape', 'devcanon-issue', 'devcanon-lead'] as const;
const separator = sep === '\\' ? /[\\/]/ : /\//;

function ambiguousWindowsPath(path: string) {
  if (process.platform !== 'win32') return false;
  return (isAbsolute(path) && !/^[a-z]:[\\/]/i.test(path))
    || (!isAbsolute(path) && path.includes(':'))
    || path.slice(2).includes(':')
    || path.split(separator).some(part => part !== '.' && part !== '..'
      && (/[. ]$/.test(part) || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part)));
}

export function skillPaths() {
  const xdg = process.env.XDG_CONFIG_HOME;
  const base = xdg || homedir();
  const label = xdg ? 'XDG_CONFIG_HOME' : 'Home directory';
  if (!isAbsolute(base) || base.split(separator).includes('..')) {
    throw new Error(`${label} must be absolute without ".." components`);
  }
  if (ambiguousWindowsPath(base)) throw new Error(`${label}: ambiguous Windows path`);
  const config = xdg || join(base, '.config');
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
function walkParents(path: string, created?: string[]): Inspection | undefined {
  const parents = [];
  for (let p = dirname(path); p !== dirname(p); p = dirname(p)) parents.push(p);
  for (const parent of parents.reverse()) {
    const info = entry(parent);
    if (!info) {
      if (!created) return { kind: 'absent', detail: parent };
      mkdirSync(parent);
      created.push(parent);
      continue;
    }
    if (info.isSymbolicLink()) return { kind: 'linked parent', detail: parent };
    if (!info.isDirectory()) return { kind: 'non-directory parent', detail: parent };
  }
}

export function createParents(path: string, created: string[]) {
  const problem = walkParents(path, created);
  if (problem) throw new Error(`${problem.kind}: ${problem.detail}`);
}

type Inspection = {
  kind: 'absent' | 'directory' | 'file' | 'special entry' | 'matching link'
    | 'other link' | 'dangling link' | 'linked parent' | 'non-directory parent'
    | 'junction' | 'error';
  detail?: string;
};

// Node's lstat and readlink expose junctions like directory symlinks.
function isJunction(path: string) {
  const fsutil = join(process.env.SystemRoot!, 'System32/fsutil.exe');
  const output = execFileSync(fsutil, ['reparsepoint', 'query', path], { encoding: 'utf8' });
  // Read only the tag line; the labels are localized and later lines include data.
  const tag = output.split(/\r?\n/, 1)[0].match(/\b0x[0-9a-f]{8}\b/i)?.[0].toLowerCase();
  if (tag === '0xa000000c') return false; // IO_REPARSE_TAG_SYMLINK
  if (tag === '0xa0000003') return true; // IO_REPARSE_TAG_MOUNT_POINT
  throw new Error(`Cannot determine Windows link type: ${path}`);
}

// Walk the unnormalized target: even "alias/.." can traverse another link
// while resolving to the same directory as a direct link.
function directDirectory(path: string, target: string) {
  const { root } = parse(target);
  let current = root || dirname(path);
  for (const part of target.slice(root.length).split(separator)) {
    if (!part || part === '.') continue;
    current = join(current, part);
    if (!lstatSync(current).isDirectory()) return false;
  }
  return true;
}

export function inspect(path: string, expectedDirectory?: string): Inspection {
  try {
    const problem = walkParents(path);
    if (problem) return problem;
    const info = entry(path);
    if (!info) return { kind: 'absent' };
    if (info.isDirectory()) return { kind: 'directory' };
    if (info.isFile()) return { kind: 'file' };
    if (!info.isSymbolicLink()) return { kind: 'special entry' };

    const bytes = readlinkSync(path, 'buffer');
    const target = bytes.toString();
    if (!bytes.equals(Buffer.from(target)) || ambiguousWindowsPath(target)) {
      return { kind: 'other link', detail: target };
    }
    let followed;
    try {
      followed = statSync(path);
    } catch (error) {
      if (missing(error)) return { kind: 'dangling link', detail: target };
      throw error;
    }
    const matches = expectedDirectory && followed.isDirectory()
      && resolve(dirname(path), target) === expectedDirectory
      && directDirectory(path, target)
      && realpathSync.native(path) === realpathSync.native(expectedDirectory);
    if (matches && process.platform === 'win32' && isJunction(path)) {
      return { kind: 'junction', detail: target };
    }
    return { kind: matches ? 'matching link' : 'other link', detail: target };
  } catch (error) {
    return { kind: 'error', detail: String(error) };
  }
}
