# Security and Compliance field guide

## Control and finding model
Control ID/version, scope, owner, rule, test type (automated/manual/hybrid), evidence source/time, status (pass/fail/unknown/not-applicable), exception owner/expiry, remediation and revalidation. Use authoritative licensed control text and applicable framework version; do not reproduce proprietary control libraries. Threat model covers untrusted users, compromised connector, malicious document, stale authorization, secrets and cross-tenant leakage. Verify technical control separately from organizational effectiveness.
## Pilot example
AWS onboarding threat: tenant A guesses tenant B connector ID; require server-side scope checks, test direct access and audit denial. Secret leakage threat: provider SDK exception includes credential details; sanitize errors/logs and inspect actual outputs. Credential scope threat: read-only role presented as write-capable; independently verify capability and block write. Evidence missing or stale -> unknown, not pass. A SOC 2 or ISO 27001 assessment requires broader human/auditor work beyond technical checks.
## Review checklist
Least privilege, scope, source time, actual scan and tests, review of data exposure, residual risk and authorized exceptions; no critical waiver or self-approval.

## Specialty template
Use `templates/control-assessment.md` relative to the plugin root when the corresponding output is required.
