# Deliverables and acceptance checks

- `solution-fit-gap`: Per-criterion fit-gap matrix and alternatives. Check: Unknown behavior requires test or inspection, not an implementation claim.
- `architecture-design`: HLD/LLD with diagrams, ADRs and test strategy. Check: No new service/library without approved decision; identify backwards compatibility.
- `api-design`: OpenAPI draft and contract-test cases. Check: Tenant identity from trusted context; no secrets in examples; verify breaking changes.
- `integration-design`: Connector contract, capability matrix, sequence diagram. Check: Unknown mutation outcome reconciled before retry; mock and sandbox coverage needed.
- `multi-tenant-architecture`: Tenant boundary matrix and negative tests. Check: Deny by default and validate indirect identifiers; no UI-only isolation.
- `event-driven-design`: Event contract and recovery sequence. Check: No exactly-once assumption; avoid unsafe replay of external mutations.
- `architecture-decisions`: ADR and approval owner. Check: Do not mark accepted without verified human record.
- `non-functional-design`: NFR matrix and verification approach. Check: No unapproved numeric SLA; assumptions and measurement scope explicit.
- `architecture-review`: G5 review report and blockers. Check: Missing threat model or high-risk decision stays blocked.
