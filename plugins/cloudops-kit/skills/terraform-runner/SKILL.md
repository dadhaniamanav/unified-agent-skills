---
name: terraform-runner
description: How CloudOps executes Terraform/OpenTofu - isolated ephemeral runners, init/plan/apply flags for automation, saved plans and checksums, remote state and locking, parsing plan JSON into create/update/replace/destroy, sensitive values, log masking, timeouts, stale plans, interrupted applies and the unknown state. Load before writing or changing runner code, the plan parser, state backend configuration or anything that invokes terraform or tofu.
---

# Terraform / OpenTofu runner

The runner is the only component that changes customer infrastructure. It runs inside an
isolated, short-lived container (central pool on EKS) or inside the customer agent (`go-agent`).

## 1. Isolation

- One job, one fresh container/pod, one workspace directory. Nothing survives the job except the
  outputs it uploads (plan file, plan JSON, logs, outputs) to the job's S3 prefix.
- The container gets only the job's STS session (`aws-access`), never platform credentials. No
  instance-role fallback: block IMDS from runner pods (`kubernetes-platform`).
- Network egress limited to AWS endpoints, the module registry and the provider mirror.
- Providers come from a pinned mirror/cache (`TF_PLUGIN_CACHE_DIR` or a network mirror), verified
  against the committed `.terraform.lock.hcl`. A module can't pull arbitrary providers or modules
  from the internet at plan time.

## 2. Commands

Set `TF_IN_AUTOMATION=1` and `TF_INPUT=0`. Always pass `-input=false`, `-no-color` (logs) and
`-lock-timeout=5m`.

```
init      terraform init -input=false -backend-config=<generated>   (never -upgrade in a job)
validate  terraform validate -json
plan      terraform plan -input=false -lock-timeout=5m -out=plan.tfplan [-destroy]
show      terraform show -json plan.tfplan > plan.json
apply     terraform apply -input=false -lock-timeout=5m plan.tfplan
```

- Apply **only** a saved plan file. Never `apply -auto-approve` without a plan file, never
  re-plan inside the apply job.
- Before apply, recompute the SHA-256 of the plan file and compare with the approved checksum
  (`cloudops-architecture` §4). Mismatch → refuse, non-retryable.
- "Saved plan is stale" (state changed since plan) → `failed` with that reason and a "Run a fresh
  plan" action. Never fall back to planning and applying.
- OpenTofu and Terraform are both supported per stack; the binary and version are pinned per stack
  and recorded on the job.

## 3. State

- Remote state only: S3 backend, one key per stack (`<org>/<customer>/<env>/<stack>.tfstate`),
  bucket with versioning, SSE-KMS, block public access, TLS-only policy.
- Locking: S3 native lock file (`use_lockfile = true`) on versions that support it, otherwise a
  DynamoDB lock table. A job records the lock id it holds.
- State contains secrets. Only the runner role for that stack can read it. State files are never
  written to the repo, a log, Temporal or the database (the cloudops-kit guard blocks
  `*.tfstate`, `*.tfplan` and `.terraform/` in repos).
- OpenTofu stacks may enable client-side state encryption; keep keys in KMS.
- `force-unlock`, `state rm/mv/push`, `import` are operator actions with their own approval, never
  automated.

## 4. Parsing the plan

From `plan.json` `resource_changes[]`, by `change.actions`:

| actions | Kind |
|---|---|
| `["create"]` | create |
| `["update"]` | update |
| `["delete"]` | destroy |
| `["delete","create"]` or `["create","delete"]` | replace (record which order: create-before-destroy or not) |
| `["no-op"]`, `["read"]` | not a change (reads are listed separately) |

- Also capture `action_reason` (why replace), `importing`, moved/forgotten resources, and output
  changes. Unknown action shapes → fail the parse loudly, don't drop them.
- Sort: destroy, replace, update, create. Counts feed `PlanSummary`; the list feeds `PlanDiff`.
- Respect `before_sensitive`/`after_sensitive`: sensitive attributes are shown as `(sensitive)`,
  never their value, in summaries, the UI and logs.

## 5. Logs

- Stream logs line by line to storage with a sequence number; mask before storing: values marked
  sensitive, known credential formats, `AWS_SECRET_ACCESS_KEY`/session tokens, anything from the
  job's secret inputs.
- Log the job envelope id, binary/version, workspace, the assumed role ARN and lock id at the top.

## 6. Timeouts and interruption

- The activity heartbeats progress (`temporal-workflows` §3). Plan and apply have explicit max
  durations per module (some RDS changes take an hour).
- If the runner dies or loses contact during apply: the job is `unknown`, the lock stays, nothing
  retries. The recovery path is a person comparing the account with the plan, or a fresh plan
  that shows what remains.
- On cancel during apply: send SIGINT once and let Terraform finish the current operations and
  release the lock; never SIGKILL a running apply except as a last resort, and then the job is
  `unknown`.
