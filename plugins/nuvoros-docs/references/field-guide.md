# Documentation and Knowledge field guide

## Document record
Document ID, type, owner, classification, version, status (draft/review/approved/published/superseded/archived), effective period, reviewer, approver, canonical URL, source artifact revisions, retention and legal hold. Keep historical versions immutable; reference the effective policy at time of technical activity. Use approved access and document editor; AI outputs draft by default. Links must be permission-aware and revocable.
## Pilot example
Publish a draft AWS onboarding guide only after actual screens and capabilities are accepted. Link US-005/006, current API contract, approved access policy and release record. Write troubleshooting for invalid trust, read-only capability, unknown validation and escalation. When access policy changes, flag affected guides and controls rather than changing the past evidence. Runbook must not contain STS credentials or customer account details.
## Review checklist
Canonical source/version, owner, source evidence and actual behavior, scope/permissions, review state, redaction, effective date and links. No claim of publication, compliance or deployment absent verified record.

## Specialty template
Use `templates/controlled-document.md` relative to the plugin root when the corresponding output is required.
