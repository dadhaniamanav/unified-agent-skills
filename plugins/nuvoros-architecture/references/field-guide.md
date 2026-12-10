# Solution Architecture field guide

## Reuse and boundaries
Start with organization, identity, connector, credential, inventory, policy, workflow, execution, audit and reporting services already proposed in Nuvoros HLD. Define owned records and read/write interfaces. Use an ADR to choose an alternative when no reusable capability fits. Prefer existing modular monolith/service boundaries; do not introduce distributed transactions by default.
## Pilot example
Proposed sequence: API authorizes tenant admin -> connector service records validation request -> credential broker obtains temporary role credentials -> provider adapter checks identity and capabilities -> result/audit persisted -> UI shows status and last checked time. Separate permission to register from permission to execute mutations. On timeout after a mutation, mark unknown and reconcile before retry. Graph edges carry source, time and confidence. API example and data model in examples/.
## Review checklist
Each criterion classified fit/config/extend/new/unknown. Contracts versioned and backward-compatible. Threat model, tenant scope, data lifecycle, recovery, integration test and ownership documented. No automatic adoption of discovered resources into IaC state.

## Specialty template
Use `templates/technical-design.md` relative to the plugin root when the corresponding output is required.
