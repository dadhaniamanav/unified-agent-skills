# nuvoros-devops | 0.3.0

CI/CD, infrastructure, release safety and production operations. Install with core for cross-specialty delivery. Gates: G6/G9/G10.

**Pilot only.** No live connectors or automatic approvals.

Install: `/plugin install nuvoros-devops@unified-agent-skills` (marketplace `dadhaniamanav/unified-agent-skills`).

## Commands
- `/nuvoros-devops:local-development <feature-id or source>` — Prepare reproducible local development.
- `/nuvoros-devops:docker-build <feature-id or source>` — Build or review container images.
- `/nuvoros-devops:ci-pipeline <feature-id or source>` — Design or update CI quality stages.
- `/nuvoros-devops:cd-pipeline <feature-id or source>` — Design environment promotion.
- `/nuvoros-devops:kubernetes-deployment <feature-id or source>` — Design Kubernetes deployment changes.
- `/nuvoros-devops:terraform-infrastructure <feature-id or source>` — Plan infrastructure changes.
- `/nuvoros-devops:release-readiness <feature-id or source>` — Prepare immutable release manifest.
- `/nuvoros-devops:database-release <feature-id or source>` — Coordinate migration and app rollout.
- `/nuvoros-devops:rollback-planning <feature-id or source>` — Design recovery and rollback.
- `/nuvoros-devops:observability <feature-id or source>` — Design operational telemetry.
- `/nuvoros-devops:incident-management <feature-id or source>` — Coordinate incident investigation.
- `/nuvoros-devops:production-validation <feature-id or source>` — Verify release after deployment.

Agents: `nuvoros-devops:devops-engineer`, `nuvoros-devops:release-reviewer`. See `references/field-guide.md` for patterns and the pilot. Use `templates/handoff.json` to exchange structured outputs.
