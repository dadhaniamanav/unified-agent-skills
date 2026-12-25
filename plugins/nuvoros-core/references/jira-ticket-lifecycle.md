# Jira ticket lifecycle
Every ticket moves New → **In Progress** → **In Review / QA** → **Done**, in that order, each move with a Jira comment. The status always says where the work really is.

| When | Move to | Comment |
|---|---|---|
| Work on the ticket starts | In Progress; the parent story too if it is still New / To Do | what is starting, branch and base, plan, open questions |
| Its PR/MR is merged | In Review / QA | completion comment: what changed, decisions and why, tests with numbers, scans, reviews, merged PR and merge commit, not done, numbered manual test cases |
| QA / product owner signed off | Done | who signed off, when and where it is recorded |

Rules:
- Not In Progress before work starts; not left in New while work happens.
- Not In Review / QA before the merge. An open PR, green CI or approval is not a merge; check the PR/MR state and name the merge commit.
- Not Done from In Progress and not on AI judgement. Done needs QA / PO sign-off given by the person or recorded in Jira. An agent review, passing suite or gate JSON is not sign-off.
- A subtask follows its story's rules; propose moving the story when its last subtask reaches review.

Doing a transition: it is an outward-facing write, done as the step the person's request for that ticket calls for (starting a ticket covers In Progress; "merged, hand to QA" covers In Review), otherwise ask. Read the issue and its available transitions; pick the transition whose target **status name** matches (not the category: in NDP "To Do" is in the In Progress category). If the target is missing or ambiguous, stop and ask; never substitute a nearer status or skip ahead. Transition, then comment (a new comment, never by overwriting an existing one), then read back and report the actual status. Don't move a ticket backwards that is already further along.

Missing statuses: NDP (checked 2026-12-25) has New, To Do, In Progress and Done, and no In Review / QA status. Until a Jira admin adds one, after the merge leave the ticket In Progress with the completion comment, tell the person it awaits QA / PO sign-off and that the status is missing, and move it to Done only once they confirm sign-off. Never change a Jira workflow, status or project setting.
