# nuvoros-database | 0.3.0

PostgreSQL data model, migrations, tenant isolation and query performance. Install with core for cross-specialty delivery. Gates: G5/G6/G9.

**Pilot only.** No live connectors or automatic approvals.

Install: `/plugin install nuvoros-database@unified-agent-skills` (marketplace `dadhaniamanav/unified-agent-skills`).

## Commands
- `/nuvoros-database:postgres-schema-design <feature-id or source>` — Design a PostgreSQL schema.
- `/nuvoros-database:postgres-migrations <feature-id or source>` — Plan and implement safe migrations.
- `/nuvoros-database:postgres-query-design <feature-id or source>` — Write tenant-safe SQL and queries.
- `/nuvoros-database:postgres-indexes <feature-id or source>` — Design and review indexes.
- `/nuvoros-database:postgres-transactions <feature-id or source>` — Design database concurrency and idempotency.
- `/nuvoros-database:postgres-multitenancy <feature-id or source>` — Review tenant isolation and RLS.
- `/nuvoros-database:postgres-jsonb <feature-id or source>` — Assess relational versus JSONB storage.
- `/nuvoros-database:postgres-performance <feature-id or source>` — Investigate PostgreSQL performance.
- `/nuvoros-database:postgres-backup <feature-id or source>` — Plan and validate recovery.
- `/nuvoros-database:database-review <feature-id or source>` — Independently review data changes.

Agents: `nuvoros-database:database-engineer`, `nuvoros-database:database-reviewer`. See `references/field-guide.md` for patterns and the pilot. Use `templates/handoff.json` to exchange structured outputs.
