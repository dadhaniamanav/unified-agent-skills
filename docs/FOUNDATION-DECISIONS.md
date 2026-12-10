# Foundation decisions and delivery plan
Status: proposed pilot baseline 0.1.0; no scope approval is implied.

| Deliverable | Location |
|---|---|
| SDLC handbook and quality gates | plugins/nuvoros-core/references/sdlc.md; policy/gates.json |
| Specialty roles and workflow catalogue | references/specialties.md; policy/gates.json |
| Technology standards and decisions | references/technology-standards.md; this register |
| Artefact and traceability standard | references/evidence-contract.md; templates/traceability.csv |
| Agent definition standards | docs/EXTENDING.md; agents/ |
| Skill development standards | docs/EXTENDING.md; skills/ |
| Model policy and governance | references/model-policy.md |
| Marketplace architecture | manifests; README.md |

## Decision register
| ID | Decision | State | Owner |
|---|---|---|---|
| ADR-CORE-01 | Java 25 + Spring Boot 4.2, React + TypeScript (Vite) with the UATOP design system (not Material UI), PostgreSQL; Temporal, Terraform/OpenTofu, Go agent, EKS for the platform | User-confirmed stack (Material UI in 0.2.0 replaced 2026-12-10, per the 2026-11-29 decision for the console) | Product owner |
| ADR-CORE-02 | Claude Code marketplace | Pilot proposal, based on supplied reference | Engineering lead |
| ADR-CORE-03 | Risk-based iterative SDLC with G0-G10 | Proposed | BA/product/engineering leads |
| ADR-CORE-04 | Immutable evidence index plus independent review | Proposed | Security/QA leads |
| ADR-CORE-05 | Java, Spring and Node versions; Maven/Gradle; migration tool | Settled by the repositories: Java 25, Boot 4.2, Maven, Flyway; Node/pnpm versions from cloudops-frontend | Architecture lead |
| ADR-CORE-06 | Jira/Git transitions, integration branch, trusted CI checks | Open; map actual project | DevOps lead |
| ADR-CORE-07 | Human reviewer identity/role bindings and CI trust | Open; required for enforcement | Security/release leads |
| ADR-CORE-08 | AI model providers, data classifications and budgets | Open | AI/security leads |
| ADR-CORE-09 | Product modules and commercial entitlement model | Proposed future scope; preserve MVP | Product owner |
| ADR-CORE-10 | Autonomy policy for AI agents: levels (observe, recommend, act with approval, act inside a pre-approved runbook) per organization and environment; agents act only through the job lifecycle and never approve | Proposed; until decided every agent change is "act with approval" | Product owner, security lead |
| ADR-CORE-11 | Two layers in one marketplace: role plugins `nuvoros-*` (SDLC, gates, reviewers; no hooks) and domain plugins `uatop-kit`, `uatop-design-system` (UATOP rules, enforced guard hooks); domain rules win on UATOP-specific points | Accepted 2026-12-10 | Engineering lead |

## Increment plan
1. Install core in isolated pilot repo; validate manifests, commands and agents in actual Claude Code. Configure sanitized NDP ticket context. Baseline current lead time and rework.
2. BA/Product specialty: discovery, requirements, rule/process artefacts, review and fit-gap. Pilot AWS account onboarding or one approved feature.
3. Design and architecture: UATOP design system, contract-first APIs, data models, decision patterns.
4. Java backend, React frontend, PostgreSQL specialties: version-pinned reference examples, scripts, tests and independent reviewers.
5. QA and security: test generation, actual execution, CI enforcement, evidence authenticity and compliance controls.
6. DevOps/release: real Jira/Git integration, protected CI and production authorization. AI/doc specialties mature with product.

Pilot KPIs: time from request to DoR, clarification count, rework, requirement-to-test coverage, review rejection, actual test pass rate, escaped defects, release success, AI cost/task and human corrections. Baseline before targets.
