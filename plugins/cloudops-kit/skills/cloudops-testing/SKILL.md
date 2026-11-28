---
name: cloudops-testing
description: The CloudOps test strategy - what to test at which level for workflows (Temporal unit and replay tests), runners and plan parsing (fixture plan JSON), AWS calls (SDK stubs, LocalStack, sandbox accounts), Terraform modules (validate, tflint, trivy, terraform test), the Go agent (race, fuzzing the envelope parser), Kubernetes/Helm (lint, kubeconform), tenant isolation and failure paths (throttling, AccessDenied, lost heartbeat, stale plan). Load before writing tests for any CloudOps change or when planning test coverage for a ticket.
---

# CloudOps testing

Java and React mechanics are in `java-spring-kit:java-testing` and
`react-frontend-kit:frontend-testing`. This skill says **what** CloudOps must prove.

## Always test the failure paths

Happy-path tests alone are a defect here. For any change, cover the ones that apply:

- AWS: `AccessDenied`, throttling (retry then succeed), opt-in region disabled, pagination over
  several pages, partial success across regions.
- Runner: stale plan, checksum mismatch, lock held (`lock-timeout`), process killed, unknown action
  shape in plan JSON, sensitive values never in output.
- Workflow: approval timeout → `expired`; rejection; self-approval refused; heartbeat lost during
  apply → `unknown` and no retry; duplicate start rejected by workflow id; cancel during apply.
- Tenant isolation: another tenant's id → 404, as the application DB role.

## By component

| Component | Tests |
|---|---|
| Workflows | `TestWorkflowEnvironment` with mocked activities and skipped time; replay tests for every `*WorkflowImpl` change against committed histories |
| Activities / services | plain unit tests; AWS SDK v2 clients stubbed (mock client interfaces), not network |
| AWS integration | LocalStack for services it supports (S3, STS, IAM basics, SQS); a dedicated sandbox AWS account for the rest, tagged and cleaned; never a customer account |
| Plan parser | fixture `plan.json` files from real plans (create, update, replace both orders, destroy, import, moved, sensitive) under `src/test/resources/plans/` |
| Terraform modules | `fmt -check`, `validate`, `tflint`, `trivy config`, `terraform test` with `command = plan`; schema ↔ variables check |
| Go agent | table tests, `go test -race`, fuzz the envelope parser and signature check (`go test -fuzz`), expired / replayed / wrong-scope envelopes rejected |
| Helm / k8s | `helm lint`, `helm template | kubeconform -strict`, policy checks (restricted pod security, no `:latest`) |
| Ansible | `ansible-lint`, Molecule converge + idempotence (second run changes nothing) |
| UI | the four states plus stale and unknown; scope bar shows production; destroy listed first (`cloudops-design-system`) |

## Test data

Realistic but fake: account ids like `4821-9306-1157`, `eu-west-1`, ARNs built from them. No real
customer data, no real credentials (assemble fake tokens at runtime so the repo never holds one).
