# DevCanon-next

DevCanon-next aims to help people and agents take work from an idea to a
reviewed change using three lightweight Skills and OpenChamber's native
sessions and delegation.

## Why

When work moves between people and agents, a new contributor should be able to
find the agreed behavior, see what changed, and tell which claims the evidence
supports without reconstructing a session.

## Which Skill fits the task?

For an installed Skill, type `$` in the OpenChamber composer
and select the Skill from the suggestions. OpenChamber attaches
the registered Skill ID to the prompt. Sending the name as text alone
does not prove the Skill loaded. Load only the guidance needed for the task.

- [`$devcanon-shape`](skills/devcanon-shape/SKILL.md): Resolve open decisions and draft a GitHub Issue.
  Publish it when authorized. Shaping ends before implementation.
- [`$devcanon-issue`](skills/devcanon-issue/SKILL.md): Deliver one agreed Issue
  with verification and independent review. A delegated implementer must
  explicitly load the Skill in its own session.
- [`$devcanon-lead`](skills/devcanon-lead/SKILL.md): Coordinate owners,
  dependencies and results across Issues. Delegate each delivery to the
  single-Issue role.

Working in another repository? Start with [what your project controls](docs/adoption.md).
Changing DevCanon-next? Use the [repository map](MAP.md#working-on-devcanon-next)
to find our maintenance rules.

## Use the Skills from a Git checkout

[Set up all three Skills for your user](docs/adoption.md#install-for-one-user)
with Git, Node.js 24+ and the pinned pnpm. The checkout supplies both the CLI
and the live Skill directories. From its root, run `pnpm devcanon` for help
or `pnpm devcanon status` to inspect links. Changes to the working tree are
visible through the links immediately.

[Update, pin or roll back](docs/adoption.md#change-revisions) in place.
[Remove the links](docs/adoption.md#remove-the-links) before moving or deleting
the checkout.

## Non-goals

DevCanon-next provides no scheduler, session manager, or workflow engine.
It prescribes no session layout or model and defines no product-specific tests.

## What would make the pilot successful?

Using a pilot issue, its pull request, and the linked product sources,
a contributor who did not participate can:

- Find the authoritative contract and explain the agreed scope, including any
  changes made during implementation.
- Explain what the checks showed and identify remaining risks and limits.

The implementer can trace each criterion to evidence and confirm who reviewed
the final revision, the verdict, and how findings were handled using the
session or handoff.
