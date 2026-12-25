import { expect, test } from 'claude-code/testing'
import {
  afterTransitionReminders,
  gitReminder,
  isDone,
  isInProgress,
  isReview,
  recordIssue,
  recordTransitions,
  resetJiraLifecycleState,
  ticketKeyOfGitCommand,
  transitionProblem,
  LIFECYCLE_SECTION,
  LIFECYCLE_SECTION_ID,
  withLifecycleSection,
} from './jira-lifecycle'

// The NDP workflow as getTransitionsForJiraIssue returned it on 2026-12-25: New, "To Do" (in
// the In Progress CATEGORY), In Progress, Done. No review status.
const ndp = {
  transitions: [
    { id: '11', to: { name: 'New', statusCategory: { key: 'new' } } },
    { id: '21', to: { name: 'To Do', statusCategory: { key: 'indeterminate' } } },
    { id: '31', to: { name: 'In Progress', statusCategory: { key: 'indeterminate' } } },
    { id: '41', to: { name: 'Done', statusCategory: { key: 'done' } } },
  ],
}
// A workflow that has a review status.
const withReview = {
  transitions: [...ndp.transitions, { id: '51', to: { name: 'In Review', statusCategory: { key: 'indeterminate' } } }],
}
const issue = (name: string, key: string) => ({ key, fields: { status: { name, statusCategory: { key: name === 'Done' ? 'done' : 'indeterminate' } } } })
const jira = (t: string) => `mcp__claude_ai_Atlassian_Rovo__${t}`
const CLOUD = 'cloud-id'

test('status names: In Progress by name (NDP "To Do" is in the In Progress category), review and done', () => {
  expect(isInProgress({ name: 'In Progress', category: 'indeterminate' })).toBe(true)
  expect(isInProgress({ name: 'To Do', category: 'indeterminate' })).toBe(false)
  for (const n of ['In Review', 'QA', 'In QA', 'Ready for QA', 'Code Review', 'Testing']) expect([n, isReview({ name: n })]).toEqual([n, true])
  expect(isReview({ name: 'In Progress' })).toBe(false)
  expect(isDone({ name: 'Done', category: 'done' })).toBe(true)
  expect(isDone({ name: 'Shipped', category: 'done' })).toBe(true)
  expect(isDone({ name: 'In Progress', category: 'indeterminate' })).toBe(false)
})

test('the ticket key comes from the commit message or the new branch, the first key only', () => {
  expect(ticketKeyOfGitCommand('git commit -m "NDP-16: TOTP enrolment (stacked on NDP-18)"')).toBe('NDP-16')
  expect(ticketKeyOfGitCommand('git -c user.name=x -c user.email=y commit -m "NDP-16: x"')).toBe('NDP-16')
  expect(ticketKeyOfGitCommand("git commit -m @'\nNDP-16: here-string message\n'@")).toBe('NDP-16')
  expect(ticketKeyOfGitCommand('git checkout -b NDP-16-mfa origin/NDP-18-capability-validation')).toBe('NDP-16')
  expect(ticketKeyOfGitCommand('git switch -c NDP-16-mfa')).toBe('NDP-16')
  expect(ticketKeyOfGitCommand('git worktree add ../wt -b NDP-16-mfa')).toBe('NDP-16')
  expect(ticketKeyOfGitCommand('git branch NDP-16-mfa')).toBe('NDP-16')
  for (const c of ['git status', 'git log --grep NDP-16', 'git checkout NDP-16-mfa', 'git branch -d NDP-16-mfa', 'git commit -m "tidy imports"', 'echo NDP-16']) {
    expect([c, ticketKeyOfGitCommand(c)]).toEqual([c, undefined])
  }
})

test('a commit on a ticket not seen In Progress gets one reminder; an In Progress ticket gets none', () => {
  resetJiraLifecycleState()
  const first = gitReminder('git commit -m "NDP-16: x"')
  expect(first?.includes('NDP-16')).toBe(true)
  expect(first?.includes('parent story')).toBe(true)
  expect(gitReminder('git commit -m "NDP-16: y"')).toBeUndefined() // once per ticket

  recordIssue('NDP-17', issue('In Progress', 'NDP-17'))
  expect(gitReminder('git commit -m "NDP-17: x"')).toBeUndefined()

  // "To Do" is in the In Progress category in NDP but is not started work.
  recordIssue('NDP-18', issue('To Do', 'NDP-18'))
  expect(gitReminder('git checkout -b NDP-18-x')?.includes('last seen: To Do')).toBe(true)
})

test('In Progress → Done is blocked only when the workflow has a review status the session has seen', () => {
  resetJiraLifecycleState()
  recordTransitions('NDP-20', withReview)
  recordIssue('NDP-20', issue('In Progress', 'NDP-20'))
  expect(transitionProblem('NDP-20', '41')?.deny.includes('In Review')).toBe(true)
  expect(transitionProblem('NDP-20', '51')).toBeUndefined() // to review is fine
  recordIssue('NDP-20', issue('In Review', 'NDP-20'))
  expect(transitionProblem('NDP-20', '41')).toBeUndefined() // review → done is fine

  // NDP today: no review status, so nothing to enforce; the reminder says it's missing.
  recordTransitions('NDP-21', ndp)
  recordIssue('NDP-21', issue('In Progress', 'NDP-21'))
  expect(transitionProblem('NDP-21', '41')).toBeUndefined()
  expect(afterTransitionReminders('NDP-21', '41').join(' ').includes('no In Review / QA status')).toBe(true)

  // Transitions never listed: unknown target, no block.
  expect(transitionProblem('NDP-22', '41')).toBeUndefined()
  expect(afterTransitionReminders('NDP-22', '41').join(' ').includes('target status is unknown')).toBe(true)
})

test('wired: the Jira calls feed the state, a skip to Done is denied, moves without a comment are reminded', async ($, on) => {
  resetJiraLifecycleState()
  const answers: Record<string, unknown> = {
    getTransitionsForJiraIssue: withReview,
    getJiraIssue: issue('In Progress', 'NDP-30'),
  }
  on('tool.call', (_: any, e: any) => {
    const kind = String(e.tool).split('__').pop() as string
    const body = answers[kind] ?? { ok: true }
    return { result: 'ran' as any, text: JSON.stringify(body) }
  })
  await $.tool.call({ tool: jira('getTransitionsForJiraIssue'), cloudId: CLOUD, issueIdOrKey: 'NDP-30' } as any)
  await $.tool.call({ tool: jira('getJiraIssue'), cloudId: CLOUD, issueIdOrKey: 'NDP-30' } as any)

  const skip: any = await $.tool.call({ tool: jira('transitionJiraIssue'), cloudId: CLOUD, issueIdOrKey: 'NDP-30', transition: { id: '41' } } as any)
  expect(typeof skip.deny === 'string' || skip.isError === true).toBe(true)

  const toReview: any = await $.tool.call({ tool: jira('transitionJiraIssue'), cloudId: CLOUD, issueIdOrKey: 'NDP-30', transition: { id: '51' } } as any)
  expect(toReview.deny).toBeUndefined()
  const notes = (toReview.context ?? []).join(' ')
  expect(notes.includes('merged')).toBe(true)
  expect(notes.includes('add a Jira comment on NDP-30')).toBe(true)

  // A commit on a ticket the session moved needs no start reminder; other tools pass untouched.
  const commit: any = await $.tool.call({ tool: 'Bash', command: 'git commit -m "NDP-30: x"' } as any)
  expect((commit.context ?? []).length).toBe(0)
  const other: any = await $.tool.call({ tool: 'Bash', command: 'git commit -m "NDP-31: x"' } as any)
  expect((other.context ?? []).join(' ').includes('NDP-31')).toBe(true)
})

test('always-on lifecycle section: appended once, as a session section, after what the engine composed', () => {
  const core = [{ id: 'core', text: 'x', scope: 'shared' }]
  const once = withLifecycleSection(core)
  expect(once.length).toBe(2)
  expect(once[0]).toEqual(core[0])
  expect(once[1].id).toBe(LIFECYCLE_SECTION_ID)
  expect(once[1].scope).toBe('session')
  expect(withLifecycleSection(once).length).toBe(2)
  for (const must of ['In Progress', 'In Review / QA', 'Done', 'commentId', 'NDP has no In Review']) expect([must, LIFECYCLE_SECTION.includes(must)]).toEqual([must, true])
})
