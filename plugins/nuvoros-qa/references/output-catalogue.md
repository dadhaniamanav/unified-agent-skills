# Deliverables and acceptance checks

- `requirements-qa`: Coverage draft and requirement defects. Check: No expected result inferred from current behavior where spec is missing.
- `test-planning`: Test plan and environment matrix. Check: Do not skip mandatory tests solely due to time pressure.
- `test-case-generation`: Test cases and traceability file. Check: Avoid duplicating cases across levels; explicitly list uncovered criteria.
- `functional-testing`: Execution results and defect drafts. Check: Never test against a production tenant without explicit approved procedure.
- `api-testing`: API test suite and execution evidence. Check: Mocked provider response is not live integration proof.
- `database-testing`: Database execution and migration report. Check: H2 or mocked repository alone cannot validate PostgreSQL semantics.
- `playwright-testing`: E2E test changes and actual results. Check: No fixed sleeps as synchronization; no real credentials in fixtures.
- `visual-accessibility-testing`: Visual and accessibility evidence. Check: No automated accessibility pass as certification; manual checks recorded separately.
- `performance-testing`: Load test report with raw result references. Check: No uncontrolled load on shared or production environment.
- `regression-testing`: Regression report and risk gaps. Check: Do not retry until green without recording failures.
- `qa-readiness`: QA readiness recommendation and blockers. Check: Do not approve or mark unresolved critical failures as waived.
