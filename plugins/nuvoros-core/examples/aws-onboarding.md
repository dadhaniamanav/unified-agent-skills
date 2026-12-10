# Pilot feature: AWS account onboarding (illustrative, not approved)
Existing reference: Nuvoros CloudOps BRD/HLD and US-005/006. Preserve actual Jira IDs and current product-owner decisions; example criterion IDs below are draft only.
Goal: customer admin connects an authorized AWS account using an approved cross-account role; read-only discovery access does not imply provisioning rights.

| Draft criterion | Expected | Suggested test |
|---|---|---|
| AC-ONB-01 | Authorized tenant admin supplies role reference and external ID; temporary role assumption succeeds and capabilities are recorded | Integration with controlled AWS sandbox or contract fixture plus sandbox validation |
| AC-ONB-02 | Invalid trust/permission returns actionable sanitized error | Contract and negative integration test |
| AC-ONB-03 | Read-only role shows discovery available, mutation unavailable | API/UI and server authorization test |
| AC-ONB-04 | Tenant B cannot access Tenant A connector by guessed ID | Cross-tenant negative API/database test |
| AC-ONB-05 | Repeated onboarding request does not silently create duplicate or replay mutations | Concurrency/idempotency test |
| AC-ONB-06 | Audit evidence links actor, scope, validation time and outcome without exposing credentials | Audit test |

Handoff: BA confirms rules and errors; design specifies wizard and empty/denied/loading/error states; architect checks connector/credential service reuse, contract and schema; backend/frontend/database implement approved slice; QA runs mapped tests; release manager verifies build and approvals. Evidence is not supplied here; no gate is approved. Do not connect real AWS or create infrastructure as part of example.
