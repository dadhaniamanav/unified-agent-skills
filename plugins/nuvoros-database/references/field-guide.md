# PostgreSQL Engineering field guide

## PostgreSQL patterns
Use explicit NOT NULL constraints, stable identifiers and tenant-aware foreign keys when relationships are tenant-bound. Prefer timestamptz for instants and exact numeric for monetary amounts where required. Unique keys reflect confirmed business scope. For migration: add compatible columns/indexes, backfill in bounded batches, verify, then contract in later release. PostgreSQL CREATE INDEX CONCURRENTLY has transaction restrictions; configure migration tooling accordingly. Review locks and statement timeouts with DBA; never run against production during preparation. Test with application roles, not superuser, and verify connection-pool context reset if RLS is used.
## Pilot example
Proposed connector table holds tenant ID, connector ID, account reference, capability state, source and last validated timestamp; secret reference only if approved. Unique tenant+account assumption needs BA decision. Composite FK prevents tenant A referencing tenant B connector. See examples/connector-schema.sql for draft DDL and review assumptions. Test duplicates, foreign-key isolation and migration upgrade on supported PostgreSQL.
## Review checklist
Constraints, isolation, data classification/retention, lock risk, index justification, backward compatibility, upgrade and recovery evidence. No fabricated EXPLAIN metrics or destructive SQL.

## Specialty template
Use `templates/migration-plan.md` relative to the plugin root when the corresponding output is required.
