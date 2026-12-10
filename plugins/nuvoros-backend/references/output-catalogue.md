# Deliverables and acceptance checks

- `implement`: Patch, changed-file list, test evidence and PR handoff. Check: No code without ready scope; cross-tenant deny and rollback tests where applicable.
- `spring-boot-architecture`: Module plan and refactor proposal. Check: Avoid cyclic dependencies and unnecessary abstraction; respect build version.
- `spring-rest-api`: Controller/service change and API tests. Check: Do not expose entity internals or provider exception text; test invalid and unauthorized IDs.
- `spring-security`: Security configuration/service tests and threat notes. Check: Deny absent scope; test cross-tenant IDs, indirect access and privilege escalation.
- `spring-data-jpa`: Repository/service implementation and real DB tests. Check: Test actual PostgreSQL, not only in-memory substitutes; do not invent schema changes.
- `spring-transactions`: Transaction sequence and tests for retry/conflict/rollback. Check: Do not blindly retry non-idempotent actions; handle commit uncertainty.
- `spring-validation-errors`: Validation code, error mapping, negative tests. Check: No raw secrets or stack traces in response; stable machine-readable codes.
- `spring-integrations`: Adapter and contract/sandbox tests. Check: Separate read/write paths; never execute live mutations for examples.
- `spring-audit`: Audit integration and verification. Check: Never log credentials, full payloads or secrets; audit failure behavior explicitly approved.
- `spring-testing`: Tests and exact executed commands/results. Check: Never claim execution if runtime missing; no production endpoints.
- `spring-performance`: Profile evidence, targeted fix and regression. Check: Do not optimize from guesses or leak logs.
- `backend-code-review`: Severity-ranked findings and G6 recommendation. Check: Read-only review; no fabricated scan or merge approval.
