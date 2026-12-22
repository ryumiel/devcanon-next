# Repository map

- [Which Skill fits my task?](README.md#which-skill-fits-the-task)
- [How do I set up the CLI, install the Skills and verify loading?](docs/adoption.md#install-for-one-user)
- [How do I switch from manual copies?](docs/adoption.md#switch-from-manual-copies)
- [How do I update, pin or roll back the linked Skills?](docs/adoption.md#change-revisions)
- [How do I uninstall before moving the checkout?](docs/adoption.md#remove-the-links)
- [What if a preview reports conflicts or a change stops midway?](docs/adoption.md#resolve-conflicts-and-retry)
- [How do I shape a GitHub Issue and assess readiness?](skills/devcanon-shape/SKILL.md)
- [How do I deliver one Issue directly or by delegation?](skills/devcanon-issue/SKILL.md)
- [How do I coordinate work across dependent Issues?](skills/devcanon-lead/SKILL.md)
- [What does my project control, including existing revision pins?](docs/adoption.md)
- [How will we judge the pilot?](README.md#what-would-make-the-pilot-successful)
- [Where should an agent start?](AGENTS.md)

## Working on DevCanon-next

- [How do we change DevCanon-next itself?](WORKFLOW.md)
- [What belongs in an issue, a pull request, or a session?](docs/guidelines/development-standard.md#track-work-in-the-issue)
- [When should we revisit scope or change acceptance criteria?](docs/guidelines/development-standard.md#shape-the-work-before-implementing-it)
- [What does a check establish, and what remains unverified?](docs/guidelines/development-standard.md#show-what-the-evidence-supports)
- [Who independently reviews a changed revision?](docs/guidelines/development-standard.md#review-the-actual-revision-independently)
- [Where does authoritative guidance belong, and how can readers find it?](docs/guidelines/documentation-standard.md)
- [How do I run the same checks as CI?](CONTRIBUTING.md#verification)
- [How do I title a pull request, write its body, and link evidence?](docs/guidelines/pr-guideline.md)
- [What should we check and include in commits and pull requests?](CONTRIBUTING.md)
- [What format should a commit message use?](CONTRIBUTING.md#commit-messages)
- [How do I enable, test, or remove the local Git hooks?](CONTRIBUTING.md#local-git-hooks)
- [Which AFDS v3 practices apply here?](#afds-v3-scope)

## AFDS v3 scope

DevCanon-next uses selected practices from the Agent-Friendly Documentation
Standard (AFDS) v3 for navigation, source ownership, and verification. This
repository does not meet the full AFDS v3 baseline.

- [Skill link rules](docs/arch/skill-links.md) explain which paths the
  [CLI](src/cli.ts) can change and how its commands recognize a direct link.
- `contracts/` is absent because this repository owns no machine-readable
  contracts. Revisit it if DevCanon-next defines a schema or interface for
  other components to consume.
