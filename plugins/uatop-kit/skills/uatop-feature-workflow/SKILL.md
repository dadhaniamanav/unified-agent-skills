---
name: uatop-feature-workflow
description: The end-to-end process for any Nuvoros UATOP change, mapped to the nuvoros-core SDLC gates G0-G10 - understand, design, implement, test, review, secure, verify and close - and which role plugin commands and agents (nuvoros-*) and which uatop-kit / uatop-design-system skills and agents each step uses. Load first when starting a UATOP ticket, story or feature, or when unsure which skill or agent applies to a change.
---

# UATOP feature workflow

UATOP changes real customer estates. The process exists so that no change ships without
someone having checked **scope, provenance, the plan, the approval and the failure path**.
Follow it for every ticket. A step that can't be done (no access, no tool) is reported as
NOT_RUN, never skipped silently.

## Jira status: part of every step

Load `uatop-kit:jira-ticket-lifecycle` when a ticket starts and before any Jira transition. In short:
starting work moves the ticket (and a parent story still in New) to **In Progress** first; the
merged PR/MR moves it to **In Review / QA** with the completion comment; QA / PO sign-off moves it
to **Done**. Every move has a Jira comment, and the target status must exist in the issue's
workflow (NDP has no In Review / QA status today: the skill says what to do).

## Two layers

- **Role plugins (`nuvoros-*`)** carry the SDLC: gates G0–G10, handoffs with source revisions,
  and an independent reviewer per specialty. Their skills are **commands the person runs**
  (`/nuvoros-ba:frs-generation NDP-123`); they are not loaded automatically. Their agents
  (`nuvoros-backend:java-backend-developer`, `nuvoros-qa:qa-engineer`, ...) can be delegated to.
  Suggest the next command; don't pretend to have run it.
- **Domain plugins (`uatop-kit`, `uatop-design-system`)** carry the UATOP rules and the guards.
  Their skills load automatically and win on anything UATOP-specific.

`uatop-kit:uatop-architecture` holds the invariants every step must respect, including the
autonomy rules. Read it before designing anything.

## Which domain skill covers what

| Area | Load |
|---|---|
| Java / Spring Boot services, REST, JPA, Flyway, RLS | role: `nuvoros-backend`, `nuvoros-database`; language rules `java-spring-kit` if installed |
| React + Vite + TS screens | `uatop-design-system` (tokens, components, ux-patterns); role: `nuvoros-frontend`; language rules `react-frontend-kit` if installed |
| Job orchestration, approvals, retries, timers | `uatop-kit:temporal-workflows` |
| Running plan/apply, state, locks, plan parsing | `uatop-kit:terraform-runner` |
| Module catalogue (HCL authoring, input schemas) | `uatop-kit:terraform-modules` |
| AWS credentials, roles, SDK usage | `uatop-kit:aws-access` |
| Discovery, inventory, provenance, tags, health | `uatop-kit:aws-discovery-inventory` |
| Cost, budgets, forecasts, recommendations | `uatop-kit:cost-and-finops` |
| Customer-side agent (Go) | `uatop-kit:go-agent` |
| EKS, Helm, runner pods, CI/CD | `uatop-kit:kubernetes-platform` |
| Configuration management | `uatop-kit:ansible-automation` |
| Threats specific to UATOP | `uatop-kit:uatop-security-review` |
| Test strategy across all of the above | `uatop-kit:uatop-testing` |
| Closing the ticket | `uatop-kit:uatop-definition-of-done` |

## Steps

| Step | Gate | Role commands (the person runs) | Domain skills / agents |
|---|---|---|---|
| 0. Route | — | `/nuvoros-core:sdlc NDP-123` picks the profile and the earliest open gate; `/nuvoros-core:jira-task-start NDP-123` | `jira-ticket-lifecycle`: ticket (and parent story if New) → In Progress, with a comment |
| 1. Understand | G0–G2 | `/nuvoros-product:product-discovery`, `/nuvoros-ba:ba-intake`, `frs-generation`, `acceptance-criteria`; `/nuvoros-qa:requirements-qa` | `uatop-architecture` for the scope, job states and approval vocabulary |
| 2. Design | G3–G5 | `/nuvoros-ba:process-mapping`; `/nuvoros-design:screen-specification`, `design-system`, `design-qa`; `/nuvoros-architecture:solution-fit-gap`, `api-design`; `/nuvoros-database:postgres-schema-design`; `/nuvoros-security:threat-modelling` | `uatop-architect` agent; `uatop-design-system:ux-patterns` |
| 3. Implement | G6 | `/nuvoros-backend:implement`, `/nuvoros-frontend:implement`, `/nuvoros-database:postgres-migrations` | specialist agents below |
| 4. Test | G6–G7 | `/nuvoros-qa:test-planning`, `api-testing`, `playwright-testing` | `uatop-testing` |
| 5. Review | G6 | `/nuvoros-backend:backend-code-review`, `/nuvoros-frontend:frontend-code-review`, `/nuvoros-database:database-review` | `iac-reviewer`, `design-system-reviewer` |
| 6. Security | G5–G6 | `/nuvoros-security:security-review` | `uatop-security-auditor` (mandatory, see below) |
| 7. Verify | G7–G8 | `/nuvoros-qa:qa-readiness`; `/nuvoros-ba:uat-planning` | sandbox account, never a customer account |
| 8. Release | G9–G10 | `/nuvoros-devops:release-readiness`, `production-validation`; `/nuvoros-docs:release-notes` | `kubernetes-platform`, `terraform-runner` |
| 9. Close | — | `/nuvoros-core:quality-gate NDP-123 <gate>`, `/nuvoros-core:jira-task-finish` (after the merge), `/nuvoros-core:jira-task-done` (after sign-off) | `uatop-definition-of-done`; `jira-ticket-lifecycle`: merged → In Review / QA, signed off → Done |

Small changes don't need every gate: the profile `nuvoros-core:sdlc` recommends decides which
apply, and only a recorded human decision can reduce it.

**Implement** with the specialist agent for the area: `uatop-kit:temporal-workflow-engineer`,
`terraform-engineer`, `aws-integration-engineer`, `go-agent-engineer`, `platform-engineer`;
`nuvoros-backend:java-backend-developer` for the service, `uatop-design-system:uatop-ui-developer`
(or `nuvoros-frontend:react-developer`) for the screen, `nuvoros-database:database-engineer` for
migrations. Small steps, tests green as you go, WHY-comments at non-obvious decisions.

**Security** with `uatop-security-auditor` is mandatory when the change touches credentials, IAM,
the runner, the agent protocol, approvals, autonomy policy, tenant scoping, module sources or logs.

**Autonomous features** (an AI agent that proposes or acts) also go through `nuvoros-ai`
(`/nuvoros-ai:agent-design`, `tool-calling`, `ai-evaluation`, `ai-security`) and must meet
`uatop-architecture` section 9.

## Never, in any step

- Run `terraform`/`tofu` `apply`, `destroy`, `import` or `state` writes, or mutating AWS CLI
  calls, against a real account from this session. The guards block the Terraform ones; ask the
  user to run them (`! <command>`) when they really must happen.
- Widen an IAM policy, a network rule or a tenant filter to make something work. Find the
  narrow permission and say which one was added and why.
- Turn an unknown outcome into success or failure in code. Unknown stays unknown until a person
  or a reconciliation job decides (see `uatop-architecture`).
- Treat an agent's review, a passing offline check or a gate JSON you wrote as the human approval
  a gate needs. Merge, publication and production deployment need a person. Jira transitions
  follow `jira-ticket-lifecycle`: done as the step the person's request calls for, and Done only
  after their QA / PO sign-off.
