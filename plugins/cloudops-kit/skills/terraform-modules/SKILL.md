---
name: terraform-modules
description: Authoring rules for the CloudOps Terraform/OpenTofu module catalogue - layout, version pinning, variables with types/validation/descriptions, the input schema that generates the request form, mandatory tags, outputs, sensitive values, safe defaults, publishing and signing versions, and tests (fmt, validate, tflint, trivy/checkov, terraform test). Load before creating or changing a module, its variables, its schema or its release.
---

# Terraform module catalogue

Customers don't write HCL: they pick a module and fill a form generated from its inputs. A module
is therefore a product with a contract, and a change to it can change many customers' accounts.

## 1. Layout

```
modules/<name>/
  versions.tf      required_version + required_providers with ~> constraints
  main.tf  variables.tf  outputs.tf  locals.tf
  schema.json      the form schema (generated or hand-checked against variables.tf)
  README.md        purpose, inputs, outputs, what it creates, known replacements
  examples/basic/  a runnable example
  tests/*.tftest.hcl
```

- One concern per module (`vpc`, `rds-postgres`, `s3-bucket`), composed by stacks, not giant
  modules with feature flags for everything.
- No provider blocks with credentials inside modules; providers are configured by the stack the
  runner generates (region, assume role). The guard blocks literal `access_key`/`secret_key`.

## 2. Variables are the contract

- Every variable has `type`, `description`, and `validation` blocks for real constraints (CIDR
  shape, allowed instance families, name patterns). Use `nullable = false` where null is invalid.
- Secrets are `sensitive = true` and come from Secrets Manager references, not typed into the form.
- Safe defaults: encryption on, public access off, deletion protection on for data stores,
  backups on, IMDSv2 required, least-privilege security groups (no `0.0.0.0/0` ingress except
  443 on a load balancer, and the policy check flags it).
- `schema.json` (JSON Schema for the form; RJSF on the frontend) mirrors the variables: types,
  enums, min/max, patterns, descriptions, defaults, `x-sensitive` for sensitive fields. A CI check
  fails if variables and schema diverge.

## 3. Tags

- Every taggable resource gets the organization's mandatory tags via a `tags` variable merged with
  `local.required_tags` (`owner`, `cost-center`, `env`, `data-class`, `managed-by = nuvoros`,
  `nuvoros:stack`). Use the provider's `default_tags` in generated stacks as well.
- `nuvoros:stack` and the state address are how discovery proves provenance
  (`aws-discovery-inventory`). Never remove them.

## 4. Versions and releases

- Semantic versions. A change that can replace or destroy existing resources for current inputs
  is a **major** version, with a migration note (`moved` blocks where possible).
- Releases are immutable and signed; the catalog records the checksum. The runner refuses an
  unsigned or modified module.
- Module sources are the internal registry/Git with a pinned ref. Never `ref=main`, never an
  unpinned public module.

## 5. Checks (all must pass)

- `terraform fmt -check -recursive`, `terraform validate`
- `tflint` with the AWS ruleset
- `trivy config` (or `checkov`): no new high findings; accepted ones listed with reason
- `terraform test` (`.tftest.hcl`): `command = plan` tests for defaults, validation failures and
  tags; apply tests only against a sandbox account or LocalStack, never in normal CI
- Plan the example against the previous release's state to detect unintended replacements
