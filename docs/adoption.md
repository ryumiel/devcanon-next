# Adopt a pinned DevCanon-next revision

Keep the source, commit, and two paths in your project's map. Each contributor
registers a local DevCanon-next checkout once per project clone. Linked
worktrees share that location, but each worktree follows its own map.

## Give readers a starting point

Add a line to your project's `AGENTS.md`:

```markdown
Start with the [repository map](MAP.md) to find the standards for your task.
```

Add this section to your project's `MAP.md`:

```markdown
## Shared standards

This project adopts both standards from `ryumiel/devcanon-next` at commit
`74e42bc63684d2b2f16f7dae12876cc1664302e1`.

- Shaping an issue, verifying a result, or reviewing a revision?
  Read `docs/guidelines/development-standard.md`.
- Finding the governing source or changing guidance?
  Read `docs/guidelines/documentation-standard.md`.

Run `git rev-parse --path-format=absolute --git-common-dir`. In that directory,
the file `devcanon-next` contains the source checkout path.
Set `$source` to that path, `$revision`
to the commit above, and `$path` to the required file. In PowerShell run
`git --no-replace-objects -C "$source" cat-file blob "${revision}:$path"`.
Use the same commit for linked standards. If any input is missing or access
fails, stop and report the problem.
See the [adoption guide](https://github.com/ryumiel/devcanon-next/blob/main/docs/adoption.md) for setup and Git commands.
```

The guide can evolve on `main`. The full SHA in your map selects the rules
that govern your project. Keep local contracts and verification methods in
the project and link to them alongside the relevant tasks.

## Register the source

Use Git and PowerShell 7.4 or later. Run the examples from the consuming
project's worktree. Obtain a separate checkout of
[ryumiel/devcanon-next](https://github.com/ryumiel/devcanon-next) from a trusted
source. Replace the example directory with its absolute path. Use a dedicated
PowerShell session: the examples set errors to stop execution. Run each
block as a unit and continue only after it succeeds.

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$common = git rev-parse --path-format=absolute --git-common-dir
$location = Join-Path $common 'devcanon-next'
$source = (Resolve-Path -LiteralPath 'C:\Working Copies\DevCanon-next').Path
git -C "$source" rev-parse --show-toplevel
```

Confirm the reported root is the intended checkout. Save its path as one
line outside the tracked files:

```powershell
Set-Content -LiteralPath $location -Value $source
```

Repeat registration in every fresh consumer clone and whenever the source
checkout moves. A location change leaves the adopted revision unchanged.

## Read and verify both files

In a new session, take the full SHA and paths from the current project's map.
This example uses the pin above. The first Git command against the source
must return that same full SHA.

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$common = git rev-parse --path-format=absolute --git-common-dir
$source = Get-Content -LiteralPath (Join-Path $common 'devcanon-next')
if (@($source).Count -ne 1 -or !$source -or ![IO.Path]::IsPathFullyQualified($source)) {
    throw 'Expected one absolute checkout path.'
}
$revision = '74e42bc63684d2b2f16f7dae12876cc1664302e1'
$paths = 'docs/guidelines/development-standard.md', 'docs/guidelines/documentation-standard.md'
$resolved = git --no-replace-objects -C "$source" rev-parse --verify "${revision}^{commit}"
if ($resolved -ne $revision) { throw 'Expected the exact pinned commit.' }
$resolved
foreach ($path in $paths) {
    git --no-replace-objects -C "$source" rev-parse --verify "${revision}:$path"
    git --no-replace-objects -C "$source" cat-file blob "${revision}:$path"
}
```

Record the blob ID printed before each file. Repeat from a linked worktree
with the same pin. Both IDs must match even if the source has local edits
or its branch has advanced. The quoted path also works with spaces.

If a check fails, stop and report the source, pin, affected path, and error.
For a missing or stale location, ask the machine owner to register the
checkout again. For an absent commit or file, ask the source maintainer to
confirm the revision and paths and help obtain the required history. For
denied access, ask the relevant repository or machine administrator to
restore access. Retry both reads at the same pin. Never fall back to a
branch tip or a working copy.

## Change or restore the pin

Keep the previous read's `$revision`, `$paths`, and blob IDs. Obtain the
proposed commit in the source checkout and compare both standards:

```powershell
$candidate = Read-Host 'Proposed full commit SHA'
if ($candidate -notmatch '^[0-9a-fA-F]{40}$') { throw 'Expected a full SHA.' }
git --no-replace-objects -C "$source" rev-parse --verify "${candidate}^{commit}"
git --no-replace-objects -C "$source" diff $revision $candidate -- $paths
```

Check how the changes affect local guidance, contracts, and evidence. For
example, if a new rule requires dated checks, identify where reviewers
will find those dates. Resolve any scope change with the decision owner.
Propose the candidate SHA in a dedicated consumer commit. Repeat both reads
using the proposed map and include the old and new IDs and impact in the
PR. Adopt the change through the project's review process.

To roll back a pin-only commit, start from a clean consumer branch containing
the change. Use the **consumer** commit ID:

```powershell
$change = Read-Host 'Full SHA of the consumer pin change'
if ($change -notmatch '^[0-9a-fA-F]{40}$') { throw 'Expected a full SHA.' }
git revert --no-edit $change
```

Review the revert. Confirm the map again names the previous source SHA and
both reads reproduce the original blob IDs. Recheck any dependent local
guidance before merging.

## Example: resume an export fix in OpenChamber

1. **Shape.** Link the product's CSV contract in the issue. Agree that a
   two-row export preserves both rows in order. If someone proposes sorting
   them, return to the decision owner. Record any agreed change, the old and
   new criteria, rationale, and evidence of agreement in the issue.
2. **Implement.** Read the project's pinned standards and fix the dropped
   final row. Update the issue status and link the PR when opened. When the
   next contributor has access, an OpenChamber Lead can use the brief to
   identify the next step (verify the fix) and the decisions log to explain
   why only the exporter may change (consumers rely on the CSV contract).
   An ordinary session without those features can fill any gaps in the issue.
3. **Verify.** In the PR draft, record the input rows `B, A`, how to run the
   export, and the observed rows `B, A`. This checks retention and order.
   Import into another application remains unverified.
4. **Review.** The implementing session delegates directly to a fresh,
   read-only subagent uninvolved in the fix. It checks the diff against the
   criterion and evidence. Record the reviewer, SHA, verdict, findings,
   resolutions, and follow-up checks on changed revisions.

In a new OpenChamber session, start at the project map, read the pinned
standards, and follow the issue to the contract and PR. Compare the latest
commit with the reviewed SHA. If the exporter changed after review, resume
with the affected checks and independent review. Use the issue, PR, and any
accessible task records to identify the agreed scope, evidence, and next step.
