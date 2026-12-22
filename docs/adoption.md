# What your project controls

Start with your project's own instructions. Follow its authoritative sources
for contracts, decisions, checks and permissions. If a required source is
inaccessible or its authority is unclear, pause the affected work and ask
the project owner. Invoking a [Skill](../README.md#which-skill-fits-the-task)
grants no additional permissions.

For example, to fix a missing CSV row, find the project's export contract
and run its checks for row count and order. DevCanon-next's documentation
checks cannot establish that the export works.

Each project chooses its own AFDS practices. User setup requires no project
installation, registration, revision pin or documentation changes. If a
project already pins DevCanon-next, follow its policy and the
[historical registration and rollback guide](https://github.com/ryumiel/devcanon-next/blob/37f495037a0ee02bb56127135e9b874ee62fe9c3/docs/adoption.md).

## Install for one user

The Git checkout distributes both the CLI and the Skills. Keep a dedicated
checkout in a stable private location outside your projects and Skill discovery
directories. Use Git, Node.js 24+ and pnpm 11.22.0 as specified by
[package.json](../package.json) for this revision.

```sh
git clone https://github.com/ryumiel/devcanon-next.git
cd devcanon-next
git rev-parse HEAD
```

Record the full SHA. Before running code, review the chosen revision's scripts
and Skill instructions. For a specific SHA, see [changing revisions](#change-revisions).
Run commands from the checkout root, stopping on errors:

```sh
pnpm install --frozen-lockfile
pnpm devcanon
```

The first command installs checkout dependencies. The second prints CLI help.
Append `--help` to any subcommand for details. Contributors can continue with
[repository checks](../CONTRIBUTING.md#verification) here.

### Inspect and preview

Run `pnpm devcanon status` as the user running OpenCode. Check the printed
paths for `devcanon-shape`, `devcanon-issue` and `devcanon-lead`. Each link
should point from `~/.config/opencode/skills/<id>` to `skills/<id>` in this
checkout. A nonempty `XDG_CONFIG_HOME` replaces `~/.config`. The selected
XDG or home directory must be absolute without `..` components. Use the same
user and configuration path for every operation, including removal.

Confirm OpenCode uses that location. Check for duplicate IDs across
[active Skill sources](https://opencode.ai/docs/skills#precedence) in each
project, including flat `<id>.md` files and nested definitions. Another
source can override a link. Resolve duplicates with the owner first.

Stop concurrent writers to the checkout and destinations throughout preview
and application. On Windows, check [permissions and tools](#resolve-conflicts-and-retry)
first. Run `pnpm devcanon install --dry-run`. Expect `install` for vacant
paths and `unchanged` for matching links. Check any proposed parent directories.
For existing copies, [migrate them first](#switch-from-manual-copies).
For other conflicts, [resolve the cause](#resolve-conflicts-and-retry).

### Apply and verify

Only after a clean preview with the expected paths, run:

```sh
pnpm devcanon install
pnpm devcanon status
```

Expect three `directory` sources and three `matching link` destinations.
Status is read-only. Inspection errors cause a nonzero exit, but a successful
exit alone can also mean missing or conflicting entries. Status checks paths;
it does not validate `SKILL.md` contents or prove discovery or loading.

In a fresh session for each intended project, check that all three IDs are
available. To verify loading, [select a Skill explicitly](../README.md#which-skill-fits-the-task)
and confirm the runtime reports a successful load for that ID with the
expected instructions. Repeat separately for each Skill you need to verify.
Suggestions alone establish only discovery.

## Resolve conflicts and retry

Both changes require all three source directories with readable regular
`SKILL.md` files. Only absent destinations and
[direct matching links](arch/skill-links.md) pass. Files, ordinary directories,
other or dangling links, junctions, linked or non-directory parents and
inspection errors block the entire initial plan. Preserve unexpected entries
and resolve ownership or path problems before proceeding.

On Windows use drive-qualified local paths. The CLI needs access to
`fsutil reparsepoint query` to distinguish a possible match from a junction.
An uncertain result blocks changes. Check directory permissions and symlink
privileges on `EPERM`. There is no copy fallback. A dry run writes nothing
and cannot prove write access.

If a write fails, earlier changes and newly created parents can remain.
Check the reported paths and rerun `pnpm devcanon status` after any interruption.
Fix the cause, preview the same command again with `--dry-run`, then retry
only if the remaining changes are expected. Completed steps show `unchanged`.

## Switch from manual copies

Ordinary directories block both commands. Use the
[original copy verification procedure](https://github.com/ryumiel/devcanon-next/blob/cb802f26170b78c17c67657937c4c4f84747b4d7/docs/adoption.md#update-restore-or-remove)
with your recorded SHA and paths. If the guide or records are unavailable,
leave the copies in place until the owner can verify their origin and contents.
Verify all three before moving any. Stop on
edits, extra or missing entries, links or uncertain ownership.

With other writers stopped, move only verified copies to an empty private
backup outside discovery, retaining their SHA. [Inspect and preview](#inspect-and-preview)
again, then install and verify. To revert, first [remove any installed links](#remove-the-links).
If moving copies was interrupted, account for each original before continuing.
Restore verified originals only to vacant destinations and recheck the full set.

## Change revisions

Links follow working files immediately, including local edits and branch
switches. A detached commit pins Git's revision while the tree stays clean.
Pause Skill use and other writers. Check `git status --short` for a clean tree
and save `git rev-parse HEAD` for rollback.

For an update, run `git fetch origin` and choose a trusted full SHA from
`git log origin/main`. To pin or roll back, choose the desired or saved SHA.
Replace `FULL_SHA` below. Inspect the candidate before switching:

```sh
git show FULL_SHA:package.json
git ls-tree -r FULL_SHA -- skills src
git show FULL_SHA:docs/adoption.md
```

Confirm the revision supports the CLI, all three IDs and the same link layout.
Review changes to scripts and Skills. If compatibility is uncertain, stop.
[Remove links](#remove-the-links) from the current compatible checkout before
switching to an incompatible revision and follow that revision's instructions.

For a compatible revision, run `git switch --detach FULL_SHA` and confirm
`git rev-parse HEAD` matches. For first-time setup, return to
[installation](#install-for-one-user) at the dependency step using the selected
revision's prerequisites. For existing links, recheck Node and pinned pnpm
requirements, rerun `pnpm install --frozen-lockfile`, then check CLI help, status and
[runtime loading](#apply-and-verify) before resuming. Existing matching links
need no reinstall. For rollback repeat with the saved SHA.

## Remove the links

Uninstall **before moving or deleting the checkout**. Missing sources can
leave dangling links that block removal. Stop other writers and inspect
`pnpm devcanon uninstall --dry-run` first. Expect `uninstall` for matches
and `unchanged` for absent entries. **Matching links created by hand are
removed too.** There is no ownership record. Stop if any match must stay.

After a clean, approved preview, run:

```sh
pnpm devcanon uninstall
pnpm devcanon status
```

Confirm all three destinations are `absent`. Parent directories and checkout
files remain. If removal stops midway, [inspect and retry](#resolve-conflicts-and-retry)
before moving anything.
