# Writing a DevCanon-next pull request

This guide governs PR titles and bodies in this repository only. Use the
[development standard](development-standard.md#track-work-in-the-issue) for
what belongs in the issue, PR, and session.

## Title

Use `type: summary` or `type(scope): summary`. Count the entire title,
including spaces and punctuation, against the limit of 80 UTF-16 code units.
Use the [commit types and scope syntax](../../CONTRIBUTING.md#commit-messages).
Write one space after the colon and describe the outcome in a single line.

- `docs(adoption): clarify who chooses project checks` identifies a specific area.
- `docs: clarify review evidence` works without a scope.
- Change `Docs(Adoption):explain scope` to `docs(adoption): explain scope`
  to use lowercase names and insert the space.
- Replace `fix: TODO` with `fix: reject a missing issue number` to name the fix.

## Body

Before opening a PR, obtain a PASS on the exact head SHA you will publish
from a reviewer who did not implement the change. If the head changes before
opening, obtain a new PASS on the replacement SHA first.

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
  In the initial body, name the independent reviewer, give the reviewed SHA
  and verdict, and briefly explain how any relevant findings were handled.
- **Related Issues:** Put one local issue reference per line. Use `Closes #123`
  when merging should close the issue, or `Refs #123` to keep it open. Use
  positive decimal numbers without leading zeros. Put explanations in **Why**.

Use the original GitHub Actions runs and Codex Connector Review results.
Link them when useful. Do not copy results into the issue, PR, or comments.
If the head changes after opening, obtain a new independent PASS on the
final SHA before merging. Add a short follow-up only if the existing record
omits information needed to assess that revision.

Complete verification and independent review, address findings, and summarize
results and limits in the PR. Then [discard temporary materials by default](development-standard.md#discard-temporary-verification-materials-by-default)
under existing permissions and safeguards. This covers only temporary
verification logs and detailed independent review materials created for the
task. Keep only what the user or project explicitly requires. Make no separate
copies. Exclude GitHub originals, sessions, user materials, and existing backups.

## Worked example

This historical example summarizes [PR #2](https://github.com/ryumiel/devcanon-next/pull/2)
and the setup it described at the time. For current project requirements,
see [project ownership](../adoption.md). Use your own revision and results.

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

Independent document reviewer: PASS on `ab33b9b3fa01a87769c00921b19f81eeed62cea3`
for AC1–6. No open blockers.

- AC1–2: Follow the map and read the pinned files in both worktrees. The
  contents matched despite local edits.
- AC3–4: Register the missing location again, then change and revert the pin
  in a test clone. Access recovered and the original files returned. The
  upgrade was simulated; permission denial was untested.
- AC5–6: Trace the export example and resume from the issue and PR. A fresh
  reader identified the agreed scope and limits without session history.

[CI](https://github.com/ryumiel/devcanon-next/actions/runs/50807204163) ·
[Connector review](https://github.com/ryumiel/devcanon-next/pull/2#issuecomment-7913267567)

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
