# Architecture Documentation (arc42)

This directory follows the [arc42](https://arc42.org/) template to document the architecture of **ants-js**.

## Table of Contents

1. **Introduction and Goals** _(TBD)_
2. [Architecture Constraints](./02-constraints.md)
3. **Context and Scope** _(TBD)_
4. **Solution Strategy** _(TBD)_
5. **Building Block View** _(TBD)_
6. **Runtime View** _(TBD)_
7. **Deployment View** _(TBD)_
8. [Crosscutting Concepts](./08-crosscutting-concepts.md)
9. **Architecture Decisions** _(TBD — consider ADRs in `docs/adr/`)_
10. **Quality Requirements** _(TBD)_
11. **Risks and Technical Debt** _(TBD)_
12. **Glossary** _(TBD)_

## High-Level Target Concept

```mermaid
flowchart LR
    UI["Visualization / UI (Canvas, Controls)"]
    Sim["Simulation Engine (Headless)"]
    Ant["Ant Agents (Local Perception)"]
    World["World State (Scent Grid, Objects)"]

    UI -->|commands / step| Sim
    UI <--|state snapshots| Sim
    Sim --> World
    Sim --> Ant
    Ant -->|local sense & move| World
```
