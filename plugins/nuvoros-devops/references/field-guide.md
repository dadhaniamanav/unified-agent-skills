# DevOps and Release field guide

## Promotion and release contract
Record commit, artifact digest, image/SBOM, configuration revision, migration version, target environment, CI run, QA/UAT, security approval and release owner. Build once; promote same digest. Server-side branch checks and environment authorization must verify trusted identities and evidence. Local JSON is only an index. Use safe deployment strategies appropriate to existing platform; monitor actual error/latency and transaction success. Data migration rollback may differ from code rollback; require tested forward repair and restore.
## Pilot example
AWS onboarding release: verify real test evidence including tenant denial, sanitized errors and approved sandbox integration; build backend/frontend and identify immutable digests; review migration compatibility; approve exact target; run non-destructive smoke checks in authorized environment; confirm actual deployed digest and incident signals. No live account connection in package test.
## Review checklist
Exact revision and digest, protected CI, authorized deployment, migration/recovery rehearsal, no secret leakage, runbook and observable postconditions. Uncertain outcome reconciled; do not blindly re-run.

## Specialty template
Use `templates/release-manifest.md` relative to the plugin root when the corresponding output is required.
