# Deliverables and acceptance checks

- `llm-integration`: Gateway design or patch and contract tests. Check: No hard-coded keys or unapproved provider; graceful fallback and data policy.
- `prompt-engineering`: Versioned prompt and evaluation fixtures. Check: Prompt alone is not security enforcement; no sensitive examples.
- `rag-implementation`: RAG architecture and retrieval tests. Check: Revalidate ACL at read time; test deletion and cross-tenant queries.
- `vector-search`: Search data model and benchmark plan. Check: No unapproved vector extension or raw secret embeddings; permissions before retrieval.
- `tool-calling`: Tool contract and rejection tests. Check: Never let model select credentials, tenant authority or bypass approval; verify outcome.
- `agent-design`: Agent specification and evaluation cases. Check: No unlimited delegation or recursive retries; no fabricated execution claims.
- `agent-orchestration`: Workflow spec and state transition tests. Check: No hidden approval or blind retry; failed gate returns to owner.
- `ai-security`: AI security findings and controls. Check: No prompt-only assurances; protect external sources and tenant boundaries.
- `ai-evaluation`: Evaluation report and release criteria. Check: No cherry-picking results; separate offline, sandbox and live evidence.
- `ai-observability-cost`: Usage metrics and budget policy. Check: No claim of actual spend without billing evidence; no unrestricted prompt logging.
