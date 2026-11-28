---
name: ansible-automation
description: Rules for Ansible in CloudOps - idempotent roles and playbooks, modules over shell, check and diff mode before running, no_log for secrets, secrets from Vault/Secrets Manager not plain vars, dynamic AWS inventory scoped to the job, pinned collections, ansible-lint and Molecule tests, and running playbooks as approved jobs. Load before writing or changing Ansible roles, playbooks, inventories or the ansible-run job type.
---

# Ansible automation

Ansible handles configuration inside instances (packages, agents, OS hardening) where Terraform
manages the infrastructure. It runs as a job like any other change: planned (check mode),
approved, executed, audited.

## Rules

- **Idempotent.** Running twice changes nothing the second time. Use modules
  (`ansible.builtin.package`, `template`, `systemd_service`, `amazon.aws.*`); `shell`/`command`
  only when no module exists, and then with `creates`/`removes` or `changed_when`.
- **Check first.** The "plan" for an Ansible job is `ansible-playbook --check --diff`; its output
  is what the approver sees. Tasks that can't run in check mode declare `check_mode: false` and
  are listed in the summary.
- **Secrets:** from Secrets Manager / Vault lookups at run time; never in inventory, group_vars or
  the repo in plain text. Every task that handles a secret has `no_log: true`.
- **Inventory:** dynamic (`amazon.aws.aws_ec2`) filtered to the job's scope (account, region,
  tags). A job never targets hosts outside its scope.
- **Connection:** SSM Session Manager (`community.aws.aws_ssm`) preferred over SSH; no shared SSH
  keys.
- **Pinned dependencies:** `requirements.yml` with exact collection/role versions.
- **Structure:** roles with `defaults/`, `tasks/`, `handlers/`, `templates/`, `meta/` and a
  README; variables prefixed with the role name.
- **Checks:** `ansible-lint` (production profile), `yamllint`, Molecule scenarios for each role.
- **Limits:** `serial` and `max_fail_percentage` for fleets; partial failures are reported per
  host.
