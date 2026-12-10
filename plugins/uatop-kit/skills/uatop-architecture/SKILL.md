---
name: uatop-architecture
description: The invariants of the Nuvoros UATOP platform - tenant scope (organization, customer, environment, account, region), module boundaries, the job lifecycle and its states, plan-then-apply with checksums, approvals and separation of duties, unknown outcomes and reconciliation, idempotency, audit, data freshness and provenance, and the rules for autonomous (AI agent) actions. Load before designing or changing any UATOP feature, job type, workflow, table, API or cross-service call.
---

# UATOP architecture invariants

UATOP, the Unified Autonomous Technology Operations Platform, observes, plans, changes and
governs customers' technology estates (cloud first, AWS first), with AI agents and people working
in one governed lifecycle. The cloud operations module (repos `cloudops-backend`,
`cloudops-frontend`) is the first one built; the invariants below apply to every module.

These hold everywhere. A design that breaks one needs an ADR and the user's explicit approval,
not a code comment. Where the repo's `CLAUDE.md` or ADRs differ, they win; say so.

## 1. Scope

- Every request and every record carries its scope: **organization** (the MSP or the direct
  customer) → **customer** (tenant of an MSP) → **environment** → **AWS account** → **region**.
- The tenant is taken from the verified token or the job envelope, never from a request body or
  query parameter. Ids from the client are looked up *inside* the caller's scope; another
  tenant's id is a 404, not a 403 (don't confirm it exists).
- PostgreSQL row-level security is the backstop, not the only check: services also scope every
  query. Tests prove isolation as the application role (`uatop-testing`; Java mechanics in
  `java-spring-kit:java-testing` when installed).
- Production is a property of the environment, not a naming convention. Anything that changes a
  production environment needs approval (section 4).

## 2. Modules (start as one modular service)

| Module | Owns |
|---|---|
| identity & access | users, memberships, roles, permission evaluation |
| accounts | AWS account connections, role ARNs, External IDs, connection health |
| discovery & inventory | resources, relationships, provenance, tags, health snapshots |
| cost | cost and usage data, budgets, forecasts, recommendations |
| catalog | Terraform modules, versions, input schemas, policies |
| change | change requests, plans, approvals, applies (Temporal workflows) |
| execution | runner pools, the customer agent protocol, job envelopes, logs |
| audit | append-only audit events |
| notifications | email, Slack/Teams, webhooks |

Modules talk through their public interfaces or events (outbox), never another module's tables.
Split a module into a service only when its load, release cadence or isolation needs differ, and
record the ADR.

## 3. The job lifecycle

States: `pending → validating → awaiting-approval → queued → running → succeeded | failed |
cancelled | unknown`. Plus `expired` for approvals not given in time.

- Each transition records **who or what** moved it (user id, workflow, runner id, timeout) and
  when. History is append-only.
- `unknown` means the platform does not know what happened in the account (runner lost, heartbeat
  timeout, apply interrupted). It is never retried automatically and never shown as success or
  failure. A person records the outcome with evidence, or a reconciliation job (a fresh plan /
  discovery) decides. The state lock stays held until then.
- Only `failed`/`succeeded`/`cancelled`/`expired` are final. A job never moves out of a final
  state; a retry is a **new** job linked to the old one.

## 4. Plan, approve, apply

- Every apply applies a **saved plan**, identified by the SHA-256 of the plan file. The approval
  is bound to that checksum, the target scope and the module version. If any of them differs at
  apply time, the apply is refused and a new plan is needed.
- Approvals expire (default from policy, e.g. 4 h). An expired approval is final.
- **Separation of duties:** the requester can't approve their own change, unless the
  organization's policy for that environment explicitly allows it (then it is labelled
  self-approved in the audit log).
- Policy checks (tags, module signature, network exposure, cost delta) run before approval and
  their results are shown to the approver, including warnings.
- Destroy and replace are listed first in every summary.

## 5. Idempotency and retries

- Every command that can cause an AWS or Terraform action has an idempotency key derived from
  the business identity (`apply:<stack>:<plan-checksum>`), not a random UUID per attempt.
- Temporal owns retries. Nothing below it (runner Job `backoffLimit`, HTTP client, agent) retries
  a mutating step on its own; double retries cause double applies.
- Read-only steps (discovery, cost fetch, plan) may retry freely with backoff.

## 6. Credentials

- No long-lived customer credentials anywhere: cross-account roles with a per-connection External
  ID, short STS sessions scoped to the job (`aws-access`).
- Secrets never enter logs, Temporal payloads, plan summaries, audit events or the UI. Plan files
  and state contain secrets: encrypt at rest, restrict access, short retention.

## 7. Data honesty

- Every number, health value and inventory row carries `observedAt` and its source. The API
  returns them; the UI shows them (`uatop-design-system`).
- Missing data is `null` with a reason, never `0` and never "healthy".
- Provenance of a resource (`terraform | manual | external | unknown`) comes with a confidence and
  the evidence (state file address, CloudFormation stack, tag). Unverified is `unknown`.

## 8. Audit

Append-only events for every state change, approval, credential use (assume-role), policy
decision and admin action: actor, scope, target, action, outcome, correlation id, timestamp. No
secrets, no full plan bodies (store a reference and the checksum).

## 9. Autonomous actions (proposed, ADR-CORE-10; the product owner decides the policy)

- An AI agent is an actor like a person: it has its own identity, acts inside a scope, and every
  action it takes is a job in section 3's lifecycle, through section 4's plan/approve/apply.
  There is no side door from a model to an AWS API, a runner or the database.
- **Autonomy level** (observe → recommend → act with approval → act inside a pre-approved
  runbook) is a policy per organization and environment, recorded and audited like any other
  policy. Until the product owner sets one, every change an agent proposes is "act with approval".
  Production defaults to approval whatever the level.
- An agent never approves, never counts as the second person for separation of duties, and never
  changes its own permissions, autonomy level or policy.
- Audit events for agent actions add the agent identity, the model and prompt version, and the
  inputs it acted on (by reference), so a person can see why it acted.
- `unknown` stops autonomy for that target: no further agent jobs on it until a person or a
  reconciliation job resolves the outcome.
- Model output is never evidence that a change succeeded; post-conditions are verified from the
  account (fresh discovery or plan).
