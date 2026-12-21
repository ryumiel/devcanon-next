# Development standard

## Track work in the issue

Use the issue to describe the problem, scope, observable acceptance criteria,
and current status. Link to the decisions and contracts that govern the work.
Keep working notes, plans, and execution progress in the session.

Link the pull request to the issue. Use the pull request to record the change,
evidence for each criterion, and the full review history, including findings,
their resolution, and follow-up reviews. If there is no pull request, keep
these records in the issue. Durable links can stand in for the records.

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

For each criterion, record how to repeat the check, what was observed, and
what remains unverified. If an input was unavailable, identify the conclusion
that remains open. Runtime completion alone does not establish acceptance.

For example, inspecting a serialized command can confirm its format. To show
that the receiving application accepted the command, obtain evidence from
that application.

When a verification rule changes, review the corresponding automated checks
or manual review steps in the same change. Update any that no longer test
what the rule requires.

## Review the actual revision independently

A reviewer who did not implement the change examines the actual revision
against the agreed criteria and supporting evidence. Identify the reviewer
and revision, using existing review metadata where available. Record how
each finding was addressed or why it remains open.

For a new revision within the agreed scope, independently review the affected
changes and recheck relevant findings. Revisit shaping only if the changes
call the agreed intent, scope, contract, or criteria into question.
