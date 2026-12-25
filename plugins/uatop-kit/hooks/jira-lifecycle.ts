// uatop-kit: Jira ticket lifecycle reminders and one guard.
//
// The lifecycle (skill `uatop-kit:jira-ticket-lifecycle`, and its short form added to every system
// prompt, see LIFECYCLE_SECTION):
//   start work          → ticket (and a parent story still in New) to In Progress, with a comment
//   PR/MR merged        → ticket to In Review / QA, with a completion comment; never before the merge
//   QA / PO sign-off    → Done, with a comment; never straight from In Progress
//
// What a hook can and can't know. A hook must never call Jira itself (no network from a guard, no
// credentials, and a slow or failing Jira must not stall unrelated work), so everything here comes
// from Jira tool calls the session already made, read off their results:
//   - getTransitionsForJiraIssue → which transition id leads to which status, per issue
//   - getJiraIssue               → the issue's current status
//   - transitionJiraIssue        → the status it moved to (looked up from the transitions above)
//   - addCommentToJiraIssue      → that the move was commented
// Matched by tool-name suffix, so any Atlassian MCP server name works (claude.ai's Rovo connector,
// a local `atlassian` server, ...).
//
// So the rules are of two kinds:
//   - Reminders (never block): a `git commit` or a new branch carrying a ticket key whose move to
//     In Progress this session hasn't seen; a transition that has no comment yet; a move to Done or
//     to review that needs a merge / sign-off the hook can't verify. Attached as context the model
//     reads after the tool result. Each reminder fires once per ticket per kind, so it can't nag.
//   - One guard (blocks): moving to a Done-category status from In Progress when the session has
//     SEEN that the issue's workflow offers an In Review / QA status. That skip is unambiguous from
//     data in hand. If the workflow has no review status (NDP today), nothing is blocked; the
//     reminder says the status is missing instead.
// Unknown stays unknown: when the hook hasn't seen the transitions, it reminds rather than guesses.
//
// State lives in this module (per process: it starts over when the plugin reloads, which only
// costs a repeated reminder). Every hook fails OPEN, like the other uatop-kit guards.

type Deny = { deny: string }
type Status = { name: string; category?: string }
type Ticket = {
  status?: Status // last status seen (from getJiraIssue or our own transition)
  transitions?: Map<string, Status> // transition id → target status
  movedAt?: number // sequence number of the last transition this session
  commentedAt?: number // sequence number of the last new comment this session
  reminded: Set<string> // reminder kinds already given for this ticket
}

const TAG = 'uatop-kit (Jira lifecycle):'
const tickets = new Map<string, Ticket>()
let seq = 0

export function resetJiraLifecycleState(): void {
  tickets.clear()
  seq = 0
}

const ticket = (key: string): Ticket => {
  const k = key.toUpperCase()
  let t = tickets.get(k)
  if (!t) tickets.set(k, (t = { reminded: new Set() }))
  return t
}

// ---------- status vocabulary ----------
// Match In Progress by NAME, not by status category: in NDP the status "To Do" sits in the
// "In Progress" category (verified 2026-12-25), so a category check would treat a ticket that was
// never started as started.
export const isInProgress = (s?: Status) => !!s && /^\s*in[\s-]*progress\s*$/i.test(s.name)
export const isReview = (s?: Status) => !!s && /\b(?:review|qa|testing|verification|verify)\b/i.test(s.name)
export const isDone = (s?: Status) => !!s && (s.category === 'done' || /^\s*(?:done|closed|resolved)\s*$/i.test(s.name))
export const isNew = (s?: Status) => !!s && (s.category === 'new' || /^\s*(?:new|open|backlog)\s*$/i.test(s.name))

// ---------- tool names ----------
const JIRA_TOOL = /^mcp__.+__(getTransitionsForJiraIssue|getJiraIssue|transitionJiraIssue|addCommentToJiraIssue)$/
export const jiraToolKind = (tool: string) => JIRA_TOOL.exec(tool)?.[1]

// ---------- reading results ----------
const parse = (text: unknown): any => {
  if (typeof text !== 'string') return undefined
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
const resultJson = (r: any) => parse(r?.text) ?? (typeof r?.result === 'object' ? r.result : parse(r?.result))
const statusOf = (s: any): Status | undefined =>
  s && typeof s.name === 'string' ? { name: s.name, category: s.statusCategory?.key } : undefined

export function recordTransitions(key: string, json: any): void {
  const list = json?.transitions
  if (!Array.isArray(list)) return
  const map = new Map<string, Status>()
  for (const tr of list) {
    const to = statusOf(tr?.to)
    if (tr?.id !== undefined && to) map.set(String(tr.id), to)
  }
  ticket(key).transitions = map
}

export function recordIssue(key: string, json: any): void {
  const s = statusOf(json?.fields?.status)
  if (!s) return
  ticket(key).status = s
  // A real key, when the call used a numeric id.
  if (typeof json?.key === 'string' && json.key.toUpperCase() !== key.toUpperCase()) ticket(json.key).status = s
}

export const targetOf = (key: string, transitionId: string): Status | undefined =>
  tickets.get(key.toUpperCase())?.transitions?.get(String(transitionId))

// ---------- the guard ----------
export function transitionProblem(key: string, transitionId: string): Deny | undefined {
  const t = tickets.get(key.toUpperCase())
  const target = t?.transitions?.get(String(transitionId))
  if (!t || !target || !isDone(target)) return undefined
  const review = [...(t.transitions?.values() ?? [])].find(isReview)
  if (!review || !isInProgress(t.status)) return undefined
  return {
    deny:
      `${TAG} ${key} is In Progress and its workflow has "${review.name}". Done comes after review: move it to ` +
      `"${review.name}" once its PR/MR is merged (with the completion comment), and to Done only after QA / PO ` +
      `sign-off. If the person really wants to skip review, they move it in Jira themselves.`,
  }
}

// ---------- reminders after a transition ----------
export function afterTransitionReminders(key: string, transitionId: string): string[] {
  const t = ticket(key)
  const target = targetOf(key, transitionId)
  const out: string[] = []
  if (!target) {
    out.push(
      `${TAG} ${key} was transitioned with id ${transitionId}, but this session never listed its transitions, so the ` +
        `target status is unknown here. Read the issue back to confirm the status it is in now.`,
    )
  } else if (isDone(target)) {
    const review = [...(t.transitions?.values() ?? [])].find(isReview)
    out.push(
      `${TAG} ${key} moved to ${target.name}. Done needs a recorded QA / PO sign-off from the person: if there is ` +
        `none in this conversation, say so and ask before going on.` +
        (review ? '' : ` Its workflow has no In Review / QA status, so review isn't visible in Jira; tell the person.`),
    )
  } else if (isReview(target)) {
    out.push(
      `${TAG} ${key} moved to ${target.name}. That is only right once its PR/MR is merged: name the merged PR and ` +
        `merge commit in the comment, with the numbered manual test cases.`,
    )
  }
  if (!t.commentedAt || (t.movedAt !== undefined && t.commentedAt < t.movedAt)) {
    out.push(`${TAG} add a Jira comment on ${key} saying why it moved${target ? ` to ${target.name}` : ''}: no silent status change.`)
  }
  return out
}

// ---------- reminders on commits and new branches ----------
// Quoted text is kept here, unlike the git guard in register.ts: the ticket key lives in the
// commit message or branch name.
const KEY = /\b([A-Z][A-Z0-9]{1,9}-\d+)\b/
const STARTS_WORK = /\bgit\b(?:\s+-[cC]\s+\S+|\s+--?[\w-]+(?:=\S+)?)*\s+(?:commit\b|checkout\s+(?:.*\s)?-[bB]\s|switch\s+(?:.*\s)?(?:-c|--create)\s|worktree\s+add\b|branch\s+(?!-)[^\s;&|]+)/

export function ticketKeyOfGitCommand(command: string): string | undefined {
  // Not split on newlines: a PowerShell here-string or a bash heredoc puts the message on the
  // next line. The first key after the git subcommand is the ticket: "NDP-16: ..." or
  // "-b NDP-16-account-lockout"; later keys ("stacked on NDP-18") are context.
  const m = STARTS_WORK.exec(command)
  return m ? KEY.exec(command.slice(m.index))?.[1] : undefined
}

export function gitReminder(command: string): string | undefined {
  const key = ticketKeyOfGitCommand(command)
  if (!key) return undefined
  const t = ticket(key)
  if (t.reminded.has('start')) return undefined
  if (isInProgress(t.status) || isReview(t.status) || t.movedAt !== undefined) return undefined
  t.reminded.add('start')
  const seen = t.status ? ` (last seen: ${t.status.name})` : ''
  return (
    `${TAG} this work carries ${key}, and this session hasn't seen it moved to In Progress${seen}. Starting work ` +
    `on a ticket moves it to In Progress first, with a comment, and its parent story too if that is still New. ` +
    `Read the ticket and its transitions; if it isn't In Progress yet, do that now, or tell the person why not.`
  )
}

// ---------- always-on rules (system prompt) ----------
// The person asked (2026-12-25) that the lifecycle apply without anyone typing a command: not
// only when /jira-task-start is run or the jira-ticket-lifecycle skill happens to be loaded. So
// the short form goes into every system prompt the engine composes, the main session's and each
// subagent's, as a `session` section (it is ours, not the same for everyone, so it sits after the
// shared cache boundary). Constant text: the section must read the same for a whole thread, or it
// would break the prompt cache. The long form stays in the skill, which this text points to.
export const LIFECYCLE_SECTION_ID = 'uatop-kit:jira-ticket-lifecycle'
export const LIFECYCLE_SECTION = [
  '# Jira ticket lifecycle (always in effect)',
  'Whenever the work you are doing belongs to a Jira ticket (a key such as NDP-16 in the request, branch or commit), keep its status true to where the work is, without waiting to be asked:',
  '- Work starts on it (you are asked to start, pick up or work on it): move it, and a parent story still in New / To Do, to In Progress, with a start comment (what, branch, plan).',
  '- Its PR/MR is merged (check: `gh pr view <n> --json state,mergedAt,mergeCommit`): move it to In Review / QA with the completion comment (changes, decisions, test and scan results, merged PR and merge commit, numbered manual test cases). An open PR, green CI or an approval is not a merge.',
  '- QA / product owner signed off (the person told you, or it is recorded in Jira): move it to Done with a comment naming who signed off. Never Done from In Progress, never on your own judgement.',
  'How: read the issue and its transitions, pick the transition whose target status NAME matches (not the category), transition, then add a new comment (never pass commentId), and read the issue back. Never move a ticket backwards. If the target status is missing or ambiguous, stop and ask. NDP has no In Review / QA status: after the merge leave it In Progress, post the completion comment, and say it waits for sign-off. Never change a Jira workflow or project setting.',
  'A subagent without Jira tools reports the moves that are due to whoever started it instead of making them. Full rules: the uatop-kit:jira-ticket-lifecycle skill.',
].join('\n')

export function withLifecycleSection(sections: readonly any[]): any[] {
  if (sections.some(s => s?.id === LIFECYCLE_SECTION_ID)) return [...sections]
  return [...sections, { id: LIFECYCLE_SECTION_ID, text: LIFECYCLE_SECTION, scope: 'session' }]
}

// ---------- wiring ----------
const withContext = (r: any, notes: string[]) =>
  notes.length === 0 || r?.deny !== undefined ? r : { ...r, context: [...(r?.context ?? []), ...notes] }

export function registerJiraLifecycle(on: any): void {
  on('prompt.compose', async ($: any, e: any, next: any) => {
    const r = await next(e)
    return { ...r, sections: withLifecycleSection(r?.sections ?? []) }
  }).catch(($: any, e: any, next: any) => {
    // Fail open: a prompt without the section is better than no prompt.
    $.ui.status('uatop-kit: the Jira lifecycle prompt section errored; left out')
    return next(e)
  })

  on('tool.call', async ($: any, e: any, next: any) => {
    const kind = typeof e.tool === 'string' ? jiraToolKind(e.tool) : undefined
    const isShell = (e.tool === 'Bash' || e.tool === 'PowerShell') && typeof e.command === 'string'
    if (!kind && !isShell) return next(e)
    const key = kind ? String(e.issueIdOrKey ?? '') : ''
    if (kind && !key) return next(e)

    if (kind === 'transitionJiraIssue') {
      const problem = transitionProblem(key, String(e.transition?.id ?? ''))
      if (problem) return problem
    }
    const r = await next(e)
    if (r?.deny !== undefined || r?.isError) return r
    // From here the tool has run: any error in the bookkeeping returns its result untouched, so a
    // broken reminder can never hide or repeat a call.
    try {
      if (isShell) {
        const note = gitReminder(e.command)
        return note ? withContext(r, [note]) : r
      }
      if (kind === 'transitionJiraIssue') {
        const id = String(e.transition?.id ?? '')
        const t = ticket(key)
        t.movedAt = ++seq
        const target = targetOf(key, id)
        if (target) t.status = target
        return withContext(r, afterTransitionReminders(key, id))
      }
      if (kind === 'getTransitionsForJiraIssue') recordTransitions(key, resultJson(r))
      else if (kind === 'getJiraIssue') recordIssue(key, resultJson(r))
      // A commentId REPLACES an existing comment; it is not a new record of the move.
      else if (kind === 'addCommentToJiraIssue' && !e.commentId) ticket(key).commentedAt = ++seq
    } catch {
      $.ui.status('uatop-kit: the Jira lifecycle hook errored; result passed through')
    }
    return r
  }).catch(($: any, e: any, next: any) => {
    // Errors before the tool ran (the guard itself): fail open, like every uatop-kit guard.
    $.ui.status('uatop-kit: the Jira lifecycle hook errored; call allowed')
    return next(e)
  })
}
