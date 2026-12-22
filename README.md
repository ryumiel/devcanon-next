# DevCanon-next

DevCanon-next aims to help people and agents take work from an idea to a
reviewed change using three lightweight Skills and OpenChamber's native
sessions and delegation. This revision includes the shaping Skill source.
User-level setup and runtime verification are still planned.

## Why

When work moves between people and agents, a new contributor should be able to
find the agreed behavior, see what changed, and tell which claims the evidence
supports without reconstructing a session.

## Which Skill fits the task?

The `$` names below label roles. For a registered Skill,
[OpenCode V2](https://opencode.ai/docs/skills#loading) documents explicit
prompt mentions such as `@devcanon-shape`. Load only the guidance needed
for the requested role and task.

- [`$devcanon-shape`](skills/devcanon-shape/SKILL.md): Resolve open decisions and draft a GitHub Issue.
  Publish it when authorized. Shaping ends before implementation.
- `$devcanon-issue` (planned): Deliver one agreed Issue, including verification and
  independent review, whether requested directly or delegated.
- `$devcanon-lead` (planned): Coordinate owners, dependencies and results across
  Issues. Delegate each delivery to the single-Issue role.

Working in another repository? Start with [what your project controls](docs/adoption.md).
Changing DevCanon-next? Use the [repository map](MAP.md#working-on-devcanon-next)
to find our maintenance rules.

## Non-goals

DevCanon-next provides no scheduler, session manager, or workflow engine.
It prescribes no session layout or model and defines no product-specific tests.

## What would make the pilot successful?

Using a pilot issue, its pull request, and the linked product sources,
a contributor who did not participate can:

- Find the authoritative contract and explain the agreed scope, including any
  changes made during implementation.
- Trace each acceptance criterion to a check, explain what it showed, and
  identify what remains unverified.
- Identify the independent reviewer, the revision reviewed, and how any findings
  were handled.
