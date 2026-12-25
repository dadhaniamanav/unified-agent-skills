---
name: jira-ticket-lifecycle
description: The Jira status lifecycle every Nuvoros UATOP ticket follows - move a ticket (and a parent story still in New) to In Progress when work on it starts, to In Review / QA only after its PR/MR is merged, and to Done only after QA / product-owner sign-off - each move with a Jira comment, transitions picked from the issue's actual workflow, and what to do when a status (such as In Review in NDP) is missing. Use when starting, picking up, finishing or closing a ticket, story or subtask, when a PR/MR merges, or before any Jira transition.
---

# Jira ticket lifecycle

Every ticket moves through the same statuses, in order, and the status in Jira always says where
the work really is. A person reading the board must not have to ask.

| When | Move the ticket to | Comment (always) |
|---|---|---|
| Work on it starts (the person asked you to start or pick it up) | **In Progress**; its parent story too, if that is still New / To Do | what you are starting, the branch, the plan |
| Its PR/MR is **merged** | **In Review / QA** | the completion comment (below) |
| QA / product owner **signed off** | **Done** | who signed off, when, where it is recorded |

Never skip a step and never run ahead of it:

- Not In Progress before work starts, and not left in New while you work on it.
- Not In Review / QA before the merge. An open PR, green CI or a review approval is not a merge:
  check it (`gh pr view <n> --json state,mergedAt,mergeCommit` or the MR page) and name the merged PR
  and merge commit in the comment.
- Not Done from In Progress, and not Done on your own judgement. Done needs QA / PO sign-off the
  person gave you or that is recorded in Jira. An agent's review, a passing suite or a gate JSON is not
  sign-off.
- A subtask follows the same rule as its story. When the last subtask of a story reaches review,
  say so and propose moving the story too; don't move it silently.

## Doing a transition

A transition writes to Jira, which other people read, so do it as part of the request that calls for
it ("start NDP-16" covers moving NDP-16 to In Progress; "it's merged, hand it to QA" covers In Review),
and otherwise ask first.

1. Read the issue (`getJiraIssue`) and its transitions (`getTransitionsForJiraIssue`): the status it
   is in, and the transition id whose **target status name** is the one you want.
2. Match statuses **by name**, not by category. In NDP the status "To Do" sits in the In Progress
   category, so a category match would pick the wrong one.
3. If the target status isn't among the transitions, or more than one could be meant, **stop and
   ask**. Don't pick the nearest one, and don't skip ahead to Done because review is missing.
4. Transition, then post the comment (`addCommentToJiraIssue`, without `commentId`: a `commentId`
   replaces an existing comment). Read the issue back and report the status it is actually in.
5. Already in the target status, or further along: don't move it back; say so.

## Comments

- **Start:** what is being started, branch and base, the plan in a few lines, open questions.
- **Completion (to In Review / QA):** what changed (files, endpoints, migrations), key decisions and
  why, tests and results with numbers, scans, review results, the merged PR and merge commit, anything
  not done, and **numbered manual test cases** (page or endpoint, who is signed in, exact steps,
  expected result, including at least one failure path).
- **Done:** who signed off and where (Jira comment, PR approval, message), and anything left open.

## Statuses that don't exist

NDP (checked 2026-12-25) has **New, To Do, In Progress, Done** and **no In Review or QA status**.
Until a Jira admin adds one:

- After the merge, leave the ticket **In Progress**, post the completion comment, and tell the person
  that it is waiting for QA / PO sign-off and that NDP has no In Review / QA status to show it.
- Move it to Done only once they confirm sign-off.
- Adding the status is the person's decision (a Jira workflow change). Never change a workflow,
  status or project setting yourself.

## What the uatop-kit hook does

It adds the short form of this skill to every system prompt (main session and subagents), so the
lifecycle is in effect without anyone typing a command or loading this skill. A subagent that has no
Jira tools reports the moves that are due to whoever started it.

The hook only reads what this session's Jira calls returned; it never calls Jira and never blocks
unrelated work.

- **Reminds** you when a `git commit` or a new branch carries a ticket key the session hasn't seen
  moved to In Progress, after a transition that has no comment yet, and after a move to review or
  Done, of the merge or sign-off it needs.
- **Blocks** a move from In Progress straight to Done when the session has seen that the issue's
  workflow has an In Review / QA status. If the person really wants to skip review, they move it in
  Jira themselves.
