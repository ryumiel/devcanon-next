---
name: devcanon-shape
description: Turn an agreed outcome into a GitHub Issue or draft and assess whether another implementer can start.
metadata:
  opencode/autoinvoke: false
---

# Shape a GitHub Issue

Use only when the user explicitly invokes this Skill.
Do not load delivery or Lead procedures or start implementation.

## Agree on the outcome

1. Identify the target project from the request and workspace. Follow its
   permissions and read only the relevant instructions, authoritative
   contracts, decisions, Issue conventions and checks. If authority is
   unclear or a required source is inaccessible, pause the affected work
   and ask the owner for clarification or access.
2. Check what goes wrong, who is affected and what they should observe
   instead. Use decisions already settled by the user or project. Ask the
   decision owner only about gaps that affect scope or acceptance. Explain
   the trade-off and confirm any proposed change to the agreed outcome.
3. Split work when outcomes can be accepted independently. Agree on the
   boundaries and identify what each part needs from the others.

Prefer native OpenChamber tools and session context. When useful, keep
temporary files in the target project's `.ephemeral` after confirming
permission, safe containment and Git ignore coverage. In a shared tree,
separate files by owner. Keep secrets and private materials out of scratch
files and shared output. After any needed handoff, remove only your own
temporary files when safe and authorized.

## Write and assess each draft

Use a descriptive title and the shortest body that lets someone start and
verify the work. A clear fix can take one sentence. Cover what applies:

- Problem, goal, scope and explicit exclusions.
- Observable acceptance criteria and how to check each against the project.
- Constraints, dependencies and ordering, key decisions and why they matter.
  Link accessible sources. Leave implementation choices open unless required.

Read the draft as someone with only the Issue and those sources. Report:

- **Ready** — an independent implementer can start and knows how to verify
  the result without guessing intent.
- **Needs shaping** — name the unresolved decision and ask the precise
  question that would settle it.
- **Blocked** — identify the missing prerequisite, access or environment,
  the step it prevents and what would unblock it. If only verification is
  blocked, say whether implementation can start.

Update the affected drafts and reassess after answers or dependency changes.

## Return the result

Return drafts unless the user authorized publication in the target repository
and project permissions allow it. Before creating each approved Issue, check
open and closed Issues for the same outcome. Link an existing match; if the
search fails or overlap is uncertain, keep the draft and explain why.
Publish only the approved scope and status. Return confirmed URLs or any
unpublished drafts with remaining questions. If creation is uncertain,
check GitHub before retrying. Stop here. Readiness grants no execution authority.
