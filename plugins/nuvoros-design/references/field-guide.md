# UX and UI Design field guide

## Screen contract patterns
Every screen row: screen ID, route/context, persona, criteria, component, data source, field constraints, allowed actions, interaction states, focus behavior, responsive behavior and analytics. Reuse the design system's tokens and components. Use form helper text with programmatic association; dialog focus returns to trigger. Tables use meaningful accessible headings and explicit row actions. Keep status labels readable without color alone.
## Pilot example
Onboarding wizard: select account context, enter role reference and external ID only if approved, review scope, validate connection, show capability matrix and result. During validation disable duplicate submission, show progress, allow safe cancellation only if backend supports it. Error messages explain trust vs permission without exposing credentials. A read-only capability is not a successful provisioning connection. Partial discovery displays source time and incomplete regions.
## Review checklist
Map every AC to visible behavior or document why no UI. Distinguish pending, loading, empty, success, partial, stale, denied and errors. Keyboard/focus and responsive behavior specified. Validate with BA and QA, not design agent alone.

## Specialty template
Use `templates/screen-spec.md` relative to the plugin root when the corresponding output is required.
