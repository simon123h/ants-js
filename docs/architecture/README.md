# Architecture Documentation (arc42)

This directory follows the [arc42](https://arc42.org/) template to document the architecture of **ants-js**.

## Table of Contents

1. **Introduction and Goals** *(TBD)*
2. [Architecture Constraints](./02-constraints.md)
3. **Context and Scope** *(TBD)*
4. **Solution Strategy** *(TBD)*
5. **Building Block View** *(TBD)*
6. **Runtime View** *(TBD)*
7. **Deployment View** *(TBD)*
8. [Crosscutting Concepts](./08-crosscutting-concepts.md)
9. **Architecture Decisions** *(TBD — consider ADRs in `docs/adr/`)*
10. **Quality Requirements** *(TBD)*
11. **Risks and Technical Debt** *(TBD)*
12. **Glossary** *(TBD)*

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
