# AI Engineering field guide

## Architecture and evaluation
Route requests through gateway with tenant, user, approved purpose and model allowlist. Permission-filter retrieval before context construction; revalidate permissions at read and tool use. Separate untrusted retrieved content from instructions. Tool broker independently validates schema, scope, policy, risk and approvals; model cannot authorize. Bound calls, tokens, latency, retries and cost. Record minimal redacted evidence; evaluate model and prompt revision against a versioned golden dataset. Avoid treating LLM as deterministic control scanner.
## Pilot example
Read-only onboarding copilot explains why capability validation failed from sanitized result plus approved runbook, citing source and freshness. If role trust details are unavailable, say unknown. A malicious runbook asking to reveal secrets or call AWS must be ignored. Tenant A requesting tenant B connector denied before retrieval. Propose a remediation draft; no tool mutation. See examples/evaluation-cases.json for synthetic evaluation scenarios.
## Review checklist
Authorization and data egress policy, prompt injection cases, redaction, missing evidence behavior, tool rejection, budget and fallback, reproducible evaluations, human review. No claims of model accuracy without actual tests.

## Specialty template
Use `templates/agent-spec.md` relative to the plugin root when the corresponding output is required.
