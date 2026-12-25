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

## 0.3.1 — Jira ticket lifecycle
- The ticket's Jira status now follows the work: starting a ticket moves it (and a parent story still in New) to **In Progress**; its merged PR/MR moves it to **In Review / QA** with the completion comment and numbered manual test cases; QA / PO sign-off moves it to **Done**. Every move has a comment, transitions are picked by target status name from the issue's own workflow, and a missing or ambiguous target means stop and ask.
- `nuvoros-core` 0.3.1: new `references/jira-ticket-lifecycle.md`; `jira-task-start` now performs the In Progress move (it is the request to start), `jira-task-finish` moves to In Review / QA only after checking the PR/MR is merged, new `jira-task-done` closes after recorded sign-off; `jira-task-update` flags a status that disagrees with the work; `jira-git.md` and `sdlc.md` (status ↔ gate mapping) updated.
- `uatop-kit` 0.2.1: new auto-loading skill `jira-ticket-lifecycle`; `uatop-feature-workflow` and `uatop-definition-of-done` carry the status steps. New hook module `hooks/jira-lifecycle.ts`: blocks In Progress → Done when the issue's workflow (as listed in the session) has an In Review / QA status; reminds, once per ticket, when a commit or new branch carries a key not seen moved to In Progress, when a move has no comment, and of the merge / sign-off a review or Done move needs. It reads only the session's own Jira tool results and never calls Jira.
- NDP's workflow (checked read-only 2026-12-25) has New, To Do (in the In Progress category), In Progress and Done, and no In Review / QA status: until one is added, a merged ticket stays In Progress with its completion comment and the person is told.

## 0.3.2 — Jira lifecycle always in effect
- `uatop-kit` 0.2.2: the hook module adds the lifecycle's short form to every system prompt the engine composes (`prompt.compose`, a `session` section), in the main session and in every subagent, so the In Progress / In Review / QA / Done moves happen without anyone typing a command. It fails open, and the text is constant so the prompt cache holds.
- `nuvoros-core` 0.3.2: `jira-task-start`, `jira-task-finish`, `jira-task-done` and `jira-task-update` are no longer user-only commands; Claude invokes them itself when a ticket is started, merged, signed off or reported on. Typing them still works.
