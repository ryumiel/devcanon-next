# Documentation standard

DevCanon-next applies [selected practices](../../MAP.md#afds-v3-scope) from
the Agent-Friendly Documentation Standard (AFDS) v3. Other projects choose
[their own practices](../adoption.md).

A contributor starting without the original conversation
should be able to find the source that governs a change, explain the constraints
behind it, and check whether the guidance still holds.

## Make the source of truth easy to find

Give each concern one authoritative source. Link to it wherever readers need
it and explain only the local consequence. When two sources disagree, identify
which one governs the question before changing either. If ownership is unclear,
resolve it with the decision owner.

- **Intended behavior:** Use a product specification when agreed outcomes
  and constraints need to outlive an issue. Use the implementation and
  observations to establish what actually happens. Investigate discrepancies
  before revising the specification.
- **Contracts:** Identify the [governing contract](development-standard.md#show-what-the-evidence-supports)
  for each interface. State which version applies when several coexist.
  Label examples as illustrations so readers can distinguish them from
  requirements.
- **Architecture and decisions:** Keep local constraints near the component
  they affect. Explain shared boundaries in the architecture documentation.
  For lasting decisions, keep the current choice, rationale, consequences,
  and relevant rejected alternatives together. Leave the chronology in
  version history.
- **Operational facts:** Link to the code, configuration, or check that defines
  a list of options, defaults, or inputs. Document the reason a setting matters
  and any limitations a reader cannot infer from that source.

Move lasting conclusions from working notes into the source they affect.
For issue scope, acceptance criteria, evidence, and review records, follow
the [development standard](development-standard.md#track-work-in-the-issue).

## Guide readers by task

Keep one short agent entry point for orientation and constraints that apply
to every task. Use one repository map to connect each common question to the
best starting point. A landing page can introduce the project and link to the
map. As collections grow, link to their local indexes from the map and maintain
each full listing in one place.

Introduce each navigation link with the task or question it serves. Say what
the reader will find. For example, “Changing a message field? Check the wire
schema for required fields” tells a reader when to consult the schema.
Use relative links within the repository and stable headings for specific
sections.

Keep shared steps visible. Link to details needed only in particular cases.
Group each rule with its reason and exceptions. When order matters, state
the sequence and how to recognize completion. Where judgment matters, give
the goal, constraints, and criteria for choosing an approach.

Add a document when a distinct question needs a durable answer. If a project
intentionally omits a recommended part of its documentation, record the reason
and the condition for revisiting it in the map. Distinguish these choices
from unmet requirements.

## Maintain and verify the guidance

Update the authoritative source, affected examples, and navigation in the
same change. Remove obsolete copies and repair incoming links when moving
or retiring material. Revisit exceptions when their stated conditions change.

Make requirements distinguishable from recommendations. For each requirement,
identify the automated check or manual review that verifies it. Follow the
[verification guidance](development-standard.md#show-what-the-evidence-supports)
when changing what a check must establish.

Check changed links against the intended files and headings. Compare examples
with the governing source. A working link establishes reachability; deciding
whether the destination answers the question requires reading it.

After changing navigation or agent guidance, give an agent with no prior
context a representative task without hints about which document to open.
Check what it read, what it skipped, and whether it applied the right rule.
For a conditional link, also try a similar task where the rule does not apply.
If the agent misses the source, revise the link wording. If it finds the
source but acts incorrectly, check the guidance and examples for ambiguity
or conflict. Repeat the task to verify the correction.
