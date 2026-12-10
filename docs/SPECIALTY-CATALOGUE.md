# Specialty commands and agents

## Product Management — `nuvoros-product`
Gates: G0. Creator: `product-manager`; reviewer: `product-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-product:product-discovery` | Problem brief with hypotheses, source links, personas, value measure and validation plan |
| `/nuvoros-product:market-analysis` | Dated competitive matrix, positioning gaps and sources |
| `/nuvoros-product:product-vision` | Vision, product boundaries, outcomes and decision log |
| `/nuvoros-product:feature-prioritization` | Ranked backlog with scoring assumptions and sensitivity |
| `/nuvoros-product:roadmap-planning` | Now/next/later roadmap with owners and assumptions |
| `/nuvoros-product:product-metrics` | Metric dictionary and instrumentation requests |
| `/nuvoros-product:release-planning` | Release scope and business go/no-go criteria |
| `/nuvoros-product:customer-pilot` | Pilot charter, interview script, findings template |

## Business Analysis — `nuvoros-ba`
Gates: G1/G2/G3/G8. Creator: `business-analyst`; reviewer: `ba-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-ba:ba-intake` | Discovery brief and draft G1 handoff |
| `/nuvoros-ba:brd-generation` | BRD with stable requirement links and review questions |
| `/nuvoros-ba:frs-generation` | FRS/SRS delta with trace matrix |
| `/nuvoros-ba:user-story-generation` | Draft Jira-ready stories with parent IDs and dependencies |
| `/nuvoros-ba:acceptance-criteria` | Acceptance criteria table and QA handoff |
| `/nuvoros-ba:business-rules` | Rule catalogue, decision table, exception handling |
| `/nuvoros-ba:process-mapping` | BPMN-ready flow or Mermaid plus rule mapping |
| `/nuvoros-ba:requirements-review` | Read-only review report and G2 recommendation |
| `/nuvoros-ba:requirements-traceability` | Trace matrix and affected owners |
| `/nuvoros-ba:uat-planning` | UAT script and acceptance record draft |

## UX and UI Design — `nuvoros-design`
Gates: G4. Creator: `ux-designer`; reviewer: `design-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-design:ux-discovery` | Journey map, questions and UX risks |
| `/nuvoros-design:information-architecture` | Navigation map and role-specific routes |
| `/nuvoros-design:wireframe-design` | Wireframes and interaction flow |
| `/nuvoros-design:screen-specification` | Screen contract and API dependency map |
| `/nuvoros-design:design-system` | Token and component usage specification |
| `/nuvoros-design:form-design` | Form field matrix and state diagram |
| `/nuvoros-design:dashboard-design` | Dashboard contract and widget specs |
| `/nuvoros-design:accessibility-design` | Accessibility checklist and findings |
| `/nuvoros-design:design-qa` | Design review findings and G4 evidence draft |

## Solution Architecture — `nuvoros-architecture`
Gates: G5. Creator: `solution-architect`; reviewer: `architecture-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-architecture:solution-fit-gap` | Per-criterion fit-gap matrix and alternatives |
| `/nuvoros-architecture:architecture-design` | HLD/LLD with diagrams, ADRs and test strategy |
| `/nuvoros-architecture:api-design` | OpenAPI draft and contract-test cases |
| `/nuvoros-architecture:integration-design` | Connector contract, capability matrix, sequence diagram |
| `/nuvoros-architecture:multi-tenant-architecture` | Tenant boundary matrix and negative tests |
| `/nuvoros-architecture:event-driven-design` | Event contract and recovery sequence |
| `/nuvoros-architecture:architecture-decisions` | ADR and approval owner |
| `/nuvoros-architecture:non-functional-design` | NFR matrix and verification approach |
| `/nuvoros-architecture:architecture-review` | G5 review report and blockers |

## Java Spring Boot — `nuvoros-backend`
Gates: G6. Creator: `java-backend-developer`; reviewer: `backend-code-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-backend:implement` | Patch, changed-file list, test evidence and PR handoff |
| `/nuvoros-backend:spring-boot-architecture` | Module plan and refactor proposal |
| `/nuvoros-backend:spring-rest-api` | Controller/service change and API tests |
| `/nuvoros-backend:spring-security` | Security configuration/service tests and threat notes |
| `/nuvoros-backend:spring-data-jpa` | Repository/service implementation and real DB tests |
| `/nuvoros-backend:spring-transactions` | Transaction sequence and tests for retry/conflict/rollback |
| `/nuvoros-backend:spring-validation-errors` | Validation code, error mapping, negative tests |
| `/nuvoros-backend:spring-integrations` | Adapter and contract/sandbox tests |
| `/nuvoros-backend:spring-audit` | Audit integration and verification |
| `/nuvoros-backend:spring-testing` | Tests and exact executed commands/results |
| `/nuvoros-backend:spring-performance` | Profile evidence, targeted fix and regression |
| `/nuvoros-backend:backend-code-review` | Severity-ranked findings and G6 recommendation |

## React and the UATOP design system — `nuvoros-frontend`
Gates: G6. Creator: `react-developer`; reviewer: `frontend-code-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-frontend:implement` | Patch, screen mapping and test results |
| `/nuvoros-frontend:react-architecture` | Component and dependency plan |
| `/nuvoros-frontend:react-components` | Reusable component and tests |
| `/nuvoros-frontend:ui-theming` | Token-based styling changes and screenshots if possible |
| `/nuvoros-frontend:forms` | Form and tests for error, success, duplicate submit |
| `/nuvoros-frontend:lists-and-tables` | List/table/dashboard and interaction tests |
| `/nuvoros-frontend:react-api-integration` | Client/hook implementation and mocked contract tests |
| `/nuvoros-frontend:react-authentication` | Session/route behavior and tests |
| `/nuvoros-frontend:react-accessibility` | Accessibility findings and actual test evidence |
| `/nuvoros-frontend:react-testing` | Tests, screenshots or logs and trace mapping |
| `/nuvoros-frontend:react-performance` | Before/after metrics and regression tests |
| `/nuvoros-frontend:frontend-code-review` | Read-only findings and G6 recommendation |

## PostgreSQL Engineering — `nuvoros-database`
Gates: G5/G6/G9. Creator: `database-engineer`; reviewer: `database-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-database:postgres-schema-design` | ERD, DDL proposal and integrity tests |
| `/nuvoros-database:postgres-migrations` | Versioned migration, migration plan and test results |
| `/nuvoros-database:postgres-query-design` | Query implementation and representative integration test |
| `/nuvoros-database:postgres-indexes` | Index proposal with EXPLAIN evidence and migration notes |
| `/nuvoros-database:postgres-transactions` | Concurrency test and transaction design |
| `/nuvoros-database:postgres-multitenancy` | Tenant matrix and actual-role tests |
| `/nuvoros-database:postgres-jsonb` | Data design and validation strategy |
| `/nuvoros-database:postgres-performance` | Performance report and controlled fix |
| `/nuvoros-database:postgres-backup` | Recovery runbook and restore evidence |
| `/nuvoros-database:database-review` | Database findings and G5/G6/G9 evidence draft |

## Quality Assurance — `nuvoros-qa`
Gates: G2/G7/G8. Creator: `qa-engineer`; reviewer: `qa-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-qa:requirements-qa` | Coverage draft and requirement defects |
| `/nuvoros-qa:test-planning` | Test plan and environment matrix |
| `/nuvoros-qa:test-case-generation` | Test cases and traceability file |
| `/nuvoros-qa:functional-testing` | Execution results and defect drafts |
| `/nuvoros-qa:api-testing` | API test suite and execution evidence |
| `/nuvoros-qa:database-testing` | Database execution and migration report |
| `/nuvoros-qa:playwright-testing` | E2E test changes and actual results |
| `/nuvoros-qa:visual-accessibility-testing` | Visual and accessibility evidence |
| `/nuvoros-qa:performance-testing` | Load test report with raw result references |
| `/nuvoros-qa:regression-testing` | Regression report and risk gaps |
| `/nuvoros-qa:qa-readiness` | QA readiness recommendation and blockers |

## Security and Compliance — `nuvoros-security`
Gates: G5/G6/G9. Creator: `security-engineer`; reviewer: `security-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-security:threat-modelling` | Threat model, residual risks and review owners |
| `/nuvoros-security:secure-coding` | Patch proposal and security tests |
| `/nuvoros-security:authorization-review` | Access matrix and findings |
| `/nuvoros-security:secrets-management` | Secret lifecycle plan and findings |
| `/nuvoros-security:dependency-scanning` | Dependency findings and remediation plan |
| `/nuvoros-security:security-testing` | Security test report and scope |
| `/nuvoros-security:privacy-review` | Privacy risk register and requirements |
| `/nuvoros-security:compliance-validation` | Control assessment and evidence inventory |
| `/nuvoros-security:audit-evidence` | Evidence register with gaps and integrity references |
| `/nuvoros-security:security-review` | Security findings and G5/G6/G9 recommendation |

## DevOps and Release — `nuvoros-devops`
Gates: G6/G9/G10. Creator: `devops-engineer`; reviewer: `release-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-devops:local-development` | Local setup instructions and troubleshooting |
| `/nuvoros-devops:docker-build` | Dockerfile changes and build results |
| `/nuvoros-devops:ci-pipeline` | CI change proposal and checks matrix |
| `/nuvoros-devops:cd-pipeline` | Deployment workflow and environment gate plan |
| `/nuvoros-devops:kubernetes-deployment` | Manifest patch and verification plan |
| `/nuvoros-devops:terraform-infrastructure` | IaC plan summary and recovery notes |
| `/nuvoros-devops:release-readiness` | G9 report and release manifest draft |
| `/nuvoros-devops:database-release` | Migration release checklist |
| `/nuvoros-devops:rollback-planning` | Recovery decision tree and runbook |
| `/nuvoros-devops:observability` | Instrumentation plan and runbook links |
| `/nuvoros-devops:incident-management` | Incident timeline, RCA draft and backlog |
| `/nuvoros-devops:production-validation` | G10 verification report |

## AI Engineering — `nuvoros-ai`
Gates: G5/G6/G7. Creator: `ai-engineer`; reviewer: `ai-safety-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-ai:llm-integration` | Gateway design or patch and contract tests |
| `/nuvoros-ai:prompt-engineering` | Versioned prompt and evaluation fixtures |
| `/nuvoros-ai:rag-implementation` | RAG architecture and retrieval tests |
| `/nuvoros-ai:vector-search` | Search data model and benchmark plan |
| `/nuvoros-ai:tool-calling` | Tool contract and rejection tests |
| `/nuvoros-ai:agent-design` | Agent specification and evaluation cases |
| `/nuvoros-ai:agent-orchestration` | Workflow spec and state transition tests |
| `/nuvoros-ai:ai-security` | AI security findings and controls |
| `/nuvoros-ai:ai-evaluation` | Evaluation report and release criteria |
| `/nuvoros-ai:ai-observability-cost` | Usage metrics and budget policy |

## Documentation and Knowledge — `nuvoros-docs`
Gates: G2/G4/G5/G7/G9/G10. Creator: `documentation-engineer`; reviewer: `documentation-reviewer`.

| Command | Output |
|---|---|
| `/nuvoros-docs:document-standards` | Controlled document draft |
| `/nuvoros-docs:technical-documentation` | Technical document delta |
| `/nuvoros-docs:api-documentation` | Developer-facing API guide |
| `/nuvoros-docs:user-documentation` | User guide and task-based help |
| `/nuvoros-docs:runbook-generation` | Versioned runbook draft |
| `/nuvoros-docs:release-notes` | Internal and customer release note drafts |
| `/nuvoros-docs:policy-document-lifecycle` | Lifecycle requirements and acceptance cases |
| `/nuvoros-docs:document-review` | Read-only documentation review report |
| `/nuvoros-docs:documentation-traceability` | Document trace matrix and update plan |

## UATOP domain layer: `uatop-kit` and `uatop-design-system`
Not part of the specialty catalogue: these carry the UATOP rules and enforced guard hooks, and their skills load automatically (the role skills above are commands a person runs). Domain rules win on anything UATOP-specific (ADR-CORE-11).

| Plugin | Skills | Agents |
|---|---|---|
| `uatop-kit` | `uatop-feature-workflow` (start here: steps mapped to G0–G10), `uatop-architecture` (invariants and autonomy rules), `temporal-workflows`, `terraform-runner`, `terraform-modules`, `aws-access`, `aws-discovery-inventory`, `cost-and-finops`, `go-agent`, `kubernetes-platform`, `ansible-automation`, `uatop-security-review`, `uatop-testing`, `uatop-definition-of-done` | `uatop-architect`, `temporal-workflow-engineer`, `terraform-engineer`, `aws-integration-engineer`, `go-agent-engineer`, `platform-engineer`, `iac-reviewer`, `uatop-security-auditor` |
| `uatop-design-system` | `design-tokens`, `components`, `ux-patterns`, `design-review` | `uatop-ui-developer`, `design-system-reviewer` |
