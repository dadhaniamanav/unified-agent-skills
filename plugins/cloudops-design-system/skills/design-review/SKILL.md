---
name: design-review
description: Checklist for reviewing a CloudOps screen or UI diff against the design system - tokens only (no raw colours or fonts), colour roles used for their meaning, shared components instead of one-offs, scope and freshness shown, unknown and stale handled, risk-first plan views, approval and destructive flows, all states, Day shift only, accessibility and copy voice. Use when reviewing frontend changes, screenshots or designs for CloudOps, or before calling a screen done.
---

# Design review checklist

Check the code and, when a dev server is available, the running screen and at
phone width. Report each finding as BLOCKER / MAJOR / MINOR with file:line or screen location,
what the user would see, and the fix.

## Tokens and roles
- [ ] No raw hex/rgb/hsl colours or font families in components (the guard blocks hex in source).
- [ ] Verdigris only for action/selection; plum only for human decisions; status colours only for
      status; success is `ok` blue.
- [ ] Status always word + glyph + colour; unknown/stale dashed.
- [ ] Type styles from the scale; `display` at most once; machine text in mono; numbers tabular.
- [ ] Spacing on the 4px grid; radii per component kind; no shadows on panels.

## Components
- [ ] Shared components used (StatusPill, PlanSummary, PlanDiff, ApprovalPanel, MetricTile, …), not
      re-implemented inline.
- [ ] Button labels name the outcome; one primary per region; destructive confirm uses `danger`.
- [ ] Clean, not tabular: lists of records are an ItemList; a DataTable only where values are
      compared across rows, with quiet sentence-case headers and no grey header band.
- [ ] Whitespace before lines: no rule under panel headings or between list items; soft radii from
      the tokens (`radius-pill` pills, `radius-lg` panels), no hard-coded corner sizes.

## Safe-change patterns
- [ ] ScopeBar present on pages that touch customer resources; Production marked.
- [ ] Every number/health/collected list has a FreshnessStamp; missing data is "—", not 0.
- [ ] Plan views list destroy and replace first; sensitive values never shown.
- [ ] Approval: requester can't approve; checksum, scope and expiry visible; blocked decisions say why.
- [ ] Destructive actions confirm with target, scope and consequence.
- [ ] Partial failures say exactly what succeeded; unknown outcomes offer record/fresh-plan actions.

## States, theme, a11y
- [ ] Loading, empty, error, permission denied, stale and unknown states exist.
- [ ] Day shift only: no dark theme, theme toggle or `prefers-color-scheme: dark` styles.
- [ ] Keyboard operable, visible focus, labels on inputs, table semantics, live region for job state,
      contrast holds.
- [ ] Inputs, selects and search boxes rest on `line-strong` (3:1), never `line`; focus is the
      system ring (2px `focus`, 2px offset), not only a border colour change or a pale halo.
- [ ] Token copies match: `node build-tokens.mjs --check <app>/src/styles/tokens.css` passes.
- [ ] Phone width: no horizontal page scroll; tables scroll in their panel.

## Copy
- [ ] Sentence case, "you", no emoji, errors with cause-resource-fix, AWS/Terraform terms intact.
