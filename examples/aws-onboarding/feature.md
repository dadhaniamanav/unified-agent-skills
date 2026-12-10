# Synthetic AWS account onboarding | DRAFT-ONB | rev-draft-1
No production access or approval. Target user: authorized customer administrator. Objective: reduce onboarding effort and distinguish available connector capabilities; actual baseline and target unknown. AWS only. No provisioning, auto-adoption, or full multi-cloud parity.

| Criterion | Draft observable outcome |
|---|---|
| AC-ONB-01 | Given authorized admin and approved role reference, when validated, then identity and supported capabilities are reported with time/source. |
| AC-ONB-02 | Given invalid trust, when validation fails, then sanitized actionable error appears; no secret leaks. |
| AC-ONB-03 | Given discovery-only capability, when reviewed, then mutation stays unavailable and server denies write. |
| AC-ONB-04 | Given another tenant's connector ID, when accessed, then access is denied without disclosing its details. |
| AC-ONB-05 | Given repeat or concurrent registration, then approved uniqueness/idempotency rule prevents duplicate creation; unknown results are reconciled. |
| AC-ONB-06 | Given validation attempt, then audit includes actor, scope, source time, outcome and correlation ID without credentials. |

Open decision: uniqueness scope (tenant/account versus tenant/environment/account); connector schema, API paths, auth claims and error taxonomy require approval. Screen: review scope -> validate -> capability result; pending/error/denied/partial/stale states. Architecture: authorize -> connector adapter -> temporary credentials -> capability checks -> result + audit; separate external I/O from transaction. QA: positive, negative, concurrency, tenant, audit tests; live AWS sandbox separately authorized. AI: read-only explanation of sanitized result and approved documentation with source version, no tool mutation. Docs: draft troubleshooting guide; release: verify exact commit/digest, migrations, QA/UAT, approval and post-deployment smoke. See specialty field guides for detailed procedures.
