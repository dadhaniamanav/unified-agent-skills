# Deliverables and acceptance checks

- `local-development`: Local setup instructions and troubleshooting. Check: Never copy production credentials or overwrite existing config.
- `docker-build`: Dockerfile changes and build results. Check: No unapproved base changes or fabricated build result.
- `ci-pipeline`: CI change proposal and checks matrix. Check: Do not replace existing pipeline or disable checks to pass.
- `cd-pipeline`: Deployment workflow and environment gate plan. Check: No production execution; verify approval independently and reconcile unknown result.
- `kubernetes-deployment`: Manifest patch and verification plan. Check: Do not apply to a live cluster by default; no broad RBAC shortcuts.
- `terraform-infrastructure`: IaC plan summary and recovery notes. Check: No apply/destroy or blind replay; plan may contain sensitive data, redact.
- `release-readiness`: G9 report and release manifest draft. Check: Local checker pass is not release authorization; no deployment from skill.
- `database-release`: Migration release checklist. Check: Do not execute SQL or irreversible migration; approved DBA decision required.
- `rollback-planning`: Recovery decision tree and runbook. Check: Never promise database rollback if migration is irreversible; require tested forward repair.
- `observability`: Instrumentation plan and runbook links. Check: No raw customer logs in AI context; validate alert delivery.
- `incident-management`: Incident timeline, RCA draft and backlog. Check: Do not execute remediation without authorized playbook and owner.
- `production-validation`: G10 verification report. Check: Do not close if checks missing or rollout unresolved; no invented monitoring data.
