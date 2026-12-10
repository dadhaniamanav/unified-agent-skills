# Deliverables and acceptance checks

- `postgres-schema-design`: ERD, DDL proposal and integrity tests. Check: Cross-tenant relationship impossible or explicitly checked; no speculative shared table.
- `postgres-migrations`: Versioned migration, migration plan and test results. Check: No destructive drop without explicit approved recovery and release sequencing.
- `postgres-query-design`: Query implementation and representative integration test. Check: No string-interpolated SQL; verify results with two tenants.
- `postgres-indexes`: Index proposal with EXPLAIN evidence and migration notes. Check: Do not add indexes without measured query need; validate uniqueness semantics.
- `postgres-transactions`: Concurrency test and transaction design. Check: No unbounded retry; never retry external mutation based solely on DB failure.
- `postgres-multitenancy`: Tenant matrix and actual-role tests. Check: No assumption that RLS protects superuser, owner or arbitrary service role.
- `postgres-jsonb`: Data design and validation strategy. Check: No unbounded sensitive payload blobs; ensure retention and queryability.
- `postgres-performance`: Performance report and controlled fix. Check: EXPLAIN ANALYZE executes statements; never run mutation analysis against production.
- `postgres-backup`: Recovery runbook and restore evidence. Check: Backup success alone is not recovery proof; no live restore.
- `database-review`: Database findings and G5/G6/G9 evidence draft. Check: Block unsafe irreversible changes or missing actual upgrade test.
