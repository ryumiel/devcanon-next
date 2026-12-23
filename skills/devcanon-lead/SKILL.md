---
name: devcanon-lead
description: Coordinate owners, dependencies, evidence and merge order across GitHub Issues in OpenChamber.
metadata:
  opencode/autoinvoke: false
---

# Coordinate multiple GitHub Issues

Use only when the user explicitly selects `$devcanon-lead` in OpenChamber's
composer. Use native sessions, delegation, waits and existing records.
Coordinate without loading shaping or delivery procedures.

## Plan the work

Confirm the shared goal, target repositories, Issues, decision owners and
authorized actions. Read only relevant project instructions, authoritative
contracts, decisions and checks. Follow each project's AFDS practices and
respect user and project limits. Ask the owner about missing access, unclear
authority or changes to scope or criteria. Pause affected work until resolved.

For each Issue, agree on an implementer, base, branch, workspace, prerequisites,
evidence needed to proceed and merge order. Check existing work and resource
limits. Run independent work concurrently when capacity allows. Isolate
writers and sequence conflicting edits or exclusive resource use. If overlap
emerges, pause those edits and agree on ownership and integration order.
Keep scratch files separate by owner in confirmed ignored space where available.
Protect private data and user materials.

## Delegate each ready Issue

Give each implementing session its Issue, project sources, constraints,
permissions, workspace and expected result. Include these instructions in
every implementation assignment:

> Before starting work, call the `skill` tool in this session with the exact
> ID `devcanon-issue`. If the call fails or you cannot confirm that it returned
> the Skill instructions, stop and report the blocker. Otherwise, follow those
> instructions without sending a separate acknowledgement.

Silence cannot tell you whether the implementer skipped the call. When you
need to verify loading, check the implementing session's tool result for
that ID. If delegation is unavailable or unauthorized, loading is blocked,
or required evidence is missing, hold that assignment and report the gap.

The implementer follows the same procedure as for direct delivery, including
directly assigning a fresh, read-only independent reviewer of its actual diff.
Never assign review on its behalf. Delegation grants no authority. Check
project policy and permission separately for push and PR creation.

## Accept results and release dependencies

At each handoff, check scope and each criterion against linked evidence,
limits, reviewer, verdict and reviewed SHA. Return gaps to the implementer.
Hold only work that needs a blocked outcome. Verify the prerequisite in the
target project before releasing dependents. After integration, recheck bases,
conflicts and affected evidence with the implementers.

Immediately before each merge, confirm from original records:

- Explicit merge authorization or an applicable prior agreement.
- Independent PASS, Codex Connector Review PASS and CI PASS for the **same
  current final PR head SHA**.
- All blockers resolved and all additional project protections satisfied.

Hold the merge on any gap. Require a guard against a changed head. On any
SHA change, have the implementer rerun affected checks, obtain fresh independent
review and renew all required results for the new SHA. Recheck permissions,
gates and order before proceeding.

## Resume or finish

Keep accessible session, Issue and PR records current within permissions.
Link evidence and capture decisions and reasons, authority, owners, revisions,
dependencies, status, blockers and next actions. Return any unpublished
updates to the owner. On resume, reconcile these records with live sessions,
workspaces, heads and results before reassigning work or lifting a hold.

Confirm actual outcomes, including required merges and closures, and hand
off remaining limits. After completion, use native cleanup only for resources
you own and may release. Check for active use, pending work, retention needs
and risk to commits, local changes, untracked or ignored files and submodules.
Preserve shared and user resources. If unsure, leave them and report why.

After handoff, check the implementer's branch cleanup outcome. For a task
branch you created, confirm the merge and required closure. In a checkout
you control, return to the default branch and fast-forward it if safe.
Before any operation that can delete the branch, verify that its current
tip is an ancestor of the updated merge target. Keep and report protected, shared,
active, unmerged or uncertain branches and any deletion refusal. Remove only
the task's remote-tracking ref once its remote branch is confirmed gone.
Follow project policy for remote deletion.

Once these checks pass, use OpenChamber's `session.archive` for each completed
session you created with `ownWork`. Verify or clean up the worktree separately
only if archiving fails or you notice a problem. If your task branch remains,
recheck its tip and confirm no session or worktree uses it before deleting
it locally without force.
