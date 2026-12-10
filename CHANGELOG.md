# Changelog
## 0.1.0 — Core pilot
- Add marketplace and one core plugin with SDLC, specialty map, evidence contract, templates, 12 skills and four read-only agents.
- Add offline structural checker and tests; no remote writes, hooks, live approvals or deployment integration.
- Include proposed technology and model policy, pilot example and specialty implementation plan.

## 0.2.0 — full specialty pilot
- Added twelve specialty plugins, 122 new task-specific skills, 24 specialist/reviewer agents, field guides and templates.
- Added cross-specialty handoff contract/checker, draft AWS onboarding fixture and negative tests.
- Preserved core commands, gate policy 0.1.0 and evidence schema v1. Marketplace and plugin package versions advanced to 0.2.0.
- No live runtime, connector, product build or production test; all approvals remain pending.

## 0.3.0 — UATOP marketplace (unified-agent-skills)
- Merged into `dadhaniamanav/unified-agent-skills`; marketplace name `unified-agent-skills` (install commands changed from `@nuvoros-engineering`).
- Repositioned for **Nuvoros UATOP, the Unified Autonomous Technology Operations Platform**: technology baseline rewritten from the repositories (Java 25 + Boot 4.2, React + Vite + TS, PostgreSQL/Flyway, Temporal, Terraform/OpenTofu, Go agent, EKS), autonomy rules added (proposed ADR-CORE-10).
- Material UI replaced by the UATOP design system (product owner decision 2026-11-29). Renamed skills: `nuvoros-design:mui-design-system` → `design-system`; `nuvoros-frontend:mui-theming` → `ui-theming`, `mui-forms` → `forms`, `mui-data-tables` → `lists-and-tables`. `CapabilityPanel.tsx` rewritten on the design-system components.
- Domain plugins added to the same marketplace, renamed from `cloudops-kit` 0.1.0 → `uatop-kit` 0.2.0 and `cloudops-design-system` 0.2.2 → `uatop-design-system` 0.3.0 (ADR-CORE-11). `uatop-feature-workflow` maps its steps to G0–G10 and the role commands; `uatop-architecture` gained section 9, autonomous actions; `uatop-definition-of-done` starts from the nuvoros-core gate. Each role plugin's standards point to the matching domain skills.
- Validator: domain plugins (`category: domain`) must ship `hooks/hooks.json` and skip the specialty reference/template set; all offline checks read UTF-8 explicitly so they run on Windows.
- Role plugins 0.3.0. Core gate policy 0.1.0 and evidence schema v1 unchanged.
