# AWS onboarding cross-specialty pilot (synthetic; no product implementation or approval)
This is a worked handoff fixture for US-005/006 concepts, not an approved NDP baseline. Six draft acceptance criteria are traced across all 12 specialties. The reference artifacts are intentionally draft. No AWS calls, build, test or deployment have been performed. Run from marketplace root:

```
python3 scripts/check_handoffs.py examples/aws-onboarding/baseline.json examples/aws-onboarding/handoffs.json
```

A pass demonstrates declared trace coverage, not technical correctness. Each handoff has NOT_RUN verification and pending human approval. The pilot needs an actual authorized Jira ticket, repo, approved design, real CI, independent review and sandbox tests. Existing Nuvoros IDs remain authoritative.

`handoffs.json` is a synthetic structurally complete coverage fixture, not a claim that the feature decisions are resolved. `handoffs-blocked.json` reflects the example feature's actual unresolved uniqueness decision. Run the same checker with that file to demonstrate the blocked path; exit 2 is expected.
