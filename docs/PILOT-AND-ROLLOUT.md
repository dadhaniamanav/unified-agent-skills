# Controlled rollout and feature workflow
## Setup
1. Install core and role-specific plugins in a disposable checkout. Use the provided project-context template, populated from approved ADRs and current repository conventions. Configure approved Jira and Confluence access separately; use sanitized exports if unavailable. Check tool permissions and ensure reviewer agents cannot write or execute commands.
2. Run offline validators, then validate manifests with `claude plugin validate .` and `claude plugin validate ./plugins/<plugin>` where supported by the installed client. Verify each scoped skill and agent in a fresh session. Do not auto-install hooks or grant broad permissions.
3. Choose an authorized representative NDP feature. Preserve existing requirement IDs. Confirm profile and baseline with the Product Owner. Record expected output paths and roles. Compare work to the prior manual baseline.
## Workflow
| Stage | Primary command(s) | Handoff / review |
|---|---|---|
| G0 | product:product-discovery, feature-prioritization | Product brief -> independent product reviewer -> PO |
| G1/G2 | ba:ba-intake, frs-generation, acceptance-criteria; qa:requirements-qa | Approved requirements, criterion IDs, unresolved questions |
| G3/G4 | ba:process-mapping; design:screen-specification, design-qa | Flow and screen spec with BA cross-check |
| G5 | architecture:solution-fit-gap, api-design; database:postgres-schema-design; security:threat-modelling | Approved contracts, ADR, schema and threat model |
| G6 | backend:implement, frontend:implement, database:postgres-migrations; security:security-review | Exact commit, independent PR review, CI and evidence |
| G7/G8 | qa:qa-readiness; ba:uat-planning | Real test evidence and separate human business sign-off |
| G9/G10 | devops:release-readiness, production-validation; docs:release-notes | Trusted deployment/recovery approvals, smoke, actual release closure |
| Cross-cutting | ai:agent-design, ai-evaluation; docs:documentation-traceability; core:change-impact | AI safety, controlled documentation and stale revision checks |
All commands are scoped as `/nuvoros-<plugin>:<skill> <ticket or source>`. For each step pass the exact baseline, relevant artifact paths and expected output, not a free-form summary alone. If a stage is blocked, return findings to creator and record rework. No automated stage transitions in this release.
## Pilot acceptance
- All applicable commands load, use correct scope and preserve IDs.
- Each specialty produces a reviewable output with source refs; reviewers provide independently grounded findings.
- Missing, stale, failed or untrusted evidence is blocked or marked unknown, never fabricated.
- Test tenant isolation, injection, unauthorized writes, model cost and actual tool permissions.
- Measure elapsed task time, handoff clarification, rework, coverage, human review effort and AI cost per task; compare to baseline. Release only after organization owner approves actual pilot results.
## Trusted CI integration
The Python checks are offline structure validators, not protected branch authorization. Add them as additional CI checks after reviewing actual CI provider. Build/test commands must be discovered from the product repository. Trust CI evidence retrieved by authenticated server-side identity and bind human approval to exact baseline/commit/artifact/target. Never let a developer-supplied JSON claim approve its own release. Maintain manual approvals and environment protection; no live pipeline configuration is shipped.
