# Validation report: 0.3.0 (2026-12-10)
Run on Windows 11 (Python 3.13, Node 24, Claude Code CLI) against this repository, not against a product application.

| Check | Command | Result |
|---|---|---|
| Marketplace structure, catalogue, reviewer tools | `python scripts/validate_marketplace.py` | PASS: 15 plugins, 152 skills, 38 agents, 0 errors |
| Gate and handoff unit tests | `python -B -m unittest discover -s tests` | PASS: 30 tests (16 gate, 14 handoff) |
| Synthetic onboarding handoffs | `python scripts/check_handoffs.py examples/aws-onboarding/baseline.json examples/aws-onboarding/handoffs.json` | PASS (exit 0), structural coverage only, all verification NOT_RUN |
| Blocked handoff fixture | same with `handoffs-blocked.json` | BLOCKED as expected (unresolved blocker, AC-ONB-05 gap) |
| Blank gate evidence | `python plugins/nuvoros-core/scripts/check_gate.py plugins/nuvoros-core/templates/evidence.json --gate G2` | BLOCKED as expected (no baseline, no approval) |
| Claude Code manifest validation | `claude plugin validate .` and `claude plugin validate plugins/<plugin>` (uatop-kit, uatop-design-system, nuvoros-core, nuvoros-frontend) | PASS |
| Guard hooks | `claude plugin test plugins/uatop-kit`, `plugins/uatop-design-system` | PASS: 9/9 and 3/3 |
| Generated tokens up to date | `node .../build-tokens.mjs --check .../tokens.css` | PASS (matches) |

## Not tested
Installing from the pushed marketplace into a fresh client, invoking each role command and agent in a live session, the role skills against a real ticket, connector authentication, live Jira/Git workflows, a product build, an AWS sandbox, CI enforcement and production rollout. `examples/` code is illustrative and not compiled. A passing offline check doesn't authenticate identities or authorize a release.
