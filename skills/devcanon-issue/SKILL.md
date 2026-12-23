---
name: devcanon-issue
description: Deliver one agreed GitHub Issue through verification, independent review and authorized closeout, directly or by delegation.
metadata:
  opencode/autoinvoke: false
---

# Deliver one GitHub Issue

For a direct request, select `$devcanon-issue` in OpenChamber's composer.
Follow the same steps for direct and delegated work. No shaping or Lead
Skill is required.

## Confirm scope and authority

1. Identify the target repository, Issue, decision owner and authorized
   actions. Use native OpenChamber facilities. Read only relevant project
   instructions, authoritative contracts, decisions and checks. Follow the
   project's AFDS practices and permissions. Pause affected work if sources
   are inaccessible or authority is unclear. Request access or clarification.
2. Check that the Issue and accessible sources are **Agent-ready**: another
   implementer can explain the problem, goal, scope, exclusions, constraints,
   dependencies and reasons for key decisions, then start and verify each
   observable criterion without guessing intent. Readiness grants no permission.
3. Fill gaps from authoritative sources. Ask the owner about unresolved
   decisions before implementing affected work. Record agreed clarifications
   in the Issue when authorized or return proposed edits to its owner.
   Reassess readiness. Identify any missing prerequisite or test environment,
   which step it blocks and what would unblock it.

If scope, intent, contract or criteria change at any point, pause affected
work and return to the decision owner. Before applying changed criteria,
record the old and new criteria, reason and evidence of agreement in the
Issue. If necessary, have its owner do so. Reassess and reverify affected work.

## Implement and verify

Confirm the base, branch, workspace ownership and existing changes. Coordinate
overlap before editing. Prepare an authorized branch or worktree. Keep scratch
files separate by owner in a confirmed ignored location where available.
Protect private data and other people's work.

Implement the agreed scope, updating authoritative sources and affected
examples as needed. Run project checks and tests that observe each criterion.
Record how to repeat each check, what happened and what remains unverified.
Resolve failures, rerun affected checks, inspect the diff and commit only
intended changes through normal hooks. Identify the proposed final commit SHA.

## Obtain independent review

The implementing session must directly delegate to a fresh, read-only
subagent uninvolved in implementation. Supply the base, full head SHA,
agreed criteria and verification evidence with limits. Have it inspect the
actual diff against those criteria and evidence, check relevant prior
findings and return findings and an explicit verdict for that SHA.

Confirm explicit PASS in the implementing session. Self-review and a Lead's
separate assignment cannot substitute. If delegation is unauthorized,
unavailable or inconclusive, report the unmet gate and stop before opening
a PR or taking any other review-dependent action. Address findings, retest,
commit fixes and repeat independent review.

## Publish and merge within authority

Check project policy and permission separately for pushing and opening a PR.
Before opening, confirm the published head matches the independent PASS.
Link the Issue and follow the project's PR template and policies. Summarize
the checks that matter to reviewers, what they showed and any relevant
limits or remaining risks. Include reproduction steps when useful.

Keep detailed evidence for each criterion in the session or handoff unless
the project requires it in the PR. Exclude independent review metadata
from the PR description: reviewer identity, model, reviewed SHA, verdict
and session or message IDs.

Prefer native OpenChamber PR Wait. Supplement only a verified coverage gap
with a bounded model-free check of the missing result. Avoid repeated agent
runs. Inspect original CI and Connector records after each notification.

Immediately before merging, verify **all** of the following:

- Explicit merge authorization or an applicable prior agreement.
- Independent PASS, Codex Connector Review PASS and CI PASS, each for the
  same current final PR head SHA.
- All blockers resolved and every additional project condition satisfied.

Silence, reactions, skipped, missing or superseded results never count.
Hold the merge on any gap. Guard the merge against a changed head. Whenever
the SHA changes, rerun relevant checks, repeat direct independent review,
refresh verification and obtain new applicable results for that SHA before
proceeding. Recheck authority and gates.

## Hand off or finish

At a pause or completion, return the result to the requester or delegator.
Keep accessible Issue and PR records current within permissions; otherwise
provide the owner with the missing update. In the handoff, include status,
scope, authority, decisions and reasons, revision, evidence and limits,
review, blockers and next steps. Link existing records instead of duplicating logs.

Confirm the actual outcome, including merge where required, before closing
the Issue if authorized. Verify closure. After handoff, discard only owned
temporary materials when safe and permitted, honoring retention requirements.
Before releasing task resources, confirm completion, exclusive ownership,
no active use or pending work and no risk to commits, local changes, untracked
or ignored files or submodule data. Use native cleanup for your own resources
only. Preserve user materials and shared resources. If safety is uncertain,
leave the resource in place and report why.

After handoff, confirm the merge and any required Issue closure. Report
branch and worktree ownership to the delegator, if any. Clean up only the
local branch you created for this task, within project permissions:

- In a checkout you control, return to the default branch and fast-forward
  it if safe. Leave resources created by the delegator for them to release.
- Before any cleanup that can delete the branch, verify its current tip
  is an ancestor of the updated merge target. Keep and report protected,
  shared, active, unmerged or uncertain branches and any deletion refusal.
- Release a dedicated worktree you own through native cleanup. If your
  branch remains, recheck its tip and confirm no session or worktree uses
  it before deleting it locally without force.
- Remove only the task's remote-tracking ref after confirming its remote
  branch is gone. Remote branch deletion follows project policy.
