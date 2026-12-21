import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { validate } from './pr-format.mjs';

const guide = readFileSync('docs/guidelines/pr-guideline.md', 'utf8').replaceAll('\r\n', '\n');
const template = readFileSync('.github/pull_request_template.md', 'utf8');
const title = /^Title: `(.+)`$/m.exec(guide)[1];
const body = /```markdown\n([\s\S]*?)\n```/.exec(guide)[1];

function check(changes = {}, problem) {
  const errors = validate({ title, body, ...changes });
  if (problem) assert.match(errors.join('\n'), problem, JSON.stringify(changes));
  else assert.deepEqual(errors, []);
}

test('the worked example passes using the same event file argument as Actions', t => {
  const dir = mkdtempSync(join(tmpdir(), 'pr event '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'payload.json');
  writeFileSync(path, JSON.stringify({ action: 'opened', pull_request: { title, body } }));
  const result = spawnSync(process.execPath, ['scripts/check-pr.mjs', path], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('an edited event with an invalid body fails on stdin', () => {
  const input = JSON.stringify({ action: 'edited', pull_request: { title, body: template } });
  const result = spawnSync(process.execPath, ['scripts/check-pr.mjs', '-'], { input, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Fill in ## Summary/);
});

test('PR titles have a typed prefix, optional scope and at most 80 UTF-16 units', () => {
  const limit = 'docs: ' + 'x'.repeat(72) + '🚀';
  check({ title: limit });
  check({ title: limit + 'x' }, /80 characters/);
  check({ title: 'fix(hook-2): check a draft' });
  for (const invalid of [
    '', 'Merge branch main', 'unknown: change', 'docs(): test', 'docs(Bad): test',
    'docs:no space', 'fix:  extra space', 'fix: TODO', 'fix: ...', 'fix: a\nb',
  ]) check({ title: invalid }, /summary/);
});

test('template prompts alone fail; completing all six sections passes', () => {
  const headings = text => text.match(/^## .+$/gm);
  assert.deepEqual(headings(template), headings(body));
  check({ body: template }, /Fill in ## Summary/);
  const filled = template.replace(/<!--[\s\S]*?-->/g, (_, index) =>
    index > template.indexOf('## Related Issues') ? 'Refs #3' : 'Explain the local PR format.');
  check({ body: filled.replace(/\r?\n/g, '\r\n') });
  for (const heading of headings(body)) {
    check({ body: body.replace(heading, '') }, /Missing heading/);
  }
  check({ body: null }, /Missing heading/);
  check({ body: body + '\n## Why\nMore context' }, /Duplicate heading/);
});

test('empty sections, placeholders and examples cannot supply the missing explanation', () => {
  for (const empty of [
    '', '   ', '- [ ] TODO', '**TBD**', '...', '[placeholder]', 'N/A', '<replace me>',
    '<!-- first\nhidden\n-->', '```md\nexample\n```', '    example', '> example',
    '### Example\nunrelated text', '`example`', '<pre>\nexample\n</pre>',
  ]) check({ body: body.replace(/## Why[^]*?## Changes/, `## Why\n${empty}\n## Changes`) }, /Fill in ## Why/);
  for (const wrapper of ['<!--\n%s\n-->', '````md\n%s\n````', '~~~\n%s\n~~~', '- ```md\n%s\n  ```']) {
    check({ body: wrapper.replace('%s', body) }, /Missing heading/);
  }
});

test('list markers, blank entities and link definitions do not fill Why', () => {
  for (const empty of [
    '1. TODO', '1. ...', '12) [ ] TBD', '  2.\t**TODO**', '1.', '2) `example`',
    '&nbsp;', '&#160; &#xA0;', '&ensp;&emsp;', '1.&nbsp;...', '\u00a0\u200b',
    '[ref]: https://example.org', '  [ref]: <https://example.org> "Example"',
  ]) {
    const draft = body.replace(/## Why[^]*?## Changes/, `## Why\n${empty}\n## Changes`);
    assert.deepEqual(validate({ title, body: draft }), ['Fill in ## Why.'], empty);
  }
});

test('inline comment examples leave prose and later headings visible', () => {
  for (const text of [
    '1. The parser treated `<!--` as a comment.',
    '2) A literal `` `<!--` `` hid the rest of the draft. <!-- actual comment -->',
    '[Readers][ref] lost the next heading.\n\n[ref]: https://example.org',
  ]) check({ body: body.replace(/## Why[^]*?## Changes/, `## Why\n${text}\n## Changes`) });
  const draft = body.replace(/## Why[^]*?## Changes/, '## Why\n`<!--` <!-- hidden -->\n## Changes');
  assert.deepEqual(validate({ title, body: draft }), ['Fill in ## Why.']);
});

test('only explicit local issue lines under Related Issues count', () => {
  check({ body: body.replace('Closes #1', 'Closes #12\nRefs #3') });
  for (const invalid of [
    '', 'Closes #0', 'Closes #012', 'Closes #abc', 'Closes #3x', 'Closes #',
    'Refs #3\nCloses #bad', 'Example: Closes #1', 'Closes #1 in the docs',
    '`Closes #1`', '> Closes #1', '    Closes #1', '<!-- Closes #1 -->',
    '<!--\nCloses #1\n-->', '~~~md\nCloses #1\n~~~', '```text\nCloses #1\n```',
    '<code>\nCloses #1\n</code>', '### Example\nCloses #1', 'Closes #<!-- -->1',
  ]) {
    const draft = body.replace('## Summary', '## Summary\nCloses #8').replace('Closes #1', invalid);
    check({ body: draft }, /Related Issues/);
  }
});
