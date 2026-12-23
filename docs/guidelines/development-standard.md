# Development standard

This standard governs changes to DevCanon-next. For work elsewhere,
follow the [target project's rules](../adoption.md).

## Track work in the issue

Use the issue to describe the problem, scope, observable acceptance criteria,
and current status. Link to the decisions and contracts that govern the work.

Whether a session starts work directly or accepts a delegated task, it must
keep enough context for whoever resumes the work to answer these questions
without having to reread the conversation:

- What is the goal, what constraints apply, and which actions are authorized?
- What has been done, what is blocked, and what comes next?
- Which decisions affect the remaining work, and why were they made?

Prefer built-in runtime features and existing records that the next contributor
can access. If a dedicated feature is missing or its contents are inaccessible,
use other available records, such as the issue or pull request. Keep the
required issue and pull request summaries current. Link to accessible evidence
and summarize only what is missing. Keep private details within their authorized
audience. Do not maintain duplicate records. No separate file is required.
Keep scratch notes, detailed plans, and routine progress in the session.
At completion, [check what is safe to release](#clean-up-at-task-completion).

Link the pull request to the issue. Briefly summarize the change, verification
results, limits, and remaining risks in the pull request or, if there is none,
in the issue. Use original CI and review records where available. Link them
as needed and avoid duplicating results across issues, bodies, and comments.

## Shape the work before implementing it

Shaping resolves uncertainty about intent, scope, and observable outcomes.
For a small, understood fix, one sentence in the issue can capture both the
problem and the expected result. For example: “The export drops the last row
when the file lacks a final newline; preserve that row.”

Implement against the agreed criteria. If a proposed solution changes the
scope, contract, or criteria, revisit the affected decision before proceeding.
Before changing acceptance criteria, get the decision owner's agreement.
Record the previous and revised criteria, the reason, and evidence of that
agreement in the issue.

When a lasting decision changes, update its authoritative source alongside
the implementation. Follow the [documentation standard](documentation-standard.md)
to locate that source and check affected examples and links.

## Show what the evidence supports

Each product repository owns its contracts and verification methods. Link to
the schema that defines and enforces an interface or to the external
specification that governs it. Choose a check that observes the outcome
required by each criterion.

Minimize unnecessary agent runs while waiting for asynchronous verification
results.

Run the checks. For each criterion, keep enough evidence in the session or
handoff to repeat the check, understand the result, and identify what remains
unverified. Follow the [PR guideline](pr-guideline.md#body) for the summary.
If an input was unavailable, identify the conclusion that remains open.
Runtime completion alone does not establish acceptance.

For example, inspecting a serialized command can confirm its format. To show
that the receiving application accepted the command, obtain evidence from
that application.

When a verification rule changes, review the corresponding automated checks
or manual review steps in the same change. Update any that no longer test
what the rule requires.

## Review the actual revision independently

The implementing session must delegate review directly to a fresh, read-only
subagent that took no part in implementation. This applies equally when the
session starts work directly or receives it from another session. A separate
review assignment by a coordinator cannot substitute for this delegation.

The reviewer examines the actual diff at the proposed final commit SHA
against the agreed criteria and supporting evidence. Confirm the reviewer's
explicit PASS for that SHA in the session. Keep the reviewer, revision,
verdict, and disposition of findings in the session and any handoff.
Use existing review metadata where available. Describe any remaining risks
in the PR without including independent review metadata.

If delegation is unavailable or unauthorized, record that independent review
is unmet and why. Never self-approve or infer a PASS. Stop before any step
that requires review until the required PASS is confirmed.

If the SHA changes, delegate review again for the affected changes, have the
reviewer recheck relevant findings, and confirm PASS on the final SHA.
Revisit shaping only if the changes call the agreed intent, scope, contract,
or criteria into question.

## Discard temporary verification materials by default

Treat local verification outputs as temporary. Complete the required checks
and independent review, address findings, and summarize the necessary results
and limits in the issue or pull request. Then discard the temporary verification
logs and detailed independent review materials created for this task by default.
Retain only what the user or project explicitly requires. Make no separate copies.

Unless explicitly required by the user or project, do not duplicate logs,
create backups, manifests, transcripts or reports, or compare every hash
solely to prove that a procedure ran. Perform comparisons needed to verify
the agreed outcome.

This rule excludes original GitHub records, sessions themselves, user
materials, and existing backups. It grants no deletion authority and leaves
all safety requirements in force.

## Clean up at task completion

Clean up temporary resources dedicated to the task within existing permissions
and runtime rules. Prefer the runtime's supported archive and cleanup features
for completed agent sessions and worktrees. Handle these separately from
temporary verification materials.

Where applicable, confirm that related pull requests have merged and issues
have closed. Verify exclusive task ownership and check for active sessions,
shells, pending waits, or other use. Check the worktree and its submodules
for uncommitted changes, untracked files, Git-ignored user data, and commits
at risk. Assess what the action could actually lose and what the runtime's
safeguards and recovery features cover.

If one lookup fails, weigh other verifiable evidence alongside the risk of
loss and what can be recovered. If any required check remains incomplete,
anything needs protection, or material uncertainty about safety remains,
leave the affected resource in place and report why.

After handoff and confirmed merge and issue closure, the creator of a task
branch handles its cleanup. The delegator checks the outcome. In a checkout
the task controls, return to the default branch and fast-forward it when
safe. Before cleanup can delete the branch, verify that the updated merge
target contains its current tip. A merged PR alone cannot account for later
local commits. Release any dedicated worktree under the safeguards above.
If the local branch remains, recheck its tip and confirm no session or
worktree uses it. Delete only that task branch with
`git branch -d`. Preserve protected, shared, active, unmerged or uncertain
branches and report the reason, including any refusal by Git. Never force
deletion. Follow repository policy for remote deletion and remove only the
task's remote-tracking ref after confirming the remote branch is gone.

The delegator is responsible for work and review sessions it created directly.
After accepting the results and summarizing the necessary outcomes and limits,
archive those sessions by default if the safeguards above hold and no
follow-up remains. Exclude user sessions and sessions owned by others.
Skip sessions confirmed archived as a group. If there is no separate worktree
or its cleanup is deferred, assess each session independently.
