# Which Skill links can the CLI change?

[Status and both mutation commands](../../src/cli.ts) share the
[Skill IDs, paths and link inspection](../../src/skills.ts). Each destination
belongs to one ID. Only a directory symlink pointing directly to that ID in
the executable's checkout matches. Relative targets start at the link's
parent. The path and resolved directory must agree, with no intervening links.
There is no ownership manifest: uninstall also removes manual matches.
Ordinary directories, including [fixed copies](../adoption.md#install-for-one-user),
always block changes.

On Windows, use drive-qualified local paths. Node reports junctions as links,
so the CLI reads the reparse tag with `fsutil reparsepoint query`.
Junctions and uncertain results block changes. Windows EPERM can indicate
missing symlink privileges. No files are copied as a fallback.

[Install and uninstall](../../src/links.ts) check all three source directories,
readable regular `SKILL.md` files and destinations before writing. A dry run
uses the same checks but cannot establish write permissions. Install creates
missing parent directories and links only in vacant slots. Uninstall leaves
parents intact. Keep other writers stopped: the final check and filesystem
operation are separate. After an interruption, inspect `status`, resolve any
conflicts and repeat the preview before retrying. Successful changes remain
in place so a retry can skip them.

Run the [isolated CLI tests](../../src/cli.test.ts) as described in
[verification](../../CONTRIBUTING.md#verification).
