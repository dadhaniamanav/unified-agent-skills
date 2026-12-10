# Deliverables and acceptance checks

- `implement`: Patch, screen mapping and test results. Check: No fabricated backend responses; if contract missing, block or use explicit test fixture.
- `react-architecture`: Component and dependency plan. Check: Avoid global state for transient fields; no unapproved libraries.
- `react-components`: Reusable component and tests. Check: No hidden business rules in presentation; avoid duplicated style tokens.
- `ui-theming`: Theme/component changes and screenshots if possible. Check: No invented colors, theme reset or unapproved premium component usage.
- `forms`: Form and tests for error, success, duplicate submit. Check: Do not store secrets in browser logs/cache; server validation authoritative.
- `lists-and-tables`: Table/dashboard and interaction tests. Check: Do not treat partial results as complete; reset cache and selections on tenant switch.
- `react-api-integration`: Client/hook implementation and mocked contract tests. Check: No client-generated tenant authority; no automatic mutation retry without contract.
- `react-authentication`: Session/route behavior and tests. Check: UI only reflects server authorization; no custom token storage without approved design.
- `react-accessibility`: Accessibility findings and actual test evidence. Check: Manual keyboard validation needed; automated pass not certification.
- `react-testing`: Tests, screenshots or logs and trace mapping. Check: No brittle arbitrary sleeps or implementation-only assertions; record skipped tests.
- `react-performance`: Before/after metrics and regression tests. Check: Do not hide stale/error state to improve apparent responsiveness.
- `frontend-code-review`: Read-only findings and G6 recommendation. Check: No screenshot-only approval or fake test result.
