# Task List: Security Hardening Implementation

## Overview
Implement the security controls documented in the enhanced `docs/ARCHITECTURE.md` and `docs/DATABASE_MODEL.md` across the AetherFlow codebase. This plan bridges the gap between architectural documentation and code implementation.

## Phase 1: Foundation (Tasks 1-3)

### Task 1: Firestore Security Rules — Data Classification Enforcement
**Description:** Add Firestore security rules that enforce the data classifications documented in DATABASE_MODEL.md (NON_PERSONAL, PII, SENSITIVE, HIGH_SENSITIVITY). Rules must validate write operations based on field-level classification and RBAC roles.

**Acceptance criteria:**
- [ ] Security rules enforce `// Class: SENSITIVE` field access restricted to `admin` role
- [ ] Security rules enforce `// Class: PII` field access subject to user's own `uid` match
- [ ] Security rules allow `// Class: NON_PERSONAL` fields for all authenticated users
- [ ] Security rules enforce `// Class: HIGH_SENSITIVITY` fields never read in user-facing queries
- [ ] Rules compile without errors in Firebase console simulator
- [ ] Existing test cases and evalRuns documents pass rule validation

**Dependencies:** None

**Files likely touched:**
- `firestore.rules` (already exists, needs enhancement)

**Estimated scope:** S (1 file, ~50-100 lines added)

---

### Task 2: Audit Logging Structure — Structured JSON Events
**Description:** Implement the audit logging framework documented in ARCHITECTURE.md Section 10. Add a centralized logging middleware that emits structured JSON for all security events, with production-forwarding capability.

**Acceptance criteria:**
- [ ] Middleware logs `timestamp`, `userEmail`, `action`, `resource`, `status` for every protected endpoint
- [ ] Logs include security-specific events: auth success/failure, validation rejection, rate limit exceeded, LLM API error, Firestore security denial, CI/CD gate check
- [ ] Production mode forwards logs to `console` with structured metadata format
- [ ] Development mode displays logs in compact, readable format
- [ ] No stack traces or internal error details appear in structured log output
- [ ] Unit test verifies log structure for each event type

**Dependencies:** None

**Files likely touched:**
- `src/middleware/auditLog.ts` (new file)
- `src/index.ts` or `src/server.ts` (add middleware registration)

**Estimated scope:** M (2-3 files, ~100-150 lines added)

---

### Task 3: API Route Input Validation — Trust Boundary Completeness
**Description:** Add input validation to all Express API routes per the trust boundaries documented in ARCHITECTURE.md Section 3. Ensure every external input is validated at the system perimeter with proper error responses.

**Acceptance criteria:**
- [ ] `POST /api/chat` validates `message`, `vendor`, `model`, `systemInstruction` via `validateString()`, `validateVendor()`, `validateModel()`
- [ ] `POST /api/eval/run` validates `testCases` array (max 100), each `tc` has required fields
- [ ] `POST /api/fuzz/run` validates `systemInstruction` via `validateString()`
- [ ] `POST /api/ci/trigger` validates `webhookUrl` type, `minPassRate`/`currentPassRate` range (0-100)
- [ ] All validation errors return 422 with structured detail errors
- [ ] Generic error messages to users (no stack traces/internal details)
- [ ] Existing test suite passes with validation in place

**Dependencies:** None

**Files likely touched:**
- `server.ts` (enhance existing validation in API routes)

**Estimated scope:** M (1 file, ~50-80 lines added/verified)

---

## Checkpoint: Foundation
- [ ] All tests pass
- [ ] Application builds without errors
- [ ] Core security features (auth validation, input sanitization) work end-to-end
- [ ] Review with human before proceeding

---

## Phase 2: Core Features (Tasks 4-6)

### Task 4: LLM Output Sanitization — XSS Prevention Integration
**Description:** Integrate the `sanitizeLLMOutput()` function documented in ARCHITECTURE.md into the chat API response pipeline. Ensure all Gemini API responses pass through the sanitizer before reaching the client.

**Acceptance criteria:**
- [ ] `sanitizeLLMOutput()` called on all Gemini API response `text` values
- [ ] HTML tags stripped, special characters encoded (`&`, `<`, `>`, `"`, `'`, `\`)
- [ ] `<script>` blocks removed from output
- [ ] Test verifies sanitized output contains no raw HTML for injection prompts
- [ ] Non-Gemini vendor responses (openai, anthropic, custom) also pass through sanitizer
- [ ] Build passes; lint passes

**Dependencies:** Task 3 (validation completeness)

**Files likely touched:**
- `server.ts` (enhance chat route response pipeline)

**Estimated scope:** S (1 file, ~20-30 lines added)

---

### Task 5: Rate Limiting Configuration — Documented Settings
**Description:** Configure the express-rate-limit middleware with the documented settings (100 req/15min global, 10 auth attempts/15min). Ensure rate limit headers are returned and 429 response body matches specification.

**Acceptance criteria:**
- [ ] Global limiter: 100 requests per 15 minutes per IP
- [ ] Auth endpoint limiter: 10 attempts per 15 minutes per IP (applied to `/api/auth/` prefix)
- [ ] Both middleware return `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` headers
- [ ] 429 response body: `{ error: 'Too many requests, please try again later.' }`
- [ ] Multi-instance note documented (Redis recommended for production)
- [ ] Load test verifies rate limits enforced per IP

**Dependencies:** Task 3 (validation completeness)

**Files likely touched:**
- `server.ts` (enhance/verify rate limiter configuration)

**Estimated scope:** S (1 file, ~20-30 lines configured)

---

### Task 6: Data Classification Validation in API Routes
**Description:** Add per-field data classification validation in API routes, ensuring that PII and sensitive fields are handled according to the DATABASE_MODEL.md classifications. Add middleware that validates field-level handling rules.

**Acceptance criteria:**
- [ ] `email` and `uid` fields marked as PII; access checked against authenticated `uid`
- [ ] `prompt` and `expectedAssertion` in testCases marked SENSITIVE; redaction in user-facing errors
- [ ] `systemInstruction` and `fuzzSessions.turns.attackerPrompt` marked HIGH_SENSITIVITY; never logged in plaintext
- [ ] Non-sensitive fields (`title`, `category`, `version`, `summary`) unrestricted
- [ ] Validation errors return 422 with field-specific details
- [ ] Build passes; lint passes

**Dependencies:** Task 3 (validation completeness)

**Files likely touched:**
- `server.ts` (add classification middleware)
- `src/lib/firebase.ts` (if uid-based checks needed)

**Estimated scope:** M (2 files, ~40-60 lines added)

---

## Checkpoint: Core Features
- [ ] End-to-end flow works (chat → sanitized response, auth → validated input)
- [ ] Rate limiting active on auth endpoints
- [ ] Audit logs structured JSON format verified
- [ ] Review with human before proceeding

---

## Phase 3: Polish (Tasks 7-8)

### Task 7: Destructive Path Operations — Ownership Evidence Pattern
**Description:** Implement the "Destructive operations on derived paths" pattern documented in ARCHITECTURE.md Section 12 and DATABASE_MODEL.md Section 3. If any file/upload/overwrite features are added, ensure the 3-check pattern is in place. For now, add the pattern infrastructure and documentation.

**Acceptance criteria:**
- [ ] Infrastructure code for 3-check pattern (allowlisted root, minimum depth below root, ownership evidence) ready
- [ ] Pattern documented in code comments for future file operation features
- [ ] No file operations currently enabled (safe default)
- [ ] Code review confirms pattern would prevent path traversal attacks

**Dependencies:** Task 3 (validation completeness)

**Files likely touched:**
- `src/security/destructivePaths.ts` (new file, infrastructure only)
- `server.ts` (import and reference pattern)

**Estimated scope:** S (1 file, ~30-40 lines infrastructure + comments)

---

### Task 8: Personal Data Retention & Deletion Paths
**Description:** Implement the retention TTLs and deletion/exporet paths documented in ARCHITECTURE.md Section 12 and DATABASE_MODEL.md Section 4. Add background pruning logic and ensure deletion requests work end-to-end including backups/caches/analytics copies.

**Acceptance criteria:**
- [ ] `evalRuns` pruning logic: documents older than 90 days flagged for review
- [ ] `fuzzSessions` auto-archive after 30 days (status changed to `archived`)
- [ ] `users` profile data: 30 days after account deletion, profile expunged from backups
- [ ] Export functions for all 7 collections with proper redaction of sensitive fields
- [ ] Unit tests verify export includes correct fields and redacts sensitive ones
- [ ] Build passes; lint passes

**Dependencies:** Task 3 (validation completeness), Task 2 (audit logging structure)

**Files likely touched:**
- `src/services/retention.service.ts` (new file)
- `src/lib/firebase.ts` (export enhancements)

**Estimated scope:** M (2-3 files, ~80-120 lines added)

---

## Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] All tests pass
- [ ] Build succeeds
- [ ] Ready for security review

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Rate limiter config drift between dev/prod | Medium | Document in README; back with Redis for multi-instance; verify with load test |
| Audit log performance impact on high traffic | Medium | Batched logging; async forwarding; performance benchmark before production |
| Security rules too restrictive, blocking legitimate ops | Medium | Test thoroughly in Firebase simulator; role-based rule sets; iterative refinement |
| LLM output sanitization misses edge case | High | Test with diverse injection prompts; maintain allowlist approach; review OWASP LLM05 annually |
| Data deletion misses backup/copy stores | High | Design schema for erasability from start; track all data copies; test deletion end-to-end |

---

## Open Questions

- [ ] Should rate limiting be configurable via environment variables for different deployment tiers?
- [ ] Should audit logs be forwarded to a cloud logging service in production, or console-only?
- [ ] Should the `fuzzSessions.attackerPrompt` field be included in public export profiles, or always redacted?
- [ ] What is the exact TTL for `skills` collection — permanent versioning or time-limited?

---
*Task list tracked in `tasks/todo.md`. All tasks have acceptance criteria and verification steps per the planning-and-task-breakdown skill.*