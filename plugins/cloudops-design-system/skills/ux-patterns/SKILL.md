---
name: ux-patterns
description: The Nuvoros CloudOps safe-change UX patterns and voice - scope always visible, freshness on every number, unknown as a real state, risk-first plan review, the approval flow and separation of duties, destructive confirmation, partial failure, long-running jobs, empty/loading/error/permission states, and copy rules (outcome-named buttons, errors with cause-resource-fix, AWS/Terraform terms, no emoji). Load before designing or building any CloudOps screen, flow, message or copy.
---

# CloudOps UX patterns

The design has one job: make every change safe to make. The user must always know **where** they
are acting, **how fresh** the data is, **who manages** a resource, and **what a change will do**
before anyone approves it.

## Principles

1. **Scope is never hidden.** ScopeBar on every page touching customer resources; Production marked
   with the danger lock tag. Dialogs that act repeat the scope.
2. **No number without a source and a time.** FreshnessStamp on every metric, health value and
   collected list. Missing reads "—" and Stale, never zero, never Healthy.
3. **Unknown is a real state.** Unverified provenance, stale telemetry and lost runners use
   `unknown` with a dashed edge. Don't round unknown up to good.
4. **Risk is read first.** Destroy and replace before create in summaries and diffs; Terraform's
   symbols stay.
5. **Humans are plum.** Plum only where a person decides.
6. **Teal is for doing.** Verdigris marks what can be clicked or is selected, never a status.

## Flows

- **Plan review → approval.** Summary (risk-first counts) → callouts for replace/destroy
  consequences → full diff → inputs changed since last apply → policy checks. The approval panel
  sits beside it with requester, scope, checksum, expiry. The requester sees "Waiting for an
  approver other than you", not an Approve button. Approve is `lg`, Reject next to it; rejecting
  asks for a reason.
- **Destructive confirmation.** A dialog that names the target and full scope, states the
  consequence ("Deletes 14 resources in acme-prod / eu-west-1"), asks to type the stack or account
  name for production, and has a `danger` confirm button named by the outcome ("Destroy vpc-core").
- **Long-running jobs.** Job page with state history (who or what moved each step), live log in a
  sunken well, elapsed time; leaving the page is safe; a notification arrives when it ends.
- **Unknown outcome.** Explain what is known ("4 of 7 changes reported before the runner stopped"),
  say it won't retry, and offer: record succeeded / failed with evidence, or run a fresh plan.
- **Partial results.** Say exactly what succeeded and what didn't: "9 of 16 changes were applied.
  No rollback was performed." Per-region results for discovery.
- **Onboarding an account.** Step list with each step's status; the CloudFormation link; External ID
  shown once with copy; a "Test connection" that names any missing permission.

## States (every data view)

Loading (skeleton matching the layout), empty (what it is, why it's empty, the next action —
`display` type allowed here), error (cause, resource, fix, retry), permission denied (which role
can do it, who to ask), stale (data shown with the stale stamp, not hidden), unknown.

## Voice

- Plain, exact, operational: write like an SRE writing a runbook.
- Sentence case. Only `label` style is uppercase.
- "You", never "we". "You requested this change."
- Buttons name the outcome: Run plan, Request approval, Approve and apply, Reject, Run discovery.
- Errors: cause, resource, fix. "AccessDenied on ec2:DescribeInstances in ap-south-1. Add the
  discovery policy to role NuvorosReadOnly, then run discovery again."
- AWS and Terraform terms as their users say them (account ID, region, role ARN, plan, apply, drift,
  state lock). Identifiers printed as the source prints them, in mono.
- Numbers with units and currency; times relative with absolute on hover; time zones explicit in
  audit views.
- No emoji, no exclamation marks, no blame.

## Responsive

Works at phone width (16px gutters, no horizontal page scroll; tables scroll inside their panel);
the rail collapses to a menu. Approval and job pages are fully usable on a phone (on-call).
