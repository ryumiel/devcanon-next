# Changing DevCanon-next

Use the [development standard](docs/guidelines/development-standard.md)
from shaping the issue through independent review. OpenChamber handles execution.

1. Identify who the change affects. For Skill changes, check the
   [role descriptions](README.md#which-skill-fits-the-task) and respect
   [each project's authority](docs/adoption.md). For CLI changes, compare
   command help and the [user guide](docs/adoption.md#install-for-one-user)
   with the [link rules](docs/arch/skill-links.md) and implementation.
   For our own maintenance rules, use the
   [repository map](MAP.md#working-on-devcanon-next).
2. Follow the [documentation standard](docs/guidelines/documentation-standard.md)
   to update the source of the rule. Check the [local AFDS scope](MAP.md#afds-v3-scope)
   before adding a directory. Update the map when a destination changes.
3. Run the [local checks](CONTRIBUTING.md#verification) and use the results
   to show the reviewer how the change meets the issue's criteria.
