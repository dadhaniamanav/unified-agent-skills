---
name: uatop-definition-of-done
description: The checklist a UATOP change must pass before it is done - the nuvoros-core gate and the language definition of done plus UATOP checks (Temporal replay tests, Terraform fmt/validate/tflint/trivy/test, go vet/race/govulncheck, helm lint/kubeconform, ansible-lint), failure paths covered, security and IaC review, sandbox verification, docs (runbooks, onboarding template changelog, IAM permission changes) a ticket comment with numbered manual test cases, and the Jira status (In Review / QA only after the merge, Done only after sign-off). Use before saying a UATOP task is complete, committing, pushing or closing a ticket.
---

# Definition of done (UATOP)

Start from the SDLC gate the change is at (`/nuvoros-core:quality-gate <ticket> G6`, and G7–G10
for QA, UAT and release when they apply: these are commands the person runs) and the base
checklist for the code you touched (`java-spring-kit:definition-of-done` and/or
`react-frontend-kit:definition-of-done` when installed). Then every applicable item below. An
item that can't be done (no sandbox account, no scanner) is reported as NOT_RUN, never skipped
silently. Gate evidence records what actually ran; an agent's review is a recommendation, never
the human approval a gate needs.

## 1. UATOP checks

- [ ] Temporal: unit tests for new paths; replay tests pass for every changed `*WorkflowImpl`;
      versioning added where running workflows replay the change.
- [ ] Terraform: `fmt -check`, `validate`, `tflint`, `trivy config`/`checkov`, `terraform test`;
      schema matches variables; plan of the example shows no unexpected replace/destroy.
- [ ] Go agent: `gofmt`, `go vet`, `golangci-lint`, `go test -race ./...`, `govulncheck ./...`.
- [ ] Kubernetes/Helm: `helm lint`, `kubeconform -strict` on rendered output, image scan clean.
- [ ] Ansible: `ansible-lint`, Molecule idempotence.
- [ ] Failure paths from `uatop-testing` covered for what changed.

## 2. Reviews

- [ ] Code review (`nuvoros-backend:backend-code-reviewer` / `nuvoros-frontend:frontend-code-reviewer`;
      `nuvoros-database:database-reviewer` for migrations): no open BLOCKER.
- [ ] `iac-reviewer` for any HCL, IAM policy, Helm/Kubernetes or Ansible change.
- [ ] `uatop-security-auditor` when credentials, IAM, runner, agent, approvals, modules, tenant
      scoping or logs changed: no open Critical/High.
- [ ] `design-system-reviewer` for any screen.

## 3. Verified for real

- [ ] Acceptance criteria verified end to end in a **sandbox** account / non-production cluster,
      with the evidence (job ids, screenshots, plan summary) in the ticket.

## 4. Docs

- [ ] Repo docs updated; WHY-comments at non-obvious decisions.
- [ ] New or changed AWS permissions: onboarding template version bumped, changelog says which
      permission and why.
- [ ] New job type or failure mode: runbook entry (symptoms, how to decide the outcome, how to
      recover).
- [ ] New env vars/config: `.env.example`, chart values and their schema.

## 5. Commit, push, ticket

- [ ] The ticket went to In Progress when work started (and its parent story, if it was New), with
      a comment (`jira-ticket-lifecycle`).
- [ ] Stage specific files only, never state, plan files or `.terraform/` (guards block these).
- [ ] Ticket comment: what changed, decisions and why, tests and results with numbers, scans,
      review results, commit and branch, anything not done, and **numbered manual test cases**
      (page or endpoint, who is signed in, which sandbox account and region, exact steps,
      expected result, including at least one failure path).
- [ ] Status: **In Review / QA only once the PR/MR is merged** (that comment is the one above, naming
      the merged PR and merge commit); **Done only after QA / PO sign-off**, with a comment saying who
      signed off. Where the workflow has no review / QA status (NDP today), the ticket stays In
      Progress after the merge and the person is told the status is missing.
