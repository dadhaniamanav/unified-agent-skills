# React and the UATOP design system field guide

## Component patterns
Use project package manager, approved query and form libraries, and design tokens. Component props represent explicit state. Keep stable tenant-aware keys; cancel obsolete requests and ignore stale responses after context switch. Render deny, loading, empty, partial, stale and failure separately. Do not optimistically mark external mutation success. Use accessible names, keyboard focus and error messages; avoid inline hard-coded design colors. Browser storage and logging must not contain secrets.
## Pilot example
Validation result shows discovery available, provisioning unavailable and last checked time. While checking, prevent duplicate action. When user switches tenant, discard old response and cache. A 403 renders a safe denied state; a timeout displays unknown with authorized retry behavior. Use examples/CapabilityPanel.tsx as a minimal state pattern, adapting imports and theme to product.
## Review checklist
Approved screen and contract match, no token/secret leakage, server auth not replaced by UI, tests exercise errors and tenant changes, no new unapproved dependencies, accessibility and responsive checks recorded.

## Specialty template
Use `templates/component-plan.md` relative to the plugin root when the corresponding output is required.
