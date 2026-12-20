# Spec: Evolution & Colony Optimization

**Related:** [`specs/ant-agent.md`](./ant-agent.md)

## 1. Purpose

Define how ant behavioral parameters ("brain") evolve over time so productive ants survive and unproductive ants are replaced, allowing the colony to converge on effective foraging strategies.

## 2. Evolvable Genome ("Brain")

Each ant carries a set of heritable behavioral parameters, such as:

- `probeLength` / sensor distance
- `wanderJitter` / exploration noise (controls the balance between exploring new paths and strictly following existing scent trails)
- Turn / exploration angles
- Scent sensitivity / following weight

## 3. Fitness & Selection

- **Fitness Signal:** Productivity is measured by foraging success (e.g., sugar collected/delivered to the nest, efficiency over lifetime).
- **Selection Pressure (Steady-State):**
  - Unproductive ants (e.g., those that exceed a `maxHunger` / `maxAge` threshold without finding or delivering sugar) are retired **individually** rather than in batch wipes.
  - Productive ants survive longer and act as parents when unproductive ants are respawned at the nest with mutated parameters.
- **Variation:** Offspring inherit parameters from successful ants with small random mutations so the colony can explore new strategies.

## 4. Requirements & Invariants

- Mutation **MUST** keep parameters within valid, bounded ranges (e.g., positive `probeLength`).
- Evolution logic **MUST** be pure/headless (no DOM or `console.log` side effects required for operation).
- With a fixed random seed, evolutionary updates **SHOULD** be reproducible.

## 5. Acceptance Criteria (Testable)

- [ ] Unit tests verify that higher-fitness ants are favored during selection/reproduction.
- [ ] Mutated parameters stay within configured min/max bounds.
- [ ] Running evolution for multiple generations shifts colony parameter averages toward productive traits in a controlled test scenario.
