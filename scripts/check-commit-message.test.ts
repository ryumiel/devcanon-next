import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("commit-msg validates messages through Git without making a commit", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "commit message "));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "message file");
  const limit = "docs: " + "x".repeat(74);
  for (const [message, expected] of [
    ["docs: introduce development standards", 0],
    ["\r\nfix(hook-2): check scope\r\n\r\nWhy\r\n# template\r\n", 0],
    ["docs: valid\n# editor comment", 0],
    [limit + "\n\n" + "x".repeat(80), 0],
    ["test: cover comments\n# ------------------------ >8 ------------------------\ndiff", 0],
    ["Merge branch 'main'", 0],
    ['Revert "docs: update map"', 0],
    ["fixup! old title", 0],
    ["squash! old title", 0],
    ["amend! old title", 0],
    ["# template only", 1],
    ["# wrong\n\ndocs: valid", 1],
    [" \r\n# wrong\r\n\r\ndocs: valid\r\n", 1],
    ["initial commit", 1],
    ["unknown: test", 1],
    ["feat(Bad): test", 1],
    ["fix:   ", 1],
    ["docs: update.  ", 1],
    ["docs: update\nmissing separator", 1],
    [limit + "x", 1],
    ["docs: update\n\n" + "x".repeat(81), 1],
  ] as const) {
    writeFileSync(file, message);
    const result = spawnSync("git", [
      "-c", "core.hooksPath=scripts/hooks", "hook", "run", "commit-msg", "--", file,
    ], { encoding: "utf8" });
    assert.equal(result.status, expected, `${message}: ${result.stderr}`);
    if (expected) assert.match(result.stderr, /commit-msg:/);
  }
});
