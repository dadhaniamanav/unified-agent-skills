# Business Analysis field guide

## Artefact contract
Keep business objective, feature, story, rule and acceptance IDs stable. BRD explains why and scope; FRS/SRS explains observable behavior and measurable constraints. Link instead of copy. Decision tables include condition columns, precedence, default and authority. Any change to an approved criterion gets a new revision and downstream impact review.
## Pilot example
US-005/006 reference: AC-ONB-01 valid scoped role verifies identity; AC-ONB-02 invalid trust returns sanitized guidance; AC-ONB-03 read-only discovery cannot provision; AC-ONB-04 cross-tenant connector ID denied; AC-ONB-05 duplicate/retry cannot create duplicate registration; AC-ONB-06 audit captures scope and result without secrets. Confirm whether duplicate means same account per tenant or per environment; do not invent the uniqueness rule.
## Review checklist
Actor/permission, precondition, trigger, outcome and recovery identified for each branch. QA can derive assertions. NFR measurement and owner clear. Source links and scope approval are distinct from proposed text.

## Specialty template
Use `templates/requirements-pack.md` relative to the plugin root when the corresponding output is required.
