import type { Register } from 'claude-code'
import { registerJiraLifecycle } from './jira-lifecycle'

// uatop-kit guardrails.
//
// Skills and agents advise; these hooks block. Only rules that are unambiguous and costly to
// break in a product that changes customer AWS accounts:
//
//   1. No terraform/tofu apply, destroy, import or state writes from this session: those change
//      real infrastructure or state and belong to an approved job or to the user (`! <command>`).
//      Also no `aws iam create-access-key`: UATOP never uses long-lived keys.
//   2. No Terraform state, saved plans or .terraform/ written or staged in a repo: they contain
//      secrets and customer infrastructure detail.
//   3. No literal AWS credentials in Terraform provider blocks.
//   4. No wildcard-admin IAM (`"Action": "*"`) in policies.
//   5. Kubernetes manifests and charts: no `privileged: true`, no `:latest` images.
//   6. Temporal workflow implementations (`*WorkflowImpl.java`) use Workflow.* for time, sleep,
//      randomness and threads; the JDK equivalents break replay.
//   7. No known credential formats in any file.
//   8. Git hygiene: stage named files only, never skip hooks, never force-push.
//   9. Jira ticket lifecycle (jira-lifecycle.ts): reminders to move a ticket to In Progress when
//      work on it starts and to comment every move, and a block on jumping In Progress → Done when
//      the workflow has a review status. Built only from Jira calls the session already made; it
//      never calls Jira itself.
//
// Rules 7 and 8 are deliberately the same as java-spring-kit's and react-frontend-kit's (each
// plugin must work installed alone, so the code is copied, not shared). Fix a bug in all three.
//
// Every guard fails OPEN: if a guard throws, the call goes through and the status line says so.
// A broken guard must never stop all editing.

type Deny = { deny: string }

const norm = (p: string) => p.replace(/\\/g, '/')
const baseName = (p: string) => norm(p).split('/').pop() ?? p
const TAG = 'uatop-kit:'

// ---------- 1 + 8. Commands ----------

// Split a shell command into simple-command token lists. Quoted strings are emptied first so a
// commit message or echo text like "terraform apply" can't match.
function segments(command: string): string[][] {
  const bare = command.replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, '""')
  return bare
    .split(/&&|\|\||[;|\n]/)
    .map(s => s.trim().split(/\s+/).filter(Boolean))
    .filter(t => t.length > 0)
}

// Terraform subcommands that change infrastructure or state. `state list/show/pull` are reads.
const TF_WRITE = new Set(['apply', 'destroy', 'import', 'force-unlock', 'taint', 'untaint', 'refresh'])
const TF_STATE_WRITE = new Set(['rm', 'mv', 'push', 'replace-provider'])

export function terraformCommandProblem(command: string): Deny | undefined {
  for (const t of segments(command)) {
    const ti = t.findIndex(w => /^(?:.*[\\/])?(?:terraform|tofu|terragrunt)(?:\.exe)?$/i.test(w))
    if (ti >= 0) {
      let i = ti + 1
      // Global options come before the subcommand: -chdir=dir, -help, -version.
      while (i < t.length && (t[i] ?? '').startsWith('-')) i++
      const sub = t[i]
      const next = t[i + 1]
      if ((sub && TF_WRITE.has(sub)) || (sub === 'state' && next && TF_STATE_WRITE.has(next)) || (sub === 'run-all' && next && TF_WRITE.has(next))) {
        const what = sub === 'state' || sub === 'run-all' ? `${sub} ${next}` : sub
        return {
          deny:
            `${TAG} \`${t[ti]} ${what}\` changes real infrastructure or state and is not run from this session. ` +
            `In UATOP that happens only through an approved job (plan → approval → apply of the saved plan). ` +
            `If it must run now against a sandbox, ask the user to run it themselves with \`! <command>\`. ` +
            `plan, validate, fmt, init, test and state list/show are allowed.`,
        }
      }
    }
    const ai = t.findIndex(w => /^(?:.*[\\/])?aws(?:\.exe)?$/i.test(w))
    if (ai >= 0 && t[ai + 1] === 'iam' && t[ai + 2] === 'create-access-key') {
      return {
        deny: `${TAG} UATOP never uses long-lived IAM access keys. Use a role with an External ID and short STS sessions (see the aws-access skill).`,
      }
    }
  }
  return undefined
}

const IAC_ARTIFACT = /(?:\.tfstate(?:\.backup)?|\.tfplan)$|(?:^|\/)\.terraform\/|(?:^|\/)terraform\.tfstate\.d\//

export function gitProblem(command: string): Deny | undefined {
  for (const t of segments(command)) {
    const gi = t.indexOf('git')
    if (gi < 0) continue
    let i = gi + 1
    while (i < t.length && (t[i] ?? '').startsWith('-')) i += t[i] === '-C' || t[i] === '-c' ? 2 : 1
    const sub = t[i]
    const args = t.slice(i + 1)
    const shortFlags = args.filter(a => /^-[a-zA-Z]+$/.test(a)).join('')

    if (sub === 'add' && args.some(a => a === '-A' || a === '--all' || a === '.' || a === ':/' || a === '*')) {
      return { deny: `${TAG} stage the specific files you changed, not everything. \`git add -A\` / \`git add .\` sweeps up unrelated work, state files and stray secrets.` }
    }
    if (sub === 'add' && args.some(a => IAC_ARTIFACT.test(norm(a)) || a === '.terraform' || a.endsWith('/.terraform'))) {
      return { deny: `${TAG} Terraform state, saved plans and .terraform/ never go into git: they contain secrets and customer infrastructure detail. Add them to .gitignore.` }
    }
    if (sub === 'commit' && (shortFlags.includes('a') || args.includes('--all'))) {
      return { deny: `${TAG} \`git commit -a\` stages every modified file. Stage the specific files with \`git add <files>\` and commit without -a.` }
    }
    if ((sub === 'commit' || sub === 'push' || sub === 'merge') && (args.includes('--no-verify') || (sub === 'commit' && shortFlags.includes('n')))) {
      return { deny: `${TAG} do not skip git hooks (--no-verify / -n). If a hook fails, fix the cause.` }
    }
    if (sub === 'push' && (args.includes('--force') || shortFlags.includes('f') || args.some(a => a.startsWith('+')))) {
      return { deny: `${TAG} force-push is blocked. If history really must be rewritten on your own branch, use \`--force-with-lease\` and say why.` }
    }
  }
  return undefined
}

export const commandProblem = (command: string) => terraformCommandProblem(command) ?? gitProblem(command)

// ---------- 2. State, plans and .terraform/ in files ----------

export function iacArtifactProblem(filePath: string): Deny | undefined {
  if (!IAC_ARTIFACT.test(norm(filePath))) return undefined
  return {
    deny:
      `${TAG} ${baseName(filePath)} is Terraform state, a saved plan or provider cache. Those live in the remote ` +
      `backend or the job's encrypted storage, never in a working tree: they contain secrets.`,
  }
}

// ---------- 3. Credentials in Terraform ----------

const TF_FILE = /\.tf(?:\.json)?$|\.tfvars(?:\.json)?$|\.hcl$/
// access_key = "AKIA..." or secret_key = "..." with a literal value. var.x, local.x and
// interpolations are references, not literals, so they're fine.
const TF_LITERAL_KEY = /\b(access_key|secret_key|token)\s*[=:]\s*"(?!\$\{)[^"]{8,}"/

export function terraformCredentialProblem(filePath: string, text: string): Deny | undefined {
  if (!TF_FILE.test(norm(filePath))) return undefined
  const m = TF_LITERAL_KEY.exec(text)
  if (!m) return undefined
  return {
    deny:
      `${TAG} ${baseName(filePath)} sets \`${m[1]}\` to a literal value. Terraform never gets static AWS keys in ` +
      `UATOP: the runner provides an STS session through the environment (see the terraform-runner and aws-access skills).`,
  }
}

// ---------- 4. Wildcard-admin IAM ----------

const POLICY_FILE = /\.(?:tf|tf\.json|json|ya?ml)$/
const ADMIN_ACTION = [
  /"Action"\s*:\s*(?:"\*"|\[\s*"\*"\s*\])/, // JSON policy documents
  /\bactions\s*=\s*\[\s*"\*"\s*\]/, // aws_iam_policy_document
  /^\s*-?\s*Action\s*:\s*(?:['"]\*['"]|\[\s*['"]\*['"]\s*\])/m, // CloudFormation YAML
]

export function iamWildcardProblem(filePath: string, text: string): Deny | undefined {
  if (!POLICY_FILE.test(norm(filePath))) return undefined
  if (!ADMIN_ACTION.some(re => re.test(text))) return undefined
  return {
    deny:
      `${TAG} ${baseName(filePath)} grants \`"Action": "*"\`. UATOP policies list the specific actions a role ` +
      `needs (see the aws-access skill); service wildcards like "ec2:Describe*" are fine where justified.`,
  }
}

// ---------- 5. Kubernetes manifests and charts ----------

const YAML = /\.ya?ml$/

export function kubernetesProblem(filePath: string, text: string): Deny | undefined {
  if (!YAML.test(norm(filePath))) return undefined
  // Only Kubernetes manifests, Helm templates and chart values: other YAML (CI, Ansible) may
  // legitimately say "latest" about something else.
  const isK8s = /^\s*apiVersion\s*:/m.test(text) && /^\s*kind\s*:/m.test(text)
  const isChart = /(?:^|\/)(?:templates\/|values[\w.-]*\.ya?ml$)/.test(norm(filePath))
  if (!isK8s && !isChart) return undefined
  if (/^\s*privileged\s*:\s*true\b/m.test(text)) {
    return { deny: `${TAG} \`privileged: true\` in ${baseName(filePath)}. UATOP workloads run under the restricted pod security standard (see kubernetes-platform).` }
  }
  if (/^\s*-?\s*image\s*:\s*['"]?[^\s'"#]+:latest['"]?\s*$/m.test(text) || /^\s*tag\s*:\s*['"]?latest['"]?\s*$/m.test(text)) {
    return { deny: `${TAG} ${baseName(filePath)} uses a \`:latest\` image. Pin a version, and a digest for releases, so a deploy runs exactly what was tested.` }
  }
  return undefined
}

// ---------- 6. Temporal determinism ----------

const NON_DETERMINISTIC: ReadonlyArray<[RegExp, string]> = [
  [/\bSystem\.currentTimeMillis\s*\(/, 'Workflow.currentTimeMillis()'],
  [/\bSystem\.nanoTime\s*\(/, 'Workflow.currentTimeMillis()'],
  [/\b(?:Instant|LocalDateTime|LocalDate|LocalTime|ZonedDateTime|OffsetDateTime|Clock)\.(?:now|systemUTC|systemDefaultZone)\s*\(/, 'Workflow.currentTimeMillis()'],
  [/\bThread\.sleep\s*\(/, 'Workflow.sleep(Duration)'],
  [/\bnew\s+(?:java\.util\.)?Random\s*\(|\bThreadLocalRandom\b|\bMath\.random\s*\(/, 'Workflow.newRandom()'],
  [/\bUUID\.randomUUID\s*\(/, 'Workflow.randomUUID()'],
  [/\bnew\s+Thread\s*\(|\bExecutors\.|\bCompletableFuture\./, 'Async.function / Promise'],
]

export function temporalProblem(filePath: string, text: string): Deny | undefined {
  if (!/WorkflowImpl\.java$/.test(norm(filePath))) return undefined
  for (const [re, use] of NON_DETERMINISTIC) {
    const m = re.exec(text)
    if (m) {
      return {
        deny:
          `${TAG} \`${m[0].trim()}\` in ${baseName(filePath)} is non-deterministic and breaks workflow replay. ` +
          `Use ${use}, or move the work into an activity (see the temporal-workflows skill).`,
      }
    }
  }
  return undefined
}

// ---------- 7. Known credential formats, in any file ----------

const TOKEN_FORMATS: ReadonlyArray<[string, RegExp]> = [
  ['an AWS access key id', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['an AWS secret access key', /aws_?secret_?access_?key["']?\s*[=:]\s*["']?[A-Za-z0-9/+]{40}\b/i],
  ['a GitHub token', /\bgh[pousr]_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{50,}\b/],
  ['an Anthropic API key', /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ['an OpenAI API key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}/],
  ['a Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['a Stripe live secret key', /\b[sr]k_live_[A-Za-z0-9]{20,}/],
]
const PRIVATE_KEY = /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----\s*[A-Za-z0-9+/=]{40,}/

export function credentialProblem(filePath: string, text: string): Deny | undefined {
  for (const [kind, re] of TOKEN_FORMATS) {
    if (re.test(text)) {
      return {
        deny:
          `${TAG} the content for ${baseName(filePath)} contains what looks like ${kind}. ` +
          `Never write real credentials into files; if this key is real, treat it as leaked and rotate it.`,
      }
    }
  }
  if (PRIVATE_KEY.test(text)) {
    return { deny: `${TAG} the content for ${baseName(filePath)} contains a private key. Keys belong in a secret store, never in a file in the repo.` }
  }
  return undefined
}

// ---------- wiring ----------

export const contentProblem = (filePath: string, text: string) =>
  iacArtifactProblem(filePath) ??
  credentialProblem(filePath, text) ??
  terraformCredentialProblem(filePath, text) ??
  iamWildcardProblem(filePath, text) ??
  kubernetesProblem(filePath, text) ??
  temporalProblem(filePath, text)

const failOpen = ($: any, e: any, next: any) => {
  $.ui.status('uatop-kit: a guard errored; call allowed')
  return next(e)
}

export const register: Register = on => {
  // Edit checks only the new text: a pre-existing issue elsewhere in the file doesn't block an
  // unrelated edit, but adding one does.
  on('tool.call', { tool: 'Edit' }, ($, e, next) => contentProblem(e.file_path, e.new_string) ?? next(e)).catch(failOpen)
  on('tool.call', { tool: 'Write' }, ($, e, next) => contentProblem(e.file_path, e.content) ?? next(e)).catch(failOpen)
  on('tool.call', { tool: 'Bash' }, ($, e, next) => commandProblem(e.command) ?? next(e)).catch(failOpen)
  on('tool.call', { tool: 'PowerShell' }, ($, e, next) => commandProblem(e.command) ?? next(e)).catch(failOpen)
  registerJiraLifecycle(on)
}
