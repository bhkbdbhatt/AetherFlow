# ReCode: AI-Powered Code Review Assistant

## Problem Statement
How might we catch security vulnerabilities and code quality issues in pull requests before they reach production, reducing the burden on human reviewers and preventing costly post-deploy fixes?

## Recommended Direction
Build a **focused AI code review assistant** that runs on every PR and surfaces three categories of issues: security vulnerabilities (following the hardening patterns from server.ts), type errors, and style deviations. The assistant should:

1. **Run on every PR** via GitHub Actions, not as a one-off check
2. **Use the existing hardening patterns** already implemented in server.ts (input validation, LLM output sanitization, rate limiting)
3. **Surface issues in descending severity**: Critical security → High severity → Medium → Low style
4. **Provide fix suggestions** — not just "this is wrong" but "here's how to fix it" using the same validation helpers
5. **Respect existing patterns** — don't reinvent the validation; plug into the `validateString()`, `sanitizeLLMOutput()` helpers already in the codebase
6. **Respect CODEOWNERS** — only review files owned by the relevant team
7. **Learn from rejections** — when developers dismiss findings, log patterns to improve future runs

The key insight: this isn't about replacing human reviewers. It's about catching the low-hanging security fruit (the 80/20 of findable issues) so humans can focus on architecture, business logic, and truly novel risks.

## Key Assumptions to Validate
- [ ] **Repeatable pattern:** Developers will add `validateString()` etc. to new code if the assistant flags missing patterns
- [ ] **LLM output reliability:** The `@google/genai` SDK produces consistent analysis when prompted with hardening patterns
- [ ] **Adoption won't be blocked:** The assistant doesn't generate more false positives than humans currently do
- [ ] **Scope is narrow enough:** Focus on the top 5 vulnerability categories from OWASP A03:2025 and A01:2025, not "everything"

## MVP Scope
- [ ] GitHub Action that runs on PR opened and synchronized
- [ ] Analyzes diff using the existing `@google/genai` SDK with hardening-aware prompts
- [ ] Reports: Critical security findings (SQL injection, XSS paths, hardcoded secrets), TypeScript type errors, Style deviations
- [ ] Uses existing `validateString()` and `sanitizeLLMOutput()` helpers as the analysis framework
- [ ] Commentes on PR with structured findings, grouped by severity
- [ ] Does NOT block the PR merge (opt-in for developers to review findings)
- [ ] Configuration via `.codereview.yml` with per-repo enable/disable and severity thresholds

## Not Doing (and Why)
- **Character-level code understanding** — too brittle; stick to diff-based analysis
- **Full AST transformation** — the existing `server.ts` patterns work at the input/output boundary, not at the AST level
- **Real-time inline suggestions** in the editor — that's a different product; this is PR-gate only
- **Auto-fixing** — the risk of an auto-fixer introducing subtle bugs is too high; surface fixes, don't apply them
- **Cross-repo knowledge** — each repo's patterns are different; start per-repo, not multi-repo

## Open Questions
- What's the right severity threshold for commenting vs. blocking? (Start: comment only, gate later)
- Should the assistant learn from developer feedback (which findings were valid, which were dismissed)?
- How do we handle monorepos with shared packages vs. independent packages?
- What's the right prompt format to get consistent LLM analysis without prompt injection risks?