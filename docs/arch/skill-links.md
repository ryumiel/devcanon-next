# Which Skill links can the CLI change?

[Status and both mutation commands](../../src/cli.ts) share the
[Skill IDs, paths and link inspection](../../src/skills.ts). Each destination
belongs to one ID. Only a directory symlink pointing directly to that ID in
the executable's checkout matches. Relative targets start at the link's
parent. The path and resolved directory must agree, with no intervening links.
There is no ownership manifest: uninstall also removes manual matches.
Ordinary directories, including [manual copies](../adoption.md#switch-from-manual-copies),
always block changes.

Node reports Windows junctions as links, so the CLI checks the reparse tag
of an otherwise matching link. Only a symlink tag qualifies. See
[Windows requirements and recovery](../adoption.md#resolve-conflicts-and-retry).

[Install and uninstall](../../src/links.ts) check all three source directories,
readable regular `SKILL.md` files and destinations before writing. A dry run
uses the same checks but cannot establish write permissions. Install creates
missing parent directories and links only in vacant slots. Uninstall leaves
parents intact. Each pending change gets a second check just before the
filesystem operation. These steps are separate, so concurrent writers can
invalidate the check. The three changes do not form a transaction.

Run the [isolated CLI tests](../../src/cli.test.ts) as described in
[verification](../../CONTRIBUTING.md#verification).
