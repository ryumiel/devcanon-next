import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync,
  realpathSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { inspect } from './skills.ts';

const cli = join(import.meta.dirname, 'cli.ts');
const sources = resolve(import.meta.dirname, '../skills');
const ids = ['devcanon-shape', 'devcanon-issue', 'devcanon-lead'];
const linkType = process.platform === 'win32' ? 'junction' : 'dir';

function fixture(t: TestContext) {
  const home = mkdtempSync(join(realpathSync.native(tmpdir()), 'devcanon-'));
  t.after(() => rmSync(home, { recursive: true }));
  const config = join(home, 'config');
  const root = join(config, 'opencode', 'skills');
  function run(args: string[], xdg = config, profile = home) {
    const result = spawnSync(process.execPath, [cli, ...args], {
      cwd: home,
      env: { ...process.env, HOME: profile, USERPROFILE: profile, XDG_CONFIG_HOME: xdg },
      encoding: 'utf8',
    });
    assert.ifError(result.error);
    return result;
  }
  return { home, config, root, run, paths: ids.map(id => join(root, id)) };
}

test('help and usage errors leave an empty home untouched', t => {
  const { home, run } = fixture(t);
  for (const args of [[], ['--help'], ['status', '--help']]) {
    const result = run(args);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Usage: pnpm devcanon.*status/s);
    assert.doesNotMatch(result.stdout, /Destination:/);
  }
  for (const args of [['install'], ['--bad'], ['status', '--bad'], ['status', 'extra']]) {
    const result = run(args);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(args.at(-1)!));
    assert.match(result.stderr, /--help/);
  }
  assert.deepEqual(readdirSync(home), []);
});

test('status uses the checkout and the default config directory without creating it', t => {
  const { home, run } = fixture(t);
  const result = run(['status'], '');
  assert.equal(result.status, 0, result.stderr);
  for (const id of ids) {
    assert.ok(result.stdout.includes(`Source: ${join(sources, id)} — directory`));
    const dest = join(home, '.config', 'opencode', 'skills', id);
    assert.ok(result.stdout.includes(`Destination: ${dest} — absent`));
  }
  assert.deepEqual(readdirSync(home), []);
});

test('configuration paths cannot hide linked parents behind ".."', t => {
  const { home, run } = fixture(t);
  const alias = join(home, 'alias');
  symlinkSync(home, alias, linkType);
  const ambiguous = `${alias}/../config`;
  const explicit = run(['status'], ambiguous);
  const fallback = run(['status'], '', ambiguous);
  assert.match(explicit.stderr, /XDG_CONFIG_HOME.*\.\./);
  assert.match(fallback.stderr, /Home directory.*\.\./);
  for (const result of [explicit, fallback]) {
    assert.equal(result.status, 1);
    assert.doesNotMatch(result.stdout, /Destination:/);
  }
  assert.ok(lstatSync(alias).isSymbolicLink());
});

test('a link before ".." makes the target indirect even if it resolves correctly', {
  skip: process.platform === 'win32' && 'Windows normalizes .. before traversing links',
}, t => {
  const { root, paths } = fixture(t);
  mkdirSync(root, { recursive: true });
  const source = join(root, 'source');
  mkdirSync(source);
  symlinkSync(source, join(root, 'alias'));
  symlinkSync('alias/../source', paths[0]);
  assert.equal(realpathSync.native(paths[0]), source);
  assert.equal(inspect(paths[0], source).kind, 'other link');
  symlinkSync('source/../source', paths[1]);
  assert.equal(inspect(paths[1], source).kind, 'matching link');
});

test('status distinguishes direct, wrong-ID and dangling links and retains them', t => {
  const { root, paths, run } = fixture(t);
  mkdirSync(root, { recursive: true });
  const source = join(sources, ids[0]);
  symlinkSync(source, paths[0], linkType);
  symlinkSync(source, paths[1], linkType);
  symlinkSync(join(root, 'missing'), paths[2], linkType);
  const before = paths.map(path => readlinkSync(path));
  const result = run(['status']);
  assert.equal(result.status, 0, result.stderr);
  for (const [i, kind] of ['matching link', 'other link', 'dangling link'].entries()) {
    assert.ok(result.stdout.includes(`Destination: ${paths[i]} — ${kind}`), result.stdout);
  }
  assert.deepEqual(paths.map(path => readlinkSync(path)), before);
});

test('relative targets resolve from the link parent; indirect aliases never match', t => {
  const { root, paths } = fixture(t);
  mkdirSync(root, { recursive: true });
  const source = join(root, 'source');
  mkdirSync(source);
  try {
    symlinkSync(relative(root, source), paths[0], 'dir');
  } catch (error) {
    if (process.platform !== 'win32' || (error as NodeJS.ErrnoException).code !== 'EPERM') throw error;
    return t.skip('Creating relative symlinks requires Windows symlink privileges');
  }
  assert.equal(inspect(paths[0], source).kind, 'matching link');
  symlinkSync(paths[0], paths[1], 'dir');
  assert.equal(inspect(paths[1], source).kind, 'other link');
});

test('regular entries survive and inspection stops at unsafe parents', t => {
  const { home, config, root, paths, run } = fixture(t);
  mkdirSync(root, { recursive: true });
  writeFileSync(paths[0], 'keep');
  mkdirSync(paths[1]);
  const result = run(['status']);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.stdout.includes(`${paths[0]} — file`));
  assert.ok(result.stdout.includes(`${paths[1]} — directory`));
  assert.equal(readFileSync(paths[0], 'utf8'), 'keep');
  assert.deepEqual(readdirSync(paths[1]), []);
  assert.equal(inspect(join(paths[0], 'child')).kind, 'non-directory parent');
  const alias = join(home, 'alias');
  symlinkSync(config, alias, linkType);
  assert.match(run(['status'], alias).stdout, /linked parent/);
  assert.ok(lstatSync(alias).isSymbolicLink());
  assert.equal(inspect(join(home, 'invalid\0name')).kind, 'error');
});
