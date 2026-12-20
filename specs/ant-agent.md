# Spec: Ant Agent

**Related Constraint:** [`CON-1: Local-Only Agent Perception`](../docs/architecture/02-constraints.md#con-1-local-only-agent-perception)

## 1. Purpose

Define the perception, state, and decision boundaries of an autonomous ant agent in the simulation.

## 2. Perception Invariants (Hard Rules)

An ant's decision/update step **MUST only** receive local sensory information:

- **Allowed inputs:**
  - Local scent samples from immediate neighbor cells or directional probes (e.g., home scent, food/sugar scent).
  - Immediate collision / terrain state at the ant's current or probed position (e.g., obstacle, slowzone, nest, sugar source).
- **Forbidden inputs:**
  - World `(x, y)` coordinates of the ant, nest, sugar, or obstacles.
  - Global `ObjectMap` or full `Scent` grid references.
  - Internal state or positions of other ants.

## 3. Agent State Invariants

- An ant **MUST NOT** store coordinate history, path breadcrumbs, or target coordinates.
- Allowed internal state is limited to:
  - Current orientation / heading.
  - Carrying state (e.g., `hasSugar: boolean`).
  - Evolvable behavioral parameters (the ant's "brain", e.g., probe length, turn angles, scent sensitivity).
  - Lifetime / fitness counters (e.g., sugar delivered, steps alive).

## 4. Behavioral Requirements

- **Foraging (without sugar):** Follow food/sugar scent gradients when detected locally; otherwise explore using local movement rules.
- **Returning (with sugar):** Follow home/nest scent gradients when detected locally; deposit food/sugar scent along the path.
- **Collision handling:** React locally to obstacles (e.g., turn/deflect) and slowzones (reduced step speed) without global pathfinding.

## 5. Emergent Phenomena (Explicitly Not Bugs)

- **Ant Mills ("Loops of Death"):** Because ants follow local scent gradients without global memory or long-range vision, groups of ants can occasionally get caught in self-reinforcing circular trails. This mirrors real-world ant mill behavior and **MUST NOT** be "fixed" by violating `CON-1` (e.g., adding coordinate memory or global loop detection). Evolutionary pressure and scent evaporation are the intended mechanisms that naturally mitigate or cull unproductive loops over time.

## 6. Acceptance Criteria (Testable)

- [ ] The ant's `sense` / `decide` interface takes a `LocalPerception` (or equivalent) value object containing no world coordinates or global map references.
- [ ] Unit tests verify that an ant can be stepped using only mocked local scent/collision inputs without instantiating a world map.
