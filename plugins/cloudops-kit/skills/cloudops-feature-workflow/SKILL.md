---
name: cloudops-feature-workflow
description: The end-to-end process for any Nuvoros CloudOps change - understand, design, implement, test, review, secure, verify and close - and which cloudops-kit skills and agents (and java-spring-kit / react-frontend-kit / cloudops-design-system ones) each step uses. Load first when starting a CloudOps ticket, story or feature, or when unsure which skill or agent applies to a change.
---

# CloudOps feature workflow

CloudOps changes real customer AWS accounts. The process exists so that no change ships without
someone having checked **scope, provenance, the plan, the approval and the failure path**.
Follow it for every ticket. A step that can't be done (no access, no tool) is reported, never
skipped silently.

## Which plugins cover what

| Area | Load |
|---|---|
| Java / Spring Boot services, REST, JPA, Flyway, RLS, outbox | `java-spring-kit` skills (its `feature-workflow` for the Java side) |
| React + Vite + TS screens | `react-frontend-kit` skills, plus `cloudops-design-system` |
| Job orchestration, approvals, retries, timers | `cloudops-kit:temporal-workflows` |
| Running plan/apply, state, locks, plan parsing | `cloudops-kit:terraform-runner` |
| Module catalogue (HCL authoring, input schemas) | `cloudops-kit:terraform-modules` |
| AWS credentials, roles, SDK usage | `cloudops-kit:aws-access` |
| Discovery, inventory, provenance, tags, health | `cloudops-kit:aws-discovery-inventory` |
| Cost, budgets, forecasts, recommendations | `cloudops-kit:cost-and-finops` |
| Customer-side agent (Go) | `cloudops-kit:go-agent` |
| EKS, Helm, runner pods, CI/CD | `cloudops-kit:kubernetes-platform` |
| Configuration management | `cloudops-kit:ansible-automation` |
| Threats specific to CloudOps | `cloudops-kit:cloudops-security-review` |
| Test strategy across all of the above | `cloudops-kit:cloudops-testing` |
| Closing the ticket | `cloudops-kit:cloudops-definition-of-done` |

`cloudops-kit:cloudops-architecture` holds the invariants every step must respect. Read it
before designing anything.

## Steps

1. **Understand.** Read the repo's `CLAUDE.md`, the ticket, its acceptance criteria, the linked
   HLD/LLD sections and any ADR it touches. Write down: which tenant scope it acts in, which AWS
   APIs or Terraform actions it can cause, who approves, and what happens on partial failure.
   Ask the user only about decisions that are theirs (product behaviour, a new permission, a new
   AWS action), not about things the code answers.
2. **Design** with the `cloudops-architect` agent for anything that adds a workflow, a job type,
   an AWS permission, a module, a table or a cross-service call. The design names the state
   machine, the idempotency key, timeouts, the approval rule, the audit events and the UI states.
3. **Implement** with the specialist agent for the area: `temporal-workflow-engineer`,
   `terraform-engineer`, `aws-integration-engineer`, `go-agent-engineer`, `platform-engineer`;
   `java-spring-developer` and `cloudops-ui-developer` / `react-developer` for the service and the
   screen. Small steps, tests green as you go, WHY-comments at non-obvious decisions.
4. **Test** per `cloudops-testing`: unit, Temporal replay, Terraform `validate`/`test`, LocalStack
   or a sandbox account for AWS calls, `go test -race`, `helm lint` + schema validation.
5. **Review.** `java-code-reviewer` / `frontend-code-reviewer` for the code, `iac-reviewer` for
   HCL, Helm, Kubernetes, IAM policies and Ansible, `design-system-reviewer` for screens.
6. **Security** with `cloudops-security-auditor`. Mandatory when the change touches credentials,
   IAM, the runner, the agent protocol, approvals, tenant scoping, module sources or logs.
7. **Verify** the acceptance criteria end to end (`qa-engineer` / `frontend-qa-engineer`), in a
   sandbox account, never a customer account.
8. **Close** with `cloudops-definition-of-done`.

## Never, in any step

- Run `terraform`/`tofu` `apply`, `destroy`, `import` or `state` writes, or mutating AWS CLI
  calls, against a real account from this session. The guards block the Terraform ones; ask the
  user to run them (`! <command>`) when they really must happen.
- Widen an IAM policy, a network rule or a tenant filter to make something work. Find the
  narrow permission and say which one was added and why.
- Turn an unknown outcome into success or failure in code. Unknown stays unknown until a person
  or a reconciliation job decides (see `cloudops-architecture`).
