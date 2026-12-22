# What your project controls

Start with your project's own instructions. Follow its authoritative sources
for contracts, decisions, checks and permissions. If a required source is
inaccessible or its authority is unclear, pause the affected work and ask
the project owner. Invoking a [Skill](../README.md#which-skill-fits-the-task)
grants no additional permissions.

For example, to fix a missing CSV row, find the project's export contract
and run its checks for row count and order. DevCanon-next's documentation
checks cannot establish that the export works.

Each project chooses its own AFDS practices. The user-level setup below
requires no installation in the project, clone registration, revision pin,
documentation changes or full AFDS compliance.

## Already using a pinned revision?

Keep following your project's chosen revision and update policy. The
[historical guide](https://github.com/ryumiel/devcanon-next/blob/37f495037a0ee02bb56127135e9b874ee62fe9c3/docs/adoption.md)
describes per-clone registration, verification and rollback for that workflow.

## Install for one user

Use the default [OpenCode V2 global Skills directory](https://opencode.ai/docs/skills#discovery)
`~/.config/opencode/skills` for the user running OpenCode. Confirm the active
path first if your configuration location differs. Work outside your projects
and Skill sources, with no concurrent writers. Stop on any error.

1. Choose a full commit SHA from the [official repository](https://github.com/ryumiel/devcanon-next).
   In a new private directory, prepare a copy from Git. For example, in
   PowerShell 7.4+ (which preserves redirected bytes), replace `FULL_SHA`:

   ```powershell
   git clone --bare https://github.com/ryumiel/devcanon-next.git source.git
   $rev = 'FULL_SHA'
   git -C source.git rev-parse --verify "${rev}^{commit}"
   git -C source.git ls-tree -r $rev -- skills
   ```

   Require the printed SHA to match exactly and the listing to contain just
   `skills/<id>/SKILL.md` as a regular file (`100644`) for each ID:
   `devcanon-shape`, `devcanon-issue`, `devcanon-lead`. Keep the source
   and record the SHA and destination paths outside the discovery roots.

2. In that same directory, prepare all three copies. Run one line at a time
   for each ID. Redirect output only into a newly created empty directory:

   ```powershell
   $id = 'devcanon-shape'
   New-Item -ItemType Directory -Path $id
   git -C source.git cat-file blob "${rev}:skills/$id/SKILL.md" > "$id/SKILL.md"
   git hash-object --no-filters -- "$id/SKILL.md"
   ```

   Match each hash to its blob ID in the listing. Inspect the instructions
   before installing.

3. **Check all three before copying any.** Stop if any destination exists,
   even an empty directory or dangling link. Check for duplicate IDs across
   [active sources](https://opencode.ai/docs/skills#precedence) in each project,
   including flat `<id>.md` files and nested definitions. Another source can
   override a copy. Resolve conflicts with the owner first.

   For every operation here, inspect paths including parents and hidden
   entries. Stop on links, junctions, shared hard links or uncertain ownership.
   Create missing global directories only after checking. Copy each staged
   directory directly under the global Skills directory without merging,
   linking or overwriting. Leave all other entries alone.

4. From each project, check each absolute `<global directory>/<id>/SKILL.md`
   with `git hash-object --no-filters -- "<absolute file path>"`. Compare
   with the listing for the recorded SHA. This verifies the installed bytes.
   Registration and [explicit loading in OpenChamber](../README.md#which-skill-fits-the-task)
   need separate runtime checks.

## Update, restore or remove

Copies stay fixed until you change them. Before any change, check all three
paths against your record and repeat the file checks against the **current**
SHA. Each owned directory must contain only its original `SKILL.md`. Stop on
missing files, local edits, extra entries or conflicts with other sources.
Preserve the contents and resolve discrepancies with the owner.

- **Update:** Prepare and inspect a new SHA in fresh staging space (steps 1–2).
  Move the three verified old directories to an empty private backup outside
  discovery, labeled with their SHA. Repeat steps 3–4. Record the new SHA
  as current only after verification.
- **Restore:** Check the backup against its original listing. Move the verified
  current set aside, then reinstall the backup using steps 3–4 and record
  its SHA. After an interrupted change, account for each directory first:
  move aside only confirmed new copies, leave intact originals in place and
  restore only missing originals to vacant paths. Recheck the whole set.
- **Remove:** Delete only the three verified installed files, then remove
  their directories only if empty. Confirm the three paths are absent and
  unrelated entries remain unchanged. Keep shared parent directories.
