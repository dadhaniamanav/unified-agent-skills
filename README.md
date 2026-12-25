# unified-agent-skills | 0.3.2

Claude Code plugins for building **Nuvoros UATOP, the Unified Autonomous Technology Operations
Platform**. UATOP observes, plans, changes and governs customers' technology estates (cloud first,
AWS first), with AI agents and people working in one governed lifecycle: every change is a job
with a preview, policy checks, a human approval where policy requires one, an audit trail and
reconciliation when the outcome is unknown. The cloud operations console (`cloudops-backend`,
`cloudops-frontend`) is the first module.

Two layers, one marketplace:

| Layer | Plugins | What it gives Claude |
|---|---|---|
| **Role plugins** (SDLC) | `nuvoros-core` + 12 specialties: `-product`, `-ba`, `-design`, `-architecture`, `-backend`, `-frontend`, `-database`, `-qa`, `-security`, `-devops`, `-ai`, `-docs` | A risk-based SDLC with gates G0–G10, structured handoffs bound to source revisions, a creator and an independent read-only reviewer per specialty, offline gate and handoff checks. Skills are **commands you run** (`/nuvoros-ba:frs-generation NDP-123`). No hooks. |
| **Domain plugins** (UATOP) | `uatop-kit`, `uatop-design-system` | The platform's rules (scope, job lifecycle, plan/approve/apply, autonomy), specialist agents (Temporal, Terraform, AWS, Go agent, platform), the design system, and **guard hooks** that block the costly mistakes. Skills load automatically and win on UATOP-specific points. |

Confirmed stack: Java 25 + Spring Boot 4.2, React + TypeScript (Vite) with the UATOP design
system (**not Material UI**), PostgreSQL/Flyway, Temporal, Terraform/OpenTofu, a Go customer
agent, EKS. See `plugins/nuvoros-core/references/technology-standards.md` and
`docs/FOUNDATION-DECISIONS.md`.

## Install

```
/plugin marketplace add dadhaniamanav/unified-agent-skills
/plugin install uatop-kit@unified-agent-skills
/plugin install uatop-design-system@unified-agent-skills
/plugin install nuvoros-core@unified-agent-skills
```

Then the role plugins you need (all thirteen are in `docs/INSTALL-COMMANDS.md`). Restart Claude
Code or run `/reload-plugins` so the guards load. For a team, put the marketplace and the enabled
plugins in the repo's `.claude/settings.json` (`extraKnownMarketplaces`, `enabledPlugins`).

**Coming from 0.2.x:** `cloudops-kit` and `cloudops-design-system` were renamed to `uatop-kit` and
`uatop-design-system`. Uninstall the old two first; `docs/INSTALL-COMMANDS.md` has the commands
and the renamed skills and agents.

The general-purpose `java-spring-kit` and `react-frontend-kit`
([Backend-Plugins-Java](https://github.com/dadhaniamanav/Backend-Plugins-Java)) are optional:
when installed they remain the language-level rules the domain skills refer to.

## Start a ticket

```
/nuvoros-core:sdlc NDP-123                  # profile and earliest open gate
/nuvoros-ba:ba-intake NDP-123
/nuvoros-architecture:solution-fit-gap NDP-123
/nuvoros-design:screen-specification NDP-123
/nuvoros-core:quality-gate NDP-123 G5
```

Claude loads `uatop-kit:uatop-feature-workflow` on its own when work starts; it maps every step to
a gate, the role commands to run and the domain skills and agents to use. AI never authorizes a
merge, publication or production deployment.

**Jira lifecycle** (`uatop-kit:jira-ticket-lifecycle`, `nuvoros-core`'s `jira-task-start`,
`jira-task-finish`, `jira-task-done`): starting work moves the ticket (and a parent story still in
New) to **In Progress**; its merged PR/MR moves it to **In Review / QA** with the completion comment
and manual test cases; QA / PO sign-off moves it to **Done**. Every move has a Jira comment, the
target must exist in the issue's workflow (Claude stops and asks otherwise), and Done is never an AI
decision. **Always in effect:** with `uatop-kit` installed, the short form of these rules is added to
every system prompt (the main session and every subagent), so nobody has to type a command; the
`jira-task-*` skills are also invocable by Claude itself. NDP has no In Review / QA status today; adding one is a Jira admin change. See `docs/PILOT-AND-ROLLOUT.md` and
`docs/SPECIALTY-CATALOGUE.md`.

## uatop-kit

Skills: `uatop-feature-workflow` (start here), `jira-ticket-lifecycle`, `uatop-architecture`
(invariants and autonomy rules), `temporal-workflows`, `terraform-runner`, `terraform-modules`, `aws-access`,
`aws-discovery-inventory`, `cost-and-finops`, `go-agent`, `kubernetes-platform`,
`ansible-automation`, `uatop-security-review`, `uatop-testing`, `uatop-definition-of-done`.

| Agent | Role | Edits files |
|---|---|---|
| `uatop-architect` | designs a feature: scope, workflow, permissions, data, API, UI states, task list | no |
| `temporal-workflow-engineer` | workflows, activities, approvals, replay tests | yes |
| `terraform-engineer` | modules and the runner; never applies | yes |
| `aws-integration-engineer` | onboarding, assume-role, discovery, cost ingestion | yes |
| `go-agent-engineer` | the customer-side agent and its protocol | yes |
| `platform-engineer` | Docker, Helm, Kubernetes, Ansible, CI/CD | yes |
| `iac-reviewer` | reviews HCL, IAM, Helm/Kubernetes, Ansible | no |
| `uatop-security-auditor` | UATOP threat model audit, ship/no-ship verdict | no |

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
- Jira: moving a ticket from In Progress straight to Done when its workflow has an In Review / QA
  status. Reminders (not blocks) when a commit or new branch carries a ticket key not seen moved to
  In Progress, when a transition has no comment yet, and of the merge or sign-off a move to review
  or Done needs. Built only from the session's own Jira calls; the hook never calls Jira.
- Jira (always on, not a block): a `prompt.compose` hook appends the lifecycle rules to every system
  prompt, main session and subagents alike.

Every guard fails open: if a guard itself errors, the call is allowed and the status line says so.

## uatop-design-system

Skills: `design-tokens` (ships `tokens.css`, generated from `tokens.json`, including the
customer identity colours), `components` (ships `components.d.ts`, the prop contract for the
shared components; `ItemList` is the default for lists: "clean, not tabular"), `ux-patterns`,
`design-review`. Agents: `uatop-ui-developer` and `design-system-reviewer` (read-only). Guard: raw
hex colours in frontend source are blocked outside token and theme files, tests, stories and SVGs.

## Developing these plugins

```
python scripts/validate_marketplace.py            # structure, catalogue, reviewer tools
python -B -m unittest discover -s tests           # gate and handoff checks
claude plugin validate .
claude plugin test plugins/uatop-kit              # guard hooks
claude plugin test plugins/uatop-design-system
node plugins/uatop-design-system/skills/design-tokens/build-tokens.mjs --check plugins/uatop-design-system/skills/design-tokens/tokens.css
claude --plugin-dir plugins/uatop-kit             # try a plugin live without installing
```

Bump `version` in both the plugin's `plugin.json` and `.claude-plugin/marketplace.json` for each
release. Role plugins must stay self-contained (`docs/EXTENDING.md`); domain plugins are marked
`"category": "domain"` and must ship `hooks/hooks.json`. The credential and git guards are copied
between this repo and Backend-Plugins-Java on purpose (each plugin must work alone); fix a bug in
every copy. `CHANGELOG.md`, `SOURCE-NOTES.md` and `VALIDATION.md` record what changed, where it
came from and what was actually checked.
