import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync,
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
  function run(args: string[], xdg = config, profile = home, entry = cli, preload = '') {
    const flags = preload ? ['--import', `data:text/javascript,${encodeURIComponent(preload)}`] : [];
    const result = spawnSync(process.execPath, [...flags, entry, ...args], {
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
  for (const args of [['unknown'], ['--bad'], ['status', '--dry-run'], ['install', 'extra'], ['uninstall', '--bad'], ['status', '--bad'], ['status', 'extra']]) {
    const result = run(args);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(args.at(-1)!));
    assert.match(result.stderr, /--help/);
  }
  assert.deepEqual(readdirSync(home), []);
});

test('management help, previews and absent removal never create parents', t => {
  const { run, home } = fixture(t);
  for (const command of ['install', 'uninstall']) {
    const help = run([command, '--help']);
    assert.equal(help.status, 0);
    assert.match(help.stdout, /--dry-run.*no manifest.*manually/s);
    const preview = run([command, '--dry-run']);
    assert.equal(preview.status, 0, preview.stderr);
    assert.match(preview.stdout, command === 'install' ? /Create missing parent/ : /unchanged/);
  }
  assert.equal(run(['uninstall']).status, 0);
  assert.deepEqual(readdirSync(home), []);
});

test('install, inspect, preview and remove only direct links; retries are harmless', t => {
  const { run, paths, root, home } = fixture(t);
  const first = run(['install']);
  if (process.platform === 'win32' && first.stderr.includes('Windows EPERM')) {
    assert.equal(first.status, 1);
    assert.deepEqual(readdirSync(root), []);
    return t.skip('Windows denied directory symlinks');
  }
  assert.equal(first.status, 0, first.stderr);
  const before = paths.map((path, i) => {
    const info = lstatSync(path);
    assert.ok(info.isSymbolicLink());
    assert.equal(readlinkSync(path), join(sources, ids[i]));
    return info;
  });
  assert.equal(run(['status']).stdout.match(/matching link/g)?.length, 3);
  for (const args of [['install'], ['uninstall', '--dry-run']]) {
    const result = run(args);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(readdirSync(home), ['config']);
    assert.equal(result.stdout.match(args.length === 1 ? /unchanged:/g : /uninstall:/g)?.length, 3);
    for (const [i, path] of paths.entries()) {
      assert.equal(lstatSync(path).ino, before[i].ino);
      assert.equal(lstatSync(path).ctimeMs, before[i].ctimeMs);
    }
  }
  writeFileSync(join(root, 'keep'), 'unrelated');
  for (let n = 0; n < 2; n++) {
    const result = run(['uninstall']);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(readdirSync(root), ['keep']);
  }
});

test('a late conflict blocks every change, including removal of a manual match', t => {
  const { root, paths, run } = fixture(t);
  mkdirSync(root, { recursive: true });
  try {
    symlinkSync(join(sources, ids[0]), paths[0], 'dir');
  } catch (error) {
    if (process.platform !== 'win32' || (error as NodeJS.ErrnoException).code !== 'EPERM') throw error;
    return t.skip('Windows denied directory symlinks');
  }
  writeFileSync(paths[2], 'keep');
  for (const command of ['install', 'uninstall']) {
    for (const args of [[command, '--dry-run'], [command]]) {
      const result = run(args);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /devcanon-lead: file.*No changes/s);
      assert.equal(readFileSync(paths[2], 'utf8'), 'keep');
      assert.deepEqual(readdirSync(root).sort(), [ids[2], ids[0]]);
    }
  }
  rmSync(paths[2]);
  assert.equal(run(['uninstall']).status, 0);
  assert.deepEqual(readdirSync(root), []);
});

test('preserve wrong, dangling and matching junctions or ordinary directories', t => {
  const { root, paths, run, home } = fixture(t);
  mkdirSync(root, { recursive: true });
  if (process.platform === 'win32') symlinkSync(join(sources, ids[0]), paths[0], 'junction');
  else mkdirSync(paths[0]);
  symlinkSync(join(home, 'missing'), paths[1], linkType);
  symlinkSync(join(sources, ids[0]), paths[2], linkType);
  for (const command of ['install', 'uninstall']) {
    const result = run([command]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /(?:junction|directory).*dangling link.*other link/s);
    assert.equal(readdirSync(root).length, 3);
    assert.equal(readlinkSync(paths[1]), join(home, 'missing'));
  }
});

test('reject linked parents and ambiguous configuration before creating children', t => {
  const { home, config, run } = fixture(t);
  symlinkSync(home, config, linkType);
  for (const command of ['install', 'uninstall']) {
    assert.match(run([command]).stderr, /linked parent/);
    assert.equal(run([command], `${config}/../elsewhere`).status, 1);
    if (process.platform === 'win32') {
      assert.match(run([command], `${config}.`).stderr, /ambiguous/);
    }
  }
  assert.deepEqual(readdirSync(home), ['config']);
});

test('preflight checks every source and regular SKILL.md before creating anything', t => {
  const { home, config, run } = fixture(t);
  const src = join(home, 'src');
  mkdirSync(src);
  for (const file of ['cli.ts', 'links.ts', 'skills.ts']) {
    copyFileSync(join(import.meta.dirname, file), join(src, file));
  }
  const skills = join(home, 'skills');
  mkdirSync(join(skills, ids[0]), { recursive: true });
  mkdirSync(join(skills, ids[1], 'SKILL.md'), { recursive: true });
  for (const command of ['install', 'uninstall']) {
    const result = run([command], config, home, join(src, 'cli.ts'));
    assert.equal(result.status, 1);
    assert.match(result.stderr, /SKILL.md: absent.*SKILL.md: directory.*devcanon-lead: absent/s);
    assert.equal(lstatSync(config, { throwIfNoEntry: false }), undefined);
  }
});

test('an inspection error is never treated as an empty slot', t => {
  const { home, config, paths, root, run } = fixture(t);
  mkdirSync(root, { recursive: true });
  mkdirSync(paths[0]);
  const preload = `
    import fs from 'node:fs';
    import { syncBuiltinESMExports } from 'node:module';
    const { lstatSync } = fs;
    fs.lstatSync = path => {
      if (path === ${JSON.stringify(paths[2])}) {
        throw Object.assign(new Error('EACCES simulated'), { code: 'EACCES' });
      }
      return lstatSync(path);
    };
    syncBuiltinESMExports();
  `;
  for (const args of [['install'], ['install', '--dry-run'], ['uninstall']]) {
    const result = run(args, config, home, cli, preload);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /devcanon-shape: directory.*EACCES simulated.*No changes/s);
    assert.deepEqual(readdirSync(root), [ids[0]]);
  }
});

test('report a partial install and allow retry; recheck before each unlink', t => {
  const { config, home, run, paths } = fixture(t);
  const preload = `
    import fs from 'node:fs';
    import { syncBuiltinESMExports } from 'node:module';
    const { symlinkSync, unlinkSync } = fs;
    let calls = 0;
  `;
  const failed = run(['install'], config, home, cli, preload + `
    fs.symlinkSync = (...args) => {
      if (++calls === 2) throw Object.assign(new Error('EPERM simulated'), { code: 'EPERM' });
      symlinkSync(...args);
    };
    syncBuiltinESMExports();
  `);
  assert.equal(failed.status, 1);
  if (process.platform === 'win32') assert.match(failed.stderr, /Windows EPERM/);
  if (process.platform === 'win32' && !failed.stderr.includes('simulated')) {
    return t.skip('Windows denied directory symlinks');
  }
  assert.match(failed.stderr, /EPERM simulated.*Applied install: .*devcanon-shape.*retry/s);
  assert.ok(lstatSync(paths[0]).isSymbolicLink());
  assert.equal(lstatSync(paths[1], { throwIfNoEntry: false }), undefined);
  assert.equal(run(['install']).status, 0);
  const interrupted = run(['uninstall'], config, home, cli, preload + `
    fs.unlinkSync = path => {
      unlinkSync(path);
      if (++calls === 1) {
        const next = ${JSON.stringify(paths[1])};
        unlinkSync(next);
        fs.writeFileSync(next, 'replacement');
      }
    };
    syncBuiltinESMExports();
  `);
  assert.equal(interrupted.status, 1);
  assert.match(interrupted.stderr, /State changed.*Applied uninstall: .*devcanon-shape/s);
  assert.equal(readFileSync(paths[1], 'utf8'), 'replacement');
  assert.ok(lstatSync(paths[2]).isSymbolicLink());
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
  const direct = process.platform === 'win32' ? 'junction' : 'matching link';
  for (const [i, kind] of [direct, 'other link', 'dangling link'].entries()) {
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
