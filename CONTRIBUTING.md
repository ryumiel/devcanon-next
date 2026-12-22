# Contributing to DevCanon-next

Follow the [local workflow](WORKFLOW.md) when changing this repository.

## Verification

Use Node.js 24 or later, Git and the pnpm version pinned in
[package.json](package.json). From the repository root, install the locked
development dependencies, list the available commands and run the full suite:

```sh
pnpm install --frozen-lockfile
pnpm run
pnpm check
```

[GitHub Actions](.github/workflows/checks.yml) uses the same frozen install
and `pnpm check` on pushes and pull requests with Node.js 24 on Ubuntu.
The suite runs `pnpm typecheck` and then [the JavaScript runner](scripts/check.mjs),
which checks JavaScript syntax under `scripts/` with `node --check`, validates
the working tree's Markdown and runs `node --test`. Use `pnpm test` for
the tests alone. The local hooks each run a narrower check described below.
On pull requests, Actions also checks the event's title and body. See
[how to check a draft locally](docs/guidelines/pr-guideline.md#check-a-draft).

`pnpm typecheck` runs `tsc --noEmit` on the JavaScript runner and TypeScript
sources selected by [tsconfig.json](tsconfig.json). Node runs `.ts` files
directly and ignores compiler settings. Use explicit extensions in relative
imports (including `.ts`), `import type` for types and syntax Node can erase.
Avoid features that require code generation, such as enums and parameter
properties. Exercise new code with Node as well as the type checker.

Run `node --test src/cli.test.ts` for the [CLI](README.md#inspect-user-skill-links).
Keep tests isolated in temporary homes and configuration directories.
The CLI uses Node's `parseArgs` for three commands and two flags. A library
such as Commander could generate help and dispatch subcommands, but adds
a runtime dependency for little reduction in code at this size.

For documentation alone, run `node scripts/check-docs.mjs`.
The [checker](scripts/check-docs.mjs) uses only built-in modules. It scans
all Markdown files on disk, including untracked files, excluding `.git`,
`node_modules`, and symlinks. After staging, run
`node scripts/check-docs.mjs --staged` to check the complete Git index.
This catches links from unchanged pages to deleted files or renamed headings.
The check requires at least one Markdown file. Each document must contain
non-whitespace text, end with a newline, and close its fenced code blocks.

Use single-line inline links and images with simple relative file paths,
forward slashes, and optional `#heading` fragments. Encode spaces as `%20`.
The checker matches file names exactly, rejects paths outside the repository,
and checks plain Markdown `#` headings, including repeated headings. In
space-indented lists it measures indentation from the parent item's text.
Indented lines that continue a paragraph still count as prose. Separate
indented code from a preceding paragraph with a blank line.

The checker skips external URLs, single-line code spans, indented code, and
fenced blocks, including blocks with one `>` quote marker on each line.
Run `node --test scripts/check-docs.test.mjs` for examples. Review more
complex Markdown manually, including nested quotes, reference links, HTML
anchors, complex headings, and destinations with titles or parentheses.

Also check the meaning of the guidance:

- Follow changed relative links and any links to moved content. Check that
  each reaches the intended file and heading.
- When a role or maintenance rule changes, check affected guidance and
  examples against the [project boundaries](docs/adoption.md).
- For navigation changes, try a task from the [repository map](MAP.md) using
  the [documentation standard](docs/guidelines/documentation-standard.md)
  to evaluate whether a reader can find and apply the guidance.

## Local Git hooks

Both hooks require Node.js on `PATH`. Git for Windows provides the shell.
Check `git config --get core.hooksPath`
and inspect the directory reported by `git rev-parse --git-path hooks` first.
If another hook setup is active, reconcile it before switching paths.

Enable the repository's hooks with `git config --local core.hooksPath scripts/hooks`.
To remove this local setting, use `git config --local --unset core.hooksPath`
while it still points to `scripts/hooks`.

The [Git attributes](.gitattributes) keep both hooks and their Node.js
scripts on LF line endings. When first staging the hooks, including on Windows,
use `git add --chmod=+x -- scripts/hooks/pre-commit scripts/hooks/commit-msg`.
Confirm that `git ls-files --stage -- scripts/hooks` shows mode `100755` for
both files. This preserves the executable bit for other checkouts.

Test the active hooks without making a commit:

- [pre-commit](scripts/hooks/pre-commit) checks documentation in the index.
  After staging, run `git hook run pre-commit`.
- [commit-msg](scripts/hooks/commit-msg) checks the [message format](#commit-messages).
  Save a draft in a UTF-8 file and run `git hook run commit-msg -- "path/to/message"`
  with its actual path. Run `node --test scripts/check-commit-message.test.mjs`
  for the [acceptance and rejection cases](scripts/check-commit-message.test.mjs).

## Commit messages

Use `type: subject` or `type(scope): subject`. Describe the change and its
purpose. For example:

```text
docs: introduce development standards
```

```text
fix(hook-2): check staged headings

Read headings from the index so unstaged edits cannot hide broken links.
```

- Choose `feat`, `fix`, `refactor`, `perf`, `style`, `test`, `docs`, `build`,
  `ops`, or `chore`. An optional scope starts with a lowercase ASCII letter
  or digit and can contain those characters and hyphens.
- Use exactly one space after the colon. The subject must contain text and
  must not end in a period.
- Leave a blank line before any body or footer. Limit each line, including
  the header, to 80 UTF-16 code units.

The [message checker](scripts/check-commit-message.mjs) trims trailing
whitespace and treats the first nonblank line as the header, even if it
starts with `#`. After the header it skips lines beginning with `#` and stops
at Git's standard `#` scissors line. An empty message fails. Headers beginning
with `Merge`, `Revert`, `fixup!`, `squash!`, or `amend!` followed by one
space and a non-whitespace character exempt the entire message from these
format checks.

## Pull requests

Use the [local PR guideline](docs/guidelines/pr-guideline.md) for the title,
body, and links to review and CI evidence.
Identify which roles or local practices changed.
Follow the [development standard](docs/guidelines/development-standard.md)
for recording verification and review, including when there is no pull request.
