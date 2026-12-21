# Writing a DevCanon-next pull request

This guide governs PR titles and bodies in this repository only. Use the
[development standard](development-standard.md#track-work-in-the-issue) for
what belongs in the issue, PR, and session.

## Title

Use `type: summary` or `type(scope): summary`. Count the entire title,
including spaces and punctuation, against the limit of 80 UTF-16 code units.
Use the [commit types and scope syntax](../../CONTRIBUTING.md#commit-messages).
Write one space after the colon and describe the outcome in a single line.

- `docs(adoption): explain how to restore a pin` identifies a specific area.
- `docs: clarify review evidence` works without a scope.
- Change `Docs(Adoption):explain rollback` to `docs(adoption): explain rollback`
  to use lowercase names and insert the space.
- Replace `fix: TODO` with `fix: reject a missing issue number` to name the fix.

## Body

Start with the [GitHub template](../../.github/pull_request_template.md).
Use each exact `##` heading once, starting in the first column. Write directly
under it. Template comments are prompts; remove them as you write.

- **Summary:** Describe the outcome in a sentence.
- **Why:** Explain the problem and link the decision or contract behind it.
- **Changes:** Identify the parts to inspect and the choices that matter.
- **Impact:** Name affected readers or systems, compatibility, risks, and
  what remains unchanged.
- **Verification:** Connect each criterion to a repeatable check, observed
  result, and [limits of the evidence](development-standard.md#show-what-the-evidence-supports).
  Include the revision and link the original GitHub Actions runs, reviews,
  findings, and follow-ups as they become available. If an independent review
  happened elsewhere, record the reviewer, revision, findings, and resolution
  in a PR comment and link it. A request for review does not establish completion.
- **Related Issues:** Put one local issue reference per line. Use `Closes #123`
  when merging should close the issue, or `Refs #123` to keep it open. Use
  positive decimal numbers without leading zeros. Put explanations in **Why**.

Keep live results in their original records. A hand-maintained status checklist
can go stale when a review finishes or a new commit changes the revision.
For example, compare [PR #2](https://github.com/ryumiel/devcanon-next/pull/2)
with its [Connector receipt](https://github.com/ryumiel/devcanon-next/pull/2#issuecomment-7913300475).

## Worked example

This example rewrites PR #2 in the local format. Its links and measurements
refer to that change. Replace them when preparing a new PR.

Title: `docs(adoption): explain how to verify a pinned standards revision`

```markdown
## Summary

Projects can read both standards at a recorded commit from linked worktrees.

## Why

A branch can advance while a project still relies on the previous guidance.

## Changes

Add one adoption guide and a task link in the repository map.

## Impact

The shared rules stay unchanged. Each new consumer clone needs local setup.

## Verification

At ab33b9b, follow the map and read both pinned files from each worktree
(AC1–2). Both returned the same blob IDs even with uncommitted source edits.
For AC3–4, remove the location and register it again, then change and revert
the pin in a test clone. Access recovered and the original IDs returned.
The upgrade was simulated; permission denial was untested.
For AC5–6, trace the export example and try resuming from the issue and PR.
A fresh reader reconstructed the scope and limitations without session history.

[Checks](https://github.com/ryumiel/devcanon-next/actions/runs/50807204163)
and [Connector review](https://github.com/ryumiel/devcanon-next/pull/2#issuecomment-7913267567)
cover ab33b9b. See [PR #2](https://github.com/ryumiel/devcanon-next/pull/2)
for the independent reviewer and detailed observations.

## Related Issues

Closes #1
```

## Check a draft

Run `node scripts/check-pr.mjs path/to/event.json` with a UTF-8 GitHub
`pull_request` event or a local JSON object containing `pull_request.title`
and `pull_request.body` as strings. For an existing PR, pass its number to
GitHub CLI and pipe the result to the checker:

```sh
gh pr view 123 --json title,body --jq '{pull_request: .}' | node scripts/check-pr.mjs -
```

The [workflow](../../.github/workflows/checks.yml) checks openings, pushes to
the PR, reopenings, edits (including title or body), and transitions to ready
for review. A plain branch push runs repository checks without PR metadata.
Run `node scripts/check.mjs` locally to exercise the format tests too.

The [format checker](../../scripts/pr-format.mjs) recognizes a limited Markdown
format. Use plain prose or bullets. Comments, quotations, code examples,
and placeholders such as `TODO`, `TBD`, or `...` alone cannot fill a section.
Keep issue lines outside such examples. CI checks structure and syntax.
An [independent reviewer](development-standard.md#review-the-actual-revision-independently)
checks meaning, accuracy, issue relevance, and whether the evidence suffices.

Merge only when independent review, Codex Connector Review, and CI all pass
on the final PR revision and all blocking findings are resolved. Missing,
skipped, and superseded results do not count.
