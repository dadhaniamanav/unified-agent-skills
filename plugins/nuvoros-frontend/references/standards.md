# React and the UATOP design system operating standards

Respect existing React, TypeScript, Vite and package manager versions. Reuse design tokens, shared components, application shell and query/form libraries already approved. Treat API as source of truth; keep tenant-aware cache keys, reset context on switch, distinguish loading/empty/stale/error/denied, and ensure keyboard accessibility. Do not use frontend permission checks as authorization.

# Technology decision baseline
Platform: **Nuvoros UATOP, the Unified Autonomous Technology Operations Platform.** UATOP observes, plans, changes and governs customers' technology estates (cloud first, AWS first). AI agents and people work in one governed lifecycle: every change, whether a person or an agent starts it, is a job with a preview, policy checks, a human approval where policy requires one, an audit trail, and reconciliation when its outcome is unknown. The cloud operations module (repositories `cloudops-backend` and `cloudops-frontend`; design reference `cloudops-web`) is the first module being built. Jira project NDP, Confluence space NUD.

Confirmed by the product owner and visible in the repositories (2026-11-29 to 2026-12-09):

| Area | Decision | Review criterion |
|---|---|---|
| Backend | Java 25, Spring Boot 4.2, Maven; Boot 4 module starters (`spring-boot-starter-webmvc`, `*-test` per module); Jackson 3 (`tools.jackson`); Spring Security, Spring Data JPA, Bean Validation, springdoc | Server-side tenant and action authorization, explicit transactions, error envelope `{code,message,reference,fieldErrors}` |
| Identity | Own identity service (not Keycloak): Spring Session JDBC, HttpOnly session cookie, double-submit CSRF (`XSRF-TOKEN` to `X-XSRF-TOKEN`) | No tokens in browser storage; the principal is re-read on each request |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, react-hook-form + zod, and the **UATOP design system** (`uatop-design-system` plugin: tokens, components, UX patterns). **Not Material UI.** | Tokens only, shared components, scope and freshness visible, separate loading/empty/stale/unknown/denied/error states |
| Database | PostgreSQL with Flyway. Flyway runs as the owner role and the app as a separate least-privilege role; append-only audit table; row-level security planned with the first tenant-owned table | Forward-compatible migrations, constraints, tenant-scoped queries, recovery |
| API | OpenAPI (springdoc), served same-origin under `/api` behind the console's nginx | Explicit auth scope, pagination, validation/errors, compatibility and contract tests |
| Orchestration and execution | Temporal (Java SDK) for jobs and approvals; Terraform/OpenTofu runners; Go customer-side agent; Ansible; EKS/Helm for the platform | Determinism, idempotency keys, approval bound to the plan checksum, unknown outcomes never retried automatically |
| Tests | JUnit, Mockito, Testcontainers 2 (real PostgreSQL), Vitest + React Testing Library + MSW, headless-browser e2e | Real PostgreSQL for migrations and isolation; no in-memory substitute |
| Delivery | Git with the ticket key first in commit messages and ticket-named branches; Docker for everything locally; pinned images | Immutable artifacts, branch protection, signed/attested evidence where supported |
| AI | Provider-neutral gateway; agents act only through governed tools and the job lifecycle | No model access to raw secrets; permissions checked before retrieval and execution; AI never approves |

Where a repository's own `CLAUDE.md`, README or ADRs are more specific or newer, they win; say so. Versions not listed here are read from the repository, never assumed.

## Autonomy rules (proposed, ADR-CORE-10)
- An AI agent proposes or acts only through the same job lifecycle as a person: preview (plan), policy checks, approval where policy requires one, apply, verify, audit. There is no side door.
- How far an agent may go without a person (observe, recommend, act with approval, act inside a pre-approved runbook) is a per-organization, per-environment policy the product owner decides. Until that policy exists, treat every change as "act with approval".
- An agent never approves (its own work or anyone else's) and never widens its own permissions. Its actions are audited with the agent identity and the model and prompt version.
- An unknown outcome stops autonomy for that target until a person or a reconciliation job resolves it.

## Mandatory cross-cutting engineering proposals for pilot review
- Preserve tenant/customer/environment context across server requests, jobs, database records, files and caches. Never rely solely on UI permissions. Test same-tenant allow and cross-tenant deny including indirect IDs, search, exports, background jobs and AI retrieval.
- Use scoped credentials and existing connector capability checks; no secrets in logs or prompts. Separate read and mutate paths; approvals bind exact target and revision.
- Prefer existing modular boundaries; new service, database, dependency, public endpoint or destructive migration needs an ADR. No speculative microservices.
- For changes involving IaC or external mutations: preview, approval, idempotency, timeout, reconciliation on unknown outcomes, postcondition verification.
- Evidence: source identity, revision, time, scope, retention; document version effective at time of action. Never treat model inference as compliance proof.
- Security/compliance and documentation suites share existing audit, workflow and tenant foundations. Do not imply scanner pass equals certification.

Library versions, routing/state choices beyond those above, CI vendor and the cloud deployment model remain open unless the repository or an approved ADR establishes them. Record candidates in the decision register rather than hard-code them in the core plugin.

## UATOP domain layer
Use the `uatop-design-system` plugin for every screen: `uatop-design-system:design-tokens` (tokens.css is generated, never hand-edited), `uatop-design-system:components` (ItemList by default, DataTable only for cross-row comparison), `uatop-design-system:ux-patterns` (scope, freshness, unknown, risk-first plans, approvals, destructive confirms, copy). Its guard blocks raw hex colours. The `uatop-design-system:uatop-ui-developer` agent builds screens; `uatop-design-system:design-system-reviewer` reviews them next to `nuvoros-frontend:frontend-code-reviewer`. The `react-frontend-kit` plugin (Backend-Plugins-Java), if installed, stays the language-level rule set.

## Common workflow
Use core profile and gate policy v0.1.0 (evidence schema v1). Consult the installed nuvoros-core for gate validation; the specialty remains self-contained for drafting. Do not use a local handoff as a substitute for an approved baseline or trusted CI evidence. Preserve Jira/Confluence IDs and revisions.
