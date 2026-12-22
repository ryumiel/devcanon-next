import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

function fixture(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), 'docs-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const checker = fileURLToPath(new URL('./check-docs.ts', import.meta.url));
  return function check(text: string) {
    writeFileSync(join(cwd, 'guide.md'), text);
    return spawnSync(process.execPath, [checker], { cwd, encoding: 'utf8' });
  };
}

test('list indentation is relative to the parent item; standalone code is skipped', (t) => {
  const check = fixture(t);
  const nested = check('- Parent\n    - [broken](missing.md)\n');
  assert.equal(nested.status, 1);
  assert.match(nested.stderr, /guide\.md:2: .*missing\.md/);
  const code = check('Example:\n\n    - [sample](missing.md)\n');
  assert.equal(code.status, 0, code.stderr);
});

for (const [kind, text] of [
  ['paragraph', 'Paragraph\n    [broken](missing.md)\n'],
  ['nested list', '- - Outer\n      [broken](missing.md)\n'],
]) {
  test(`checks indented ${kind} continuations`, (t) => {
    const result = fixture(t)(text);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /guide\.md:2: .*missing\.md/);
  });
}

for (const [kind, text] of [
  ['triple-backtick span', '```sample```\n'],
  ['list code', '-     [sample](missing.md)\n'],
  ['quoted fence', '> ```md\n> [sample](missing.md)\n> ```\n'],
]) {
  test(`skips ${kind} and checks the following link`, (t) => {
    const check = fixture(t);
    const sample = check(text);
    assert.equal(sample.status, 0, sample.stderr);
    const after = check(`${text}\n[broken](after.md)\n`);
    assert.equal(after.status, 1);
    assert.match(after.stderr, /after\.md/);
  });
}

test('Markdown quality checks flag empty pages, missing newlines and unclosed fences', (t) => {
  const check = fixture(t);
  for (const [text, reason] of [
    [' \n', 'empty document'],
    ['# Title', 'missing final newline'],
    ['~~~md\n# Example\n', 'unclosed code fence'],
    ['- Item\n  ```\n\nNext paragraph\n', 'unclosed code fence'],
  ]) {
    const result = check(text);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(reason), result.stderr);
  }
  const example = check('```md\n[Example](missing.md)\n```\n');
  assert.equal(example.status, 0, example.stderr);
});
