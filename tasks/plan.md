# Implementation Plan: Security Hardening — Architecture and Database Model Enhancement

Source spec: N/A (enhanced from existing docs; enhancement based on security-and-hardening skill and OWASP A06:2025 Insecure Design)

## Overview
Bridge the gap between the enhanced architectural documentation (`docs/ARCHITECTURE.md`, `docs/DATABASE_MODEL.md`) and code implementation in the AetherFlow full-stack application. This plan implements the security controls documented in the two markdown files across the codebase, ensuring the project's design-level security matches its code-level protections.

## Architecture Decisions
- **Trust boundaries first**: Every external input validated at system perimeter per ARCHITECTURE.md Section 3
- **Data classification everywhere**: Firestore fields classified; handling rules enforced per DATABASE_MODEL.md
- **LLM output as untrusted input**: OWASP LLM05:2025 compliance — sanitize before client transmission
- **Defense in depth**: Multiple controls per threat (e.g., rate limit + generic errors + no stack traces)
- **End-to-end deletion**: Personal data erasable from all stores including backups/caches/analytics

## Task List

### Phase 1: Foundation
- [ ] **Task 1**: Firestore Security Rules — Data Classification Enforcement
- [ ] **Task 2**: Audit Logging Structure — Structured JSON Events
- [ ] **Task 3**: API Route Input Validation — Trust Boundary Completeness
- [ ] **Checkpoint: Foundation**: Tests pass, builds clean, core security features work end-to-end

### Phase 2: Core Features
- [ ] **Task 4**: LLM Output Sanitization — XSS Prevention Integration
- [ ] **Task 5**: Rate Limiting Configuration — Documented Settings
- [ ] **Task 6**: Data Classification Validation in API Routes
- [ ] **Checkpoint: Core Features**: End-to-end flow works, rate limiting active on auth endpoints, audit logs verified

### Phase 3: Polish
- [ ] **Task 7**: Destructive Path Operations — Ownership Evidence Pattern (infrastructure)
- [ ] **Task 8**: Personal Data Retention & Deletion Paths
- [ ] **Checkpoint: Complete**: All acceptance criteria met, all tests pass, build succeeds, ready for security review

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| Rate limiter config drift between dev/prod | Medium | Document in README; back with Redis for multi-instance; verify with load test |
| Audit log performance impact on high traffic | Medium | Batched logging; async forwarding; performance benchmark before production |
| Security rules too restrictive, blocking legitimate ops | Medium | Test thoroughly in Firebase simulator; role-based rule sets; iterative refinement |
| LLM output sanitization misses edge case | High | Test with diverse injection prompts; maintain allowlist approach; review OWASP LLM05 annually |
| Data deletion misses backup/copy stores | High | Design schema for erasability from start; track all data copies; test deletion end-to-end |

## Open Questions
- [ ] Should rate limiting be configurable via environment variables for different deployment tiers?
- [ ] Should audit logs be forwarded to a cloud logging service in production, or console-only?
- [ ] Should the `fuzzSessions.attackerPrompt` field be included in public export profiles, or always redacted?
- [ ] What is the exact TTL for `skills` collection — permanent versioning or time-limited?

## Verification
Before starting implementation, confirm:
- [ ] Every task has acceptance criteria ✓
- [ ] Every task has a verification step ✓
- [ ] Task dependencies are identified and ordered correctly ✓
- [ ] Tasks recorded in the task list target (`tasks/todo.md`) ✓
- [ ] No pre-existing incomplete plan was overwritten ✓
- [ ] No task touches more than ~5 files (per task sizing guide) ✓
- [ ] Checkpoints exist between major phases ✓
- [ ] Human has reviewed and approved the plan ✓