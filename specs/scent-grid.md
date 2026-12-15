# Spec: Scent Grid

**Related:** [`docs/architecture/02-constraints.md`](../docs/architecture/02-constraints.md)

## 1. Purpose

Define the environment's scent field model used by ants for indirect communication (stigmergy).

## 2. Core Model

- **Channels:** At least two independent scent channels:
  - `home` (deposited by ants leaving/near the nest)
  - `food` (deposited by ants returning with sugar)
- **Spatial Representation:** A 2D grid covering the simulation world, decoupled from Canvas/DOM rendering.
- **Operations:**
  - `deposit(x, y, channel, amount)`: Adds scent to a cell (clamped to a configured maximum).
  - `sample(x, y, channel)`: Returns the scent intensity at a cell (or `0` out of bounds).
  - `step()` / `evaporate()`: Advances a discretized 2D diffusion–decay model ($\frac{\partial c}{\partial t} = D \nabla^2 c - \lambda c$) using a 5-point stencil on flat typed arrays, with explicit diffusion rate $D$ and decay rate $\lambda$ respecting numerical stability ($D \cdot \Delta t / \Delta x^2 \le 0.25$).

## 3. Requirements & Invariants

- Scent values **MUST** remain bounded (`0 <= value <= maxScent`).
- Out-of-bounds reads **MUST** safely return `0` without throwing.
- Scent update/evaporation **MUST** be independent of frame rate or rendering.

## 4. Environmental Parameters (Tunable)

- `diffusivity` ($D$, px²/step) and `decayRate` ($\lambda$) are **environmental parameters** (distinct from evolvable ant "brain" parameters) that strongly shape trail persistence and spread.

## 5. Acceptance Criteria (Testable)

- [ ] Depositing scent increases cell value and is clamped at `maxScent`.
- [ ] Calling `evaporate()` reduces non-zero scent values and eventually decays them to `0`.
- [ ] Out-of-bounds `sample()` returns `0`.
