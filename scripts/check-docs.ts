import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { posix as path } from 'node:path';

const staged = process.argv[2] === '--staged';
if (process.argv.length !== (staged ? 3 : 2)) {
  console.error('Usage: node scripts/check-docs.ts [--staged]');
  process.exit(2);
}

// Keep the spelling from directory entries or the index even on Windows.
const files = new Map<string, () => string>();
function walk(dir: string) {
  for (const entry of readdirSync(dir || '.', { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const name = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(name);
    if (entry.isFile()) files.set(name, () => readFileSync(name, 'utf8'));
  }
}

function git(...args: string[]) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

if (staged) {
  // Read the index Git supplied to the hook, including before HEAD exists.
  for (const row of git('ls-files', '--stage', '-z').split('\0')) {
    if (!row) continue;
    const tab = row.indexOf('\t');
    const [mode, oid, stage] = row.slice(0, tab).split(' ');
    if (stage !== '0') throw new Error('Resolve index conflicts before checking docs.');
    if (mode.startsWith('100')) files.set(row.slice(tab + 1), () => git('cat-file', 'blob', oid));
  }
} else {
  walk('');
}

const headings = new Map<string, Set<string>>();
const links = [];
for (const [name, read] of files) {
  if (!/\.md$/i.test(name)) continue;
  const ids = new Set<string>();
  headings.set(name, ids);
  function report(line: number, reason: string) {
    console.error(`${name}:${line}: ${reason}`);
    process.exitCode = 1;
  }
  const text = read();
  if (!text.trim()) report(1, 'empty document');
  else if (!text.endsWith('\n')) report(text.split('\n').length, 'missing final newline');
  // Four spaces start code relative to the containing list item's content.
  const columns = [0];
  let fence;
  let paragraph = false;
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim()) {
      paragraph = false;
      continue;
    }
    const indent = raw.match(/^ */)![0].length;
    while (indent < columns[columns.length - 1]) {
      columns.pop();
      if (fence) report(fence.line, 'unclosed code fence');
      fence = undefined;
    }
    let line = raw.slice(columns.at(-1));
    if (fence) {
      if (fence.close.test(line)) fence = undefined;
      continue;
    }
    // A line can open several list items. With five or more spaces after
    // the marker, only the first belongs to the marker; the rest start code.
    let item;
    while ((item = line.match(/^ {0,3}(?:[-+*]|\d{1,9}[.)]) (?: {0,3}(?=\S))?/))) {
      paragraph = false;
      columns.push(columns[columns.length - 1] + item[0].length);
      line = line.slice(item[0].length);
    }
    // Backtick fence info strings cannot contain another backtick.
    const [, quote, marker] = line.match(/^( {0,3}> ?)? {0,3}(`{3,}(?=[^`]*$)|~{3,})/) ?? [];
    if (marker) {
      paragraph = false;
      const prefix = quote ? ' {0,3}> ?' : '';
      fence = {
        line: index + 1,
        close: new RegExp(`^${prefix} {0,3}${marker[0]}{${marker.length},}\\s*$`),
      };
      continue;
    }
    // Indented code cannot interrupt an ordinary paragraph.
    if (!paragraph && /^(?: {4}|\t)/.test(line)) continue;
    const title = line.match(/^ {0,3}#{1,6}\s+(.+)/)?.[1];
    paragraph = !title;
    if (title) {
      const base = title.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-');
      let id = base;
      for (let n = 1; ids.has(id); n++) id = `${base}-${n}`;
      ids.add(id);
    }
    const prose = line.replace(/(`+)(?!`).*?(?<!`)\1(?!`)/g, '');
    for (const match of prose.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      links.push({ name, line: index + 1, href: match[1] });
    }
  }
  if (fence) report(fence.line, 'unclosed code fence');
}

function check(name: string, href: string) {
  if (/^[a-z][a-z\d+.-]*:/i.test(href) && !/^[a-z]:/i.test(href)) return;
  const hash = href.indexOf('#');
  const raw = hash < 0 ? href : href.slice(0, hash);
  let file, anchor;
  try {
    file = decodeURIComponent(raw);
    anchor = hash < 0 ? '' : decodeURIComponent(href.slice(hash + 1));
  } catch {
    return 'invalid URL encoding';
  }
  if (/^(?:\/|[a-z]:)|\\/i.test(file)) return 'expected a relative path with forward slashes';
  const target = file ? path.join(path.dirname(name), file) : name;
  if (target === '..' || target.startsWith('../')) return 'path escapes repository';
  if (!files.has(target)) return 'missing file or incorrect case';
  if (anchor && !headings.get(target)?.has(anchor)) return 'missing heading';
}

if (!headings.size) {
  console.error('No Markdown files found. Check the repository root or staged files.');
  process.exitCode = 1;
}
for (const { name, line, href } of links) {
  const error = check(name, href);
  if (error) {
    console.error(`${name}:${line}: ${error}: ${href}`);
    process.exitCode = 1;
  }
}
if (!process.exitCode) {
  console.log(`Checked ${headings.size} Markdown files in the ${staged ? 'index' : 'working tree'}.`);
}
