# DevCanon-next

DevCanon-next aims to help people and agents take work from an idea to a
reviewed change using three lightweight Skills and OpenChamber's native
sessions and delegation. [Install all three Skills for your user](docs/adoption.md#install-for-one-user)
from a Git revision you choose.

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

## Inspect user Skill links

From this checkout with [Node.js and pnpm](CONTRIBUTING.md#verification),
run `pnpm devcanon` for help or `pnpm devcanon status` for a read-only
comparison. It shows each source directory and the corresponding entry in
`~/.config/opencode/skills`. If you set `XDG_CONFIG_HOME`, the CLI checks
`opencode/skills` under that path. The selected base (XDG or home directory)
must be absolute without `..` components.
A matching link points directly to that Skill directory in this checkout.
The [manual installation](docs/adoption.md#install-for-one-user) produces
ordinary directories. Status does not verify their contents, Skill discovery
or loading. It stops at linked parents and reports inspection errors with a
nonzero exit.

To link the working checkout instead of installing fixed copies, preview
`pnpm devcanon install --dry-run` or `pnpm devcanon uninstall --dry-run`.
Omit `--dry-run` to apply the plan with no concurrent writers. Changes in
this checkout become visible through the links. Uninstall removes matching
manual symlinks too. See the [link rules](docs/arch/skill-links.md) for
conflicts, Windows requirements and recovery.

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
