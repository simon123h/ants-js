# 2. Architecture Constraints

## Domain Constraints

### CON-1: Local-Only Agent Perception

Ants are autonomous, locally-acting agents. They **must not** have:

- Long-range vision (beyond their immediate local sensor/probe neighborhood).
- Any memory of coordinates (no `(x, y)` history, no home vector/odometry).
- Access to a global coordinate map, global object list, or other ants' internal state.

All navigation and foraging behavior must emerge from **local scent gradients**, **immediate collisions/terrain**, and **minimal internal state** (e.g., carrying sugar, heading/orientation).

> **Verification:** See [`specs/ant-agent.md`](../../specs/ant-agent.md) for the testable perception and state invariants derived from this constraint.

## Technical Constraints

- **Language:** TypeScript (strict typing preferred).
- **Simulation / Visualization Separation:** Core simulation logic should be decoupled from DOM/Canvas rendering so it can run headlessly (e.g., in Vitest, Node, or a Web Worker).
