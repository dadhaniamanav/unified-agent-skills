---
name: cloudops-security-review
description: The CloudOps-specific threat model and security review checklist - tenant escape, confused deputy and External ID, credential exposure (logs, state, plans, payloads), plan tampering and approval bypass, runner escape and metadata access, malicious modules/providers and supply chain, agent protocol replay, IAM over-permission, SSRF and injection into terraform/ansible arguments, and audit gaps. Load when reviewing or designing anything that touches credentials, IAM, runners, the agent, approvals, modules, tenant scoping or logs; use alongside java-spring-kit:security-review and react-frontend-kit:frontend-security.
---

# CloudOps security review

General web and Spring security is covered by `java-spring-kit:security-review` and
`react-frontend-kit:frontend-security`. This is what is specific to a product that holds the keys
to customer clouds. Rate each finding Critical / High / Medium / Low with a concrete attack
scenario ("a user of tenant A can ... by ...") and a fix.

## Threats and what to check

1. **Tenant escape.** Tenant from the token/envelope only; every query scoped; RLS enabled and
   forced; ids from the client resolved inside scope; caches, S3 prefixes, Temporal workflow ids
   and search indexes include the tenant. Test: tenant A's id in tenant B's request.
2. **Confused deputy.** Assume-role always sends the stored External ID; External IDs are
   platform-generated, unique, never returned after onboarding; a connection can't be re-pointed
   to another role ARN without re-verification.
3. **Credential exposure.** STS sessions only in memory/tmpfs; nothing in logs, Temporal payloads,
   exceptions, audit events, metrics labels or the UI. Plan files and state treated as secrets
   (they contain sensitive values): encrypted, access-limited, short retention. Log masking tested.
4. **Plan tampering / approval bypass.** Apply checks the approved checksum, scope and module
   version; the approval is bound server-side, not by a value the client sends; approver ≠
   requester enforced in the service *and* the workflow; expired approvals are final; there is no
   API that applies without an approval for environments that require one.
5. **Runner escape.** Runner pods: no platform role, IMDS blocked, restricted pod security,
   sandboxed runtime, egress-limited, no Kubernetes API token. Terraform `local-exec`/`external`
   data sources in customer-supplied code run with only the job's session; consider forbidding
   them in catalogue modules.
6. **Supply chain.** Modules pinned and signed; providers from a mirror verified against the lock
   file; no `git::` sources to arbitrary hosts (SSRF and code execution); dependency and image
   scans; agent releases signed and verified.
7. **Agent protocol.** Envelopes signed, expiring, nonce-checked, scope-checked; registration
   tokens one-time and short-lived; mTLS with rotation; fixed job types only.
8. **Injection.** User input never concatenated into shell commands, Terraform CLI args, `-var`
   strings, Ansible extra-vars or HCL. Pass inputs as a generated `*.auto.tfvars.json` file and
   validate against the module schema; run commands with an argument array, never a shell string.
9. **IAM over-permission.** Customer roles least privilege, permissions boundary on `NuvorosOps`,
   no wildcard admin; the platform's own roles likewise; new permissions justified in the
   changelog.
10. **Audit gaps.** Every assume-role, approval, apply, policy decision and admin action is in the
    append-only audit log with actor and scope; the audit log can't be edited by tenants or
    support staff.

## Output

Findings ranked Critical → Low, each with file:line, the attack scenario, the fix, and whether a
test now proves it. Then a verdict: no open Critical/High means it may ship.
