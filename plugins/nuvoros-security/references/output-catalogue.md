# Deliverables and acceptance checks

- `threat-modelling`: Threat model, residual risks and review owners. Check: No threat model approval by agent; escalate unresolved critical threats.
- `secure-coding`: Patch proposal and security tests. Check: No unapproved weakening of security to unblock tests.
- `authorization-review`: Access matrix and findings. Check: UI visibility does not prove auth; privileged exceptions need explicit audit.
- `secrets-management`: Secret lifecycle plan and findings. Check: Do not request or copy actual secret values into AI prompts.
- `dependency-scanning`: Dependency findings and remediation plan. Check: Do not claim vulnerability absent without current scan evidence.
- `security-testing`: Security test report and scope. Check: No exploitation against real systems or bypass of permission; no live credentials.
- `privacy-review`: Privacy risk register and requirements. Check: Do not declare legal compliance; verify applicable rules with authorized expert.
- `compliance-validation`: Control assessment and evidence inventory. Check: Missing/stale evidence is unknown; not-applicable requires human decision; no certification claim.
- `audit-evidence`: Evidence register with gaps and integrity references. Check: Do not fabricate approval or alter prior evidence; verify external provenance.
- `security-review`: Security findings and G5/G6/G9 recommendation. Check: No agent approves security exceptions or release.
