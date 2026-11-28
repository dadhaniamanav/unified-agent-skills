---
name: cost-and-finops
description: Rules for CloudOps cost features - Cost Explorer API vs CUR 2.0 data exports, data latency and freshness, API cost and caching, money as decimals with currency, amortized vs unblended, allocation by tags and unallocated spend, budgets and alerts, honest forecasts, and savings recommendations. Load before writing or changing cost ingestion, cost queries, budgets, forecasts, recommendations or cost tiles and charts.
---

# Cost and FinOps

## 1. Sources

- **Cost Explorer API** (`GetCostAndUsage`, `GetCostForecast`): good for summaries and small
  accounts. Every paginated request is billed (about USD 0.01), so cache results per (account,
  granularity, group-by, period) and never call it per page view.
- **CUR 2.0 / AWS Data Exports** to the customer's S3, queried with Athena or loaded into our store:
  for large estates, resource-level and hourly detail. Prefer it when the customer enables it.
- Cost data lags: Cost Explorer refreshes at least daily, CUR several times a day. Every cost
  figure carries `observedAt` ("updated 6 h ago"), and month-to-date is labelled as such.

## 2. Money

- `BigDecimal` / `numeric(20,6)` with an explicit currency. Never floating point, never an implied
  currency. Round only for display.
- Say which cost metric: unblended, amortized (default for showing what a team spent, spreads RI
  and Savings Plans), or net. Don't mix metrics on one chart.
- Credits, refunds and tax are separate lines, not silently netted.

## 3. Allocation

- Allocation uses cost-allocation tags (which the customer must activate in Billing) and account
  mapping. Spend without the allocation tag is **Unallocated** and always shown, with its share.
- Shared costs (support, NAT, data transfer) are either shown separately or split by a stated
  rule, never hidden inside a team's number.

## 4. Budgets and alerts

- Budgets have scope (org/customer/env/account/tag), period, amount, currency and thresholds
  (actual and forecast). Alerts fire once per threshold per period (idempotent).
- A budget's status always says actual, forecast and data freshness.

## 5. Forecasts

- State the method (linear from N days, AWS forecast with its prediction interval) and show the
  interval when available. Don't forecast from fewer than 7 days of data; say "Not enough data".

## 6. Recommendations

- Each recommendation names the resource, the evidence (metric window, utilisation), the estimated
  monthly saving with its basis, the risk, and the action (usually a change request). Examples:
  idle EIPs, unattached volumes, gp2→gp3, oversized RDS/EC2 (Compute Optimizer when enabled),
  old snapshots.
- Estimated savings are labelled estimates; realised savings are measured after the change.
