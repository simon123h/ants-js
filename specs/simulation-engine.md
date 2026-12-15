# Spec: Headless Simulation Engine

**Related:** [`docs/architecture/README.md`](../docs/architecture/README.md)

## 1. Purpose

Decouple the simulation loop, world state, and agent updates from browser rendering (Canvas/DOM) so the simulation can run headlessly in tests, Node, or a Web Worker.

## 2. Responsibilities

- **Simulation Engine (Headless):**
  - Owns world dimensions, objects (nest, sugar, obstacles, slowzones), scent grid, and ant population.
  - Exposes `step()` / `tick()` to advance the simulation by one discrete step.
  - Exposes read-only state snapshots for visualization or metrics collection.
- **Visualization / UI (Adapter):**
  - Subscribes to or polls state snapshots from the engine.
  - Renders to Canvas and handles user controls (pause, speed, reset) without mutating simulation internals directly.

## 3. Requirements & Invariants

- Core simulation modules (`src/sim/` or equivalent) **MUST NOT** import `document`, `window`, `HTMLCanvasElement`, or image/DOM APIs.
- Stepping the simulation `N` times in a test **MUST** work without a browser or DOM environment.

## 4. Acceptance Criteria (Testable)

- [ ] Simulation engine runs `N` steps in Vitest with no DOM/Canvas mocks.
- [ ] State snapshot contains all data needed to render a frame without exposing mutable internal references.
