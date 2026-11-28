---
name: components
description: The Nuvoros CloudOps component catalogue - Button, StatusPill, ProvenanceChip, FreshnessStamp, ScopeBar, PlanSummary, PlanDiff, ApprovalPanel, ItemList, DataTable, MetricTile, Callout, Field, TagList and Glyph - their props (components.d.ts), when to use each, what each must show, accessibility requirements, and how to build them in React + TypeScript with the tokens. Load before building a screen, adding or changing a shared component, or choosing which component shows a status, a change, a metric or an approval.
---

# CloudOps components

`components.d.ts` next to this file is the prop contract. Build them once in the app's shared UI
folder (`src/shared/ui/`, per `react-frontend-kit:react-conventions`), styled only with the tokens
(`cloudops-design-system:design-tokens`), with `co-` prefixed classes or CSS Modules. Screens use
these; they don't restyle them or re-implement them inline.

| Component | Use for | Must |
|---|---|---|
| **Button** `variant: primary \| secondary \| quiet \| danger`, `size: sm \| md \| lg` | every action | Label says the outcome ("Run plan", "Approve and apply"), never "OK"/"Submit". One primary per region. `danger` only for destructive confirms. `lg` for decisions. A disabled decision shows why next to it. |
| **StatusPill** `state` | job states (`pending … unknown`) and health (`healthy`, `degraded`, `unhealthy`, `stale`) | Word + glyph + colour. `awaiting-approval` is plum; `unknown` and `stale` dashed. `running` glyph turns (reduced motion: static). Optional `label` overrides the word, not the colour. |
| **ProvenanceChip** `source`, `confidence`, `detail` | who manages a resource | `unknown` dashed; confidence shown in words; `detail` is the evidence (stack, CloudFormation stack). |
| **FreshnessStamp** `observedAt`, `source`, `stale` | beside every number, health value and list fed by collected data | Relative time with the absolute time in a tooltip/`title`; `stale` switches to the unknown style. |
| **ScopeBar** `org`, `environment`, `envType`, `account`, `region`, `onSwitch` | top of every page that touches customer resources | Production shows the lock tag in danger. Account ids grouped `4821-9306-1157`. Switching scope is one click away. |
| **PlanSummary** `create/update/replace/destroy` | counts of a Terraform plan | Order: destroy, replace, update, create, with `− ± ~ +`. Zero counts shown muted, not hidden. |
| **PlanDiff** `items` | the resource list of a plan | Risk first; addresses in mono; detail says why (e.g. "subnet_id forces replacement"); sensitive values as "(sensitive)". |
| **ApprovalPanel** | the decision on a change | Plum edge; requester; full scope; plan checksum; expiry; summary; policy checks with warnings; Approve (`lg`) and Reject; self-approval blocked with the reason. |
| **ItemList** `items`, `label` (+ `Avatar`, `IconTile`) | **the default for any list of records read one at a time**: jobs, approvals, agents, people, customers, accounts | Each row: bold title, one meta line (facts joined by middots, `ink-faint`), status pill on the right with an optional `aside` time. `to` makes the row a link; `actions` sit outside it. No column headers, no divider lines. `Avatar` for people (plum only for the person a decision waits on), `IconTile` for things. On phones the status drops under the text. A `<ul>` with an `aria-label`. |
| **DataTable** `columns`, `rows`, `selectedId`, `density` | only values compared across rows: inventory, cost by group, tag compliance, plan inputs | Reach for ItemList first. Real `<table>` with `<caption>`/`scope="col"`; quiet sentence-case headers (`small`, `ink-faint`, no grey band); faint row dividers; selected row `verdigris-soft` + `aria-current`; numbers right-aligned with tabular nums; compact density option. |
| **MetricTile** `label`, `value`, `unit`, `trend`, `delta`, `deltaTone`, `footnote`, `stale` | KPI rows | Missing value is "—" with `stale`, never 0; footnote says the source or freshness; delta tone follows meaning (cost up = warn). |
| **Callout** `tone: info \| warn \| danger \| approval \| unknown` | messages inside a page | Title says what happened; body says cause, resource and fix; partial results say exactly what succeeded. |
| **Field** `label`, `hint`, `error`, `sensitive`, `mono` | form inputs | Visible label tied by `for`/`id`; error linked with `aria-describedby`; `sensitive` masks and never echoes stored secrets; `mono` for ids and ARNs. |
| **TagList** `tags` | resource tags | `missing` and `invalid` keys marked with word and colour (warn/danger), compliant keys plain. |
| **Glyph** `name` | inside the components above | 16px grid, `currentColor`, `aria-hidden` (the adjacent word carries meaning). Not decoration. |

## Shell

Clean, not tabular (product owner, 2026-11-28): most screens are an ItemList inside a panel, not a
table; a table appears only where values are compared across rows.

Left rail (`shell-rail`) with grouped nav (Overview, Inventory, Cost, Tag policies · Change:
Modules, Approvals with a plum count, Jobs · Connect: AWS accounts, Agents, Audit log), a light top bar
with a rounded search and the user, the ScopeBar, then content on `ground`. Detail opens in a right-hand
panel where possible instead of a new page.

## Accessibility (every component)

Keyboard operable with a visible focus ring (`focus`, 2px, offset 2px); semantic elements
(`button`, `a`, `table`, `label`); status changes announced politely (`aria-live` on job state);
contrast per the tokens; targets at least 24×24px.

## Building a new component

Only when none of the above fits. Propose it (purpose, props, states) to the user or
the design owner first, add it to `components.d.ts` and this table, and build it from tokens.
