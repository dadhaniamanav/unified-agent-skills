# Nuvoros product engineering SDLC | proposed pilot baseline

## Principles
- Capture once, enrich and reference. Canonical requirements in Confluence/Jira; contracts, migrations, code and tests in Git; build/deployment evidence in CI. Never silently change approved scope.
- Deliver vertical slices, with BA, UX, architecture and QA collaborating early. Gates constrain promotion, not the order of every conversation.
- Creator self-check, independent review, deterministic checks and accountable human approval. AI cannot approve or impersonate a human.
- The approved Nuvoros MVP remains AWS-first; existing NDP IDs survive. Scope beyond the current baseline is proposed until approved.
- Validate reusable platform capabilities first (identity, tenant scope, policy, workflow, execution, audit, evidence, documents, AI). Do not create duplicates.

## Lifecycle (gate IDs are stable)
| Gate | Specialist | Required work | Exit owner |
|---|---|---|---|
| G0 | Product | Problem/value, target users, metrics, prioritization, scope | Product owner |
| G1 | BA | Current/desired flow, actors, constraints, open decisions | BA lead |
| G2 | BA + QA | Requirement IDs, business rules, Given/When/Then, negatives, NFRs | Product owner after BA review |
| G3 | Process | Decisions, exceptions, integration steps and trace links | BA lead |
| G4 | Design + BA + QA | Screen contract on the UATOP design system, states, accessibility, responsive behavior | Design lead |
| G5 | Architecture + database + security | Fit-gap, contract-first APIs, schema/migrations, threat model, estimates | Architecture lead |
| G6 | Engineering | Backend, frontend, database vertical slice; unit tests; peer PR review; CI | Tech lead |
| G7 | QA | Functional, integration, API/UI, isolation, NFR and regression evidence | QA lead |
| G8 | Business | UAT against approved criteria and business outcomes | Product owner |
| G9 | Release | Exact artifact digest, authorized config, migration and recovery, approvals | Release manager |
| G10 | Operations | Verify deployed digest, smoke tests, monitor, close and feed backlog | Production owner |

G4 and G5 may iterate together. G6 requires both for full features. Testing starts at G2. Use risk profiles in `policy/gates.json`; a smaller workflow is an explicit human decision, not an AI shortcut. For non-UI work, record G4 evidence applicability with a reviewed no-UI rationale. Do not use documentation profile for executable code, config, infrastructure, or security policy changes. Emergency work uses expedited review, never fabricates approval.

## Jira status
The ticket's Jira status tracks the gates (`jira-ticket-lifecycle.md`): **In Progress** when work on it starts, whichever gate that is; **In Review / QA** once its PR/MR is merged (G6 exit, G7 begins); **Done** after QA / PO sign-off (G7, and G8 where UAT applies). Every move carries a Jira comment. Done is a human sign-off, never an AI conclusion.

## Handoff and rework
1. Read issue, source revision and linked decisions. Separate approved facts, proposals and blockers.
2. Identify existing implementation and current branch/commit. No speculative code changes.
3. Select the smallest appropriate profile and record human confirmation.
4. Create the current artefact, link to existing IDs and update traceability. Reviewer returns Approved / Approved with exceptions / Rework required / Blocked.
5. Human owner records decision against immutable version; approved exceptions require owner, rationale, expiry and affected evidence. Critical security, cross-tenant exposure and missing mandatory authorization are non-waivable.
6. Changed baseline invalidates downstream checks. Changed commit invalidates implementation/QA/UAT/release evidence unless explicitly reissued for the exact new commit. Preserve history.
7. Never silently move an issue, push, merge, publish, or deploy. Report actual connector result and reconcile uncertain operations before retry.

## Definition of Ready
Approved business goal, scope/exclusions, actors, testable criteria, NFRs/security, dependencies, fit-gap, UI/API/data contracts as applicable, resolved blockers, risk profile, review owners. For slices with pending design/architecture, discovery work may start but implementation may not be marked ready.

## Definition of Done
All approved criteria traced to passing test evidence; actual implementation and migration reviewed; negative authorization and tenant tests as relevant; no unresolved critical defects; documentation updated; immutable artifact identified; QA and UAT recorded. Engineering done is not the same as deployed. Production closure requires G10.

## Canonical sources and authority
Confluence: business baseline, decisions, architecture narrative. Jira: backlog, work status, acceptance links and human sign-offs. Git: OpenAPI, schema, tests, code, review policy. CI/CD: actual commit, build, scans, artifact digest, deployments. A local JSON record is an index, not authoritative approval. Verify human identity and referenced CI evidence independently before any protected merge or production promotion.
