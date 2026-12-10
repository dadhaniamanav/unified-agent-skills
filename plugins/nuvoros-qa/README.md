# nuvoros-qa | 0.3.0

Requirements QA, API, UI, integration and non-functional testing. Install with core for cross-specialty delivery. Gates: G2/G7/G8.

**Pilot only.** No live connectors or automatic approvals.

Install: `/plugin install nuvoros-qa@unified-agent-skills` (marketplace `dadhaniamanav/unified-agent-skills`).

## Commands
- `/nuvoros-qa:requirements-qa <feature-id or source>` — Review requirements for testability.
- `/nuvoros-qa:test-planning <feature-id or source>` — Build risk-based test strategy.
- `/nuvoros-qa:test-case-generation <feature-id or source>` — Generate traceable cases.
- `/nuvoros-qa:functional-testing <feature-id or source>` — Execute business scenario tests.
- `/nuvoros-qa:api-testing <feature-id or source>` — Validate REST contracts.
- `/nuvoros-qa:database-testing <feature-id or source>` — Validate persistence and migrations.
- `/nuvoros-qa:playwright-testing <feature-id or source>` — Create browser E2E automation.
- `/nuvoros-qa:visual-accessibility-testing <feature-id or source>` — Validate UI design and accessibility.
- `/nuvoros-qa:performance-testing <feature-id or source>` — Assess non-functional performance.
- `/nuvoros-qa:regression-testing <feature-id or source>` — Select and execute regression scope.
- `/nuvoros-qa:qa-readiness <feature-id or source>` — Independently assess QA exit.

Agents: `nuvoros-qa:qa-engineer`, `nuvoros-qa:qa-reviewer`. See `references/field-guide.md` for patterns and the pilot. Use `templates/handoff.json` to exchange structured outputs.
