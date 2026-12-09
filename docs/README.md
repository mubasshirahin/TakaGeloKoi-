# TakaGeloKoi: design documentation

Software engineering documentation for **TakaGeloKoi**, a MERN personal finance tracker for people in Bangladesh. Every diagram is written in [Mermaid](https://mermaid.js.org/), so GitHub renders it inline. Each one was written from the source in [`server/src`](../server/src) and [`client/src`](../client/src), not from a template.

## Contents

| # | Document | What's inside |
| --- | --- | --- |
| 1 | [Requirements (SRS)](01-requirements.md) | Problem, scope, actors, 24 functional and 8 non-functional requirements, 12 business rules |
| 2 | [Use cases](02-use-cases.md) | Use case diagram, actor matrix, detailed use case specifications, user stories |
| 3 | [Database design](03-database-design.md) | ERD, cardinalities, data dictionary, normalization, indexes and constraints |
| 4 | [UML diagrams](04-uml-diagrams.md) | Class diagrams, 5 sequence diagrams, 2 activity diagrams, 3 state machines |
| 5 | [Data flow diagrams](05-data-flow-diagrams.md) | DFD Level 0 (context), Level 1 and Level 2 |
| 6 | [Architecture](06-architecture.md) | Layered architecture, component and deployment diagrams, CI/CD, security, RBAC |
| 7 | [API reference](07-api-reference.md) | All 28 REST endpoints with auth, parameters and errors |
| 8 | [Testing and project plan](08-testing-and-project-plan.md) | Test cases, traceability matrix, Gantt chart, future work |

## Diagram index

| Diagram | Type | Location |
| --- | --- | --- |
| Use case diagram | UML use case (flowchart) | [02 › Use case diagram](02-use-cases.md#use-case-diagram) |
| Entity relationship diagram | `erDiagram` | [03 › ERD](03-database-design.md#entity-relationship-diagram) |
| Domain class diagram | `classDiagram` | [04 › Class diagrams](04-uml-diagrams.md#1-class-diagrams) |
| API layer class diagram | `classDiagram` | [04 › Class diagrams](04-uml-diagrams.md#12-api-layer) |
| Register, login, transfer, export, password reset | `sequenceDiagram` ×5 | [04 › Sequence diagrams](04-uml-diagrams.md#2-sequence-diagrams) |
| Add transaction, set budget | Activity (flowchart) ×2 | [04 › Activity diagrams](04-uml-diagrams.md#3-activity-diagrams) |
| Session, reset token, recurring item | `stateDiagram-v2` ×3 | [04 › State machines](04-uml-diagrams.md#4-state-machines) |
| Context diagram | DFD Level 0 | [05 › Level 0](05-data-flow-diagrams.md#level-0-context-diagram) |
| Main processes | DFD Level 1 | [05 › Level 1](05-data-flow-diagrams.md#level-1) |
| Transaction and export detail | DFD Level 2 | [05 › Level 2](05-data-flow-diagrams.md#level-2) |
| Layered architecture | flowchart | [06 › Layers](06-architecture.md#1-layered-architecture) |
| Component diagram | flowchart | [06 › Components](06-architecture.md#2-component-diagram) |
| Deployment diagram | flowchart | [06 › Deployment](06-architecture.md#3-deployment-diagram) |
| CI/CD pipeline | flowchart | [06 › CI/CD](06-architecture.md#4-cicd-pipeline) |
| Project schedule | `gantt` | [08 › Gantt chart](08-testing-and-project-plan.md#3-project-schedule) |

[← Back to the main README](../README.md)
