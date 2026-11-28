---
name: aws-discovery-inventory
description: Rules for CloudOps discovery and inventory - which AWS sources to use (Resource Explorer, Config, Tagging API, service Describe APIs, CloudWatch), scheduling and incremental scans, normalized resource records, provenance (terraform/manual/external/unknown) with evidence and confidence, tag compliance against policies, health and staleness, and per-region partial results. Load before changing discovery jobs, the inventory model, provenance or tag-compliance logic, or health checks.
---

# Discovery and inventory

## 1. Sources (cheapest and broadest first)

1. **AWS Resource Explorer** (aggregator index) where the customer has it enabled: fast,
   cross-region listing.
2. **AWS Config** advanced queries when Config is recording: configuration and relationships.
3. **Resource Groups Tagging API** `GetResources`: tags for most resource types in one paginated
   call per region.
4. **Service Describe/List APIs** for detail the above don't give, per (account, region, service).
5. **CloudWatch** alarms and metrics for health; **Health API** events where available.

Record per scan which sources were available; the UI explains gaps ("Config not recording in
eu-central-1").

## 2. Scans

- One Temporal workflow per (account, region) scan, scheduled (Schedules) and on demand; child
  scans run in parallel with a per-account concurrency cap.
- Incremental where possible (Config change notifications / EventBridge), full rescans on a slower
  schedule to catch drift and deletions.
- A resource not seen in a full scan is marked `deleted` with `lastSeenAt`, not removed (history
  matters for cost and audit).
- Each region's result is independent: `succeeded`, `failed` (with the error), or `skipped`
  (disabled / opt-in). The account summary says "2 of 3 regions", never just "failed".

## 3. The resource record

`arn` (or a synthetic id when no ARN), `accountId`, `region`, `service`, `type`
(`aws_db_instance` style, matching Terraform naming where possible), `name`, `tags`,
`attributes` (JSONB, normalized per type), `relationships`, `provenance`, `health`,
`firstSeenAt`, `lastSeenAt`, `observedAt`, `source`.

## 4. Provenance

| Value | Evidence |
|---|---|
| `terraform` | address found in a CloudOps-managed state file, or `nuvoros:stack` tag matching a stack, or an imported state the customer connected |
| `external` | managed by another tool we can see: CloudFormation (`aws:cloudformation:stack-id`), CDK, Elastic Beanstalk, EKS-managed, AWS-created service resources |
| `manual` | no management evidence and created by a principal through console/CLI (CloudTrail `userIdentity` when available) |
| `unknown` | no evidence either way |

Confidence `high` (state address match), `medium` (tag only), `low` (heuristic). Show the evidence.
A tag alone can be copied; never claim `high` from a tag.

## 5. Tag compliance

- Policies define required keys, allowed values (enum or regex) and scope (resource types,
  environments). A resource is `compliant`, or has `missing` and `invalid` keys listed.
- Resource types that can't be tagged are excluded and counted separately, not counted compliant.
- Remediation is a change request (tag-only Terraform or Tagging API), approved like any change.

## 6. Health

- Health is derived per resource from alarms/metrics and per service from its resources.
- No signal is `stale` (with how old) — never `healthy`. A connector that can't reach CloudWatch
  makes every dependent tile stale.
