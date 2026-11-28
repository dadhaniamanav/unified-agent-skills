# unified-agent-skills

Claude Code plugins for building **Nuvoros CloudOps**, the console MSP engineers and their
customers use to see, change and govern AWS estates: inventory, cost, Terraform plans,
approvals and jobs. The plugins teach Claude the platform's rules (skills), give it specialist
roles (agents), and block the mistakes that are costly in a product that changes customer clouds
(hooks).

| Plugin | What it covers |
|---|---|
| **cloudops-kit** | Architecture invariants, Temporal workflows, Terraform/OpenTofu runner and module catalogue, AWS cross-account access, discovery and inventory, cost and FinOps, the Go customer agent, Kubernetes/EKS, Ansible, security review, testing, definition of done |
| **cloudops-design-system** | Design tokens (Day shift), the component catalogue, safe-change UX patterns and voice, design review |

They build on the general-purpose kits in
[Backend-Plugins-Java](https://github.com/dadhaniamanav/Backend-Plugins-Java):
`java-spring-kit` (Java 25 + Spring Boot + PostgreSQL) and `react-frontend-kit` (React + Vite +
TypeScript). Install those too; the CloudOps skills point to them for language-level rules and
don't repeat them.

## Install

In Claude Code:

```
/plugin marketplace add dadhaniamanav/unified-agent-skills
/plugin install cloudops-kit@unified-agent-skills
/plugin install cloudops-design-system@unified-agent-skills

/plugin marketplace add dadhaniamanav/Backend-Plugins-Java
/plugin install java-spring-kit@backend-plugins-java
/plugin install react-frontend-kit@backend-plugins-java
```

Restart Claude Code (or run `/reload-plugins`) so the hooks load. `/plugin` lists what is
installed; skills appear as `/cloudops-kit:<skill>` and agents under `/agents`.

For a team, add the marketplace and the enabled plugins to the repo's `.claude/settings.json`
(`extraKnownMarketplaces` and `enabledPlugins`) so everyone gets them.

**Upgrade:** `/plugin marketplace update unified-agent-skills`, then reinstall or restart.
**Remove:** `/plugin uninstall cloudops-kit@unified-agent-skills`.

## cloudops-kit

**Start every ticket with `cloudops-feature-workflow`.** It says which skill and agent applies
to each step.

Skills: `cloudops-feature-workflow`, `cloudops-architecture`, `temporal-workflows`,
`terraform-runner`, `terraform-modules`, `aws-access`, `aws-discovery-inventory`,
`cost-and-finops`, `go-agent`, `kubernetes-platform`, `ansible-automation`,
`cloudops-security-review`, `cloudops-testing`, `cloudops-definition-of-done`.

Agents:

| Agent | Role | Edits files |
|---|---|---|
| `cloudops-architect` | designs a feature: scope, workflow, permissions, data, API, UI states, task list | no |
| `temporal-workflow-engineer` | workflows, activities, approvals, replay tests | yes |
| `terraform-engineer` | modules and the runner; never applies | yes |
| `aws-integration-engineer` | onboarding, assume-role, discovery, cost ingestion | yes |
| `go-agent-engineer` | the customer-side agent and its protocol | yes |
| `platform-engineer` | Docker, Helm, Kubernetes, Ansible, CI/CD | yes |
| `iac-reviewer` | reviews HCL, IAM, Helm/Kubernetes, Ansible | no |
| `cloudops-security-auditor` | CloudOps threat model audit, ship/no-ship verdict | no |

Guards (hooks that block the tool call and say why):

- `terraform`/`tofu`/`terragrunt` `apply`, `destroy`, `import`, `state rm/mv/push`,
  `force-unlock`, `taint`; and `aws iam create-access-key`. Run them yourself with `! <command>`
  when they really must happen.
- Writing or `git add`-ing `*.tfstate`, `*.tfplan` or `.terraform/`.
- Literal `access_key`/`secret_key` in Terraform; `"Action": "*"` in IAM policies.
- `privileged: true` and `:latest` images in Kubernetes manifests and Helm charts.
- `System.currentTimeMillis`, `Instant.now`, `Thread.sleep`, `new Random`, `UUID.randomUUID`,
  threads/executors in `*WorkflowImpl.java` (Temporal determinism).
- Known credential formats (AWS, GitHub, Anthropic, OpenAI, Slack, Stripe, private keys) in any
  file.
- `git add -A`/`.`, `git commit -a`, `--no-verify`, force-push.

Every guard fails open: if a guard itself errors, the call is allowed and the status line says so.

## cloudops-design-system

Skills: `design-tokens` (ships `tokens.css` and `tokens.json` to copy into an app),
`components` (ships `components.d.ts`, the prop contract for the 15 shared components, including
`ItemList`, the default for lists: the system is "clean, not tabular" since 0.2.0),
`ux-patterns`, `design-review`.

Agents: `cloudops-ui-developer` (builds screens with the system) and `design-system-reviewer`
(read-only review).

Guard: raw hex colours in frontend source (`.tsx/.ts/.jsx/.css/...`) are blocked outside token
and theme files, tests, stories and SVGs. Use the token for what the colour means.

The visual reference for the system and the MVP screens lives in two claude.ai artifacts (private
to the owner until shared).

## Developing these plugins

```
claude plugin validate plugins/cloudops-kit
claude plugin test plugins/cloudops-kit
claude plugin validate plugins/cloudops-design-system
claude plugin test plugins/cloudops-design-system
claude --plugin-dir plugins/cloudops-kit     # try it live without installing
```

Bump `version` in both the plugin's `plugin.json` and `.claude-plugin/marketplace.json` for each
release. The credential and git guards are copied between this repo and Backend-Plugins-Java on
purpose (each plugin must work alone); fix a bug in every copy.
