# Specialty responsibilities and planned expansion
| Specialty | Inputs | Primary output | Independent review | Future plugin |
|---|---|---|---|---|
| Product | Market/customer need | Brief, outcome, scope | BA/product peer | nuvoros-product |
| BA | Brief, stakeholder decisions | FRS, rules, story IDs, AC, BPMN | QA/BA peer | nuvoros-ba |
| Design | Approved stories and flows | Screen spec, design-system component states | BA/design QA/accessibility | nuvoros-design |
| Architecture | Scope, contracts, existing code | Fit-gap, HLD/LLD, ADR, data/API contract | Architecture/security peers | nuvoros-architecture |
| Backend | Contract, business rules | Spring Boot code/tests | Java peer/security | nuvoros-backend |
| Frontend | screen spec/API contract | React code/tests | Frontend peer/design QA | nuvoros-frontend |
| Database | Data design/queries | PostgreSQL migrations/tests | DBA/security | nuvoros-database |
| QA | Requirements, contracts, build | Case matrix, actual test evidence | QA lead | nuvoros-qa |
| Security | Threat model, diff, scans | Risk findings, remediation | Security lead | nuvoros-security |
| DevOps | Build, gate records | Release and operations evidence | Release manager | nuvoros-devops |
| AI | Feature goal, authorized data | Model/tools/evaluation | AI safety and security peer | nuvoros-ai |
| Documents | Artefact IDs, approved content | Versioned docs and policy records | Owner and reviewer | nuvoros-docs |

These are logical responsibilities, not a mandate to create one subagent per skill. Core contains general coordination skills; specialized code-generation skills are out of scope for this release. Future plugins must pin core policy version, reuse shared IDs and evidence contract, expose explicit prerequisites, keep packaged references self-contained, and pass independent validation. No placeholder plugins are published.
