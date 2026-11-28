---
name: temporal-workflows
description: Rules for Temporal (Java SDK, Spring Boot starter) in CloudOps - workflow determinism, activities and their timeouts/retries/heartbeats, workflow ids as idempotency keys, approvals via signals/updates with timers, versioning running workflows, payload limits, continue-as-new, task queues per runner pool, and replay/unit testing. Load before writing or changing any workflow, activity, worker, signal, update, query or Temporal configuration.
---

# Temporal workflows

Temporal runs the job lifecycle (`cloudops-architecture` §3): plan, policy checks, approval wait,
apply, reconciliation. A workflow must survive worker restarts, deploys and outages by replaying
its history, so the rules below are not style; breaking them corrupts running jobs.

## 1. Determinism (workflow code)

Workflow code is replayed. Given the same history it must make the same decisions.

- **Only** `Workflow.*` APIs for time, sleep, randomness and ids: `Workflow.currentTimeMillis()`,
  `Workflow.sleep()`, `Workflow.newRandom()`, `Workflow.randomUUID()`, `Workflow.await()`.
  Never `System.currentTimeMillis`, `Instant.now`, `LocalDateTime.now`, `Thread.sleep`,
  `new Random`, `UUID.randomUUID` (the cloudops-kit guard blocks these in `*WorkflowImpl.java`).
- No I/O in workflows: no HTTP, database, AWS SDK, file, logging-with-side-effects, static
  mutable state, Spring beans with state. All of that goes in activities.
- No threads or executors: use `Async.function` / `Promise`.
- Iterate only ordered collections (no `HashMap`/`HashSet` iteration that drives decisions).
- Logging: `Workflow.getLogger(...)` (suppressed during replay).
- Name the implementation class `<Name>WorkflowImpl` so the guard and reviewers find it.

## 2. Ids and idempotency

- Workflow id = business identity: `change-<changeRequestId>`, `apply-<stackId>-<planChecksum>`,
  `discovery-<accountId>-<region>-<window>`. Starting the same work twice then fails fast
  (`WorkflowExecutionAlreadyStarted`) instead of running twice.
- Pick the id reuse policy on purpose: `REJECT_DUPLICATE` for applies; allow-duplicate-failed-only
  for retriable reads.
- Activities that mutate pass their own idempotency key to the callee (runner, AWS client token,
  `ClientRequestToken`).

## 3. Activities

- Every activity has `StartToCloseTimeout`; long ones (plan, apply, discovery of a big account)
  also `HeartbeatTimeout` and call `Activity.getExecutionContext().heartbeat(progress)`.
  `ScheduleToCloseTimeout` bounds the total including retries.
- `RetryOptions`: retry reads with backoff; for **apply** use `maximumAttempts = 1` and decide in
  the workflow. A lost heartbeat during apply goes to `unknown`, never a blind retry.
- Mark non-retryable errors (`setDoNotRetry` / `ApplicationFailure.newNonRetryableFailure`):
  validation errors, `AccessDenied`, policy rejections, stale plan.
- Activities are where Spring beans live (`@Component` activity implementations registered on the
  worker). Keep them thin: call a service, map errors to typed failures.

## 4. Approvals and human steps

- Approve/reject arrive as an **update** (`@UpdateMethod` with an `@UpdateValidatorMethod` that
  checks approver ≠ requester, scope and checksum) so the caller gets a synchronous answer; use a
  signal only for fire-and-forget input.
- Wait with a timer: `Workflow.await(approvalTtl, () -> decision != null)`; on timeout the job is
  `expired`.
- The authorization decision is made by the service before calling the update **and** re-checked in
  the validator against workflow state (who requested, which checksum). Never trust only one.
- Expose state through `@QueryMethod` (current state, history) for the UI. Queries never mutate.

## 5. Payloads and history

- Payloads are small: ids, checksums, S3 keys. Never plan files, state, logs or credentials
  (Temporal's per-payload limit is about 2 MB, and history is persisted). Big data goes to S3,
  the workflow passes the key.
- Encrypt payloads with a codec/data converter if they contain customer data; never put secrets in
  them at all.
- Long-running or looping workflows (scheduled discovery, polling) use `Workflow.continueAsNew`
  before history grows large (thousands of events).
- Use Temporal Schedules for periodic work, not cron loops in a workflow.

## 6. Versioning

- Changing workflow logic that running executions will replay needs `Workflow.getVersion(
  "change-id", DEFAULT_VERSION, 1)` branches, or worker versioning/build ids. Remove old branches
  only after no execution can reach them.
- Every change to a `*WorkflowImpl` ships with a replay test against recorded histories (§8).

## 7. Workers and task queues

- One task queue per concern: `change-orchestration`, `runner-central-<region>`,
  `discovery`. Runner activities poll a queue for their pool so work lands where the credentials
  and network are.
- Size workers with `maxConcurrentActivityExecutionSize`; a runner pool must not take more applies
  than it has isolated runner capacity.
- Graceful shutdown: let in-flight activities heartbeat and finish or be cancelled cleanly.

## 8. Testing

- Unit-test workflows with `TestWorkflowEnvironment` / `TestWorkflowExtension`: mock activities,
  skip time (`testEnv.sleep`), assert state transitions, approval timeout, rejection,
  self-approval refusal, heartbeat loss → `unknown`.
- Replay tests: `WorkflowReplayer.replayWorkflowExecution(history, XWorkflowImpl.class)` against
  histories exported from real runs (commit them under `src/test/resources/histories/`).
- Activities are tested as plain Spring beans.
