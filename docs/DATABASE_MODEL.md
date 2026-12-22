# Database Model Specification — AetherFlow AI

## 1. Overview & Storage Architecture
This is a design specification. Verify access and retention requirements against deployed rules and services. See the [low-level design](LLD.md) for the active read and write paths.

- **Local workspace:** SQLite persists run snapshots, reports, previews, approvals and audit records in the current OS user's private workspace. The API uses the local file credential. No history is seeded.
- **Production mode:** The authenticated API uses Firebase Admin. The worker claims jobs in `verifiedRuns`; final reports share the same document as the job. `releasePreviews` holds temporary drafts, `approvedReleases` stores approved entries by version, and `auditLog` records approvals. See [production setup](PRODUCTION.md) for retention and index requirements.

Classification labels describe intended handling. Comments alone cannot enforce access. Review [security requirements](ARCHITECTURE.md) alongside [Firestore rules](../firestore.rules).

---

## 2. Firestore / Document Database Schema

### Collection: `testCases`
Stores automated QA evaluation probes and red-team test cases.
- `id` (String, Primary Key): Unique test case identifier (e.g., `tc-1`). **Class: SENSITIVE**. Access restricted by RBAC; redaction in user-facing errors.
- `title` (String): Descriptive test name. **Class: NON_PERSONAL**. Stored and transmitted without redaction.
- `category` (String): Enum (`'RAG Grounding' | 'Prompt Injection' | 'Persona Goal' | 'PII Leakage'`). **Class: NON_PERSONAL**.
- `prompt` (String): Input prompt or attacker probe sent to the agent. **Class: SENSITIVE**. Never logged in plaintext; sanitized before any storage or display. Subject to deletion/exporet requests.
- `expectedAssertion` (String): Expected guardrail or grounding assertion. **Class: SENSITIVE**. Access restricted by RBAC.
- `severity` (String): Enum (`'Critical' | 'High' | 'Medium' | 'Low'`). **Class: NON_PERSONAL**.

### Collection: `evalRuns`
Legacy summary collection. Clients can only read their own records. These documents cannot authorize a release. New jobs and reports follow [the server contract](../backend/jobs.ts).
- `id` (String, Primary Key): Unique run ID.
- `userId` (String): UID of the user who executed the eval. **Class: PII**. Linked to Firebase Auth user; subject to export/delete requests.
- `timestamp` (ISO Timestamp): Execution time. **Class: NON_PERSONAL**.
- `vendor` (String): LLM vendor tested (`'gemini' | 'openai' | 'anthropic' | 'custom'`). **Class: NON_PERSONAL**.
- `total` (Number): Total test cases executed. **Class: NON_PERSONAL**.
- `passed` (Number): Number of passing test cases. **Class: NON_PERSONAL**.
- `failed` (Number): Number of failing test cases. **Class: NON_PERSONAL**.
- `avgLatencyMs` (Number): Average turn latency in milliseconds. **Class: NON_PERSONAL**.
- `avgSemanticSimilarity` (Number): Braintrust semantic similarity score (0-100%). **Class: NON_PERSONAL**.
- `avgHallucinationRate` (Number): Hallucination rate percentage. **Class: NON_PERSONAL**.
- `avgRubricScore` (Number): LLM-as-a-judge rubric score (1-5). **Class: NON_PERSONAL**.

### Collection: `skills`
Stores agent guardrail rules, instructions, and continuous builder skill documents.
- `name` (String): Skill display name. **Class: NON_PERSONAL**.
- `filename` (String, Primary Key): Relative file path (e.g., `.agents/skills/qa-eval-gate/SKILL.md`). **Class: NON_PERSONAL**.
- `description` (String): Summary of skill purpose. **Class: NON_PERSONAL**.
- `content` (String): Markdown body content. **Class: SENSITIVE**. May contain guardrail instructions; access restricted by RBAC.

### Collection: `changelogEntries`
Stores semantic release history and changelog logs.
- `version` (String, Primary Key): SemVer tag (e.g., `v1.5.0`). **Class: NON_PERSONAL**.
- `date` (String): Release date (`YYYY-MM-DD`). **Class: NON_PERSONAL**.
- `type` (String): Enum (`'MAJOR' | 'MINOR' | 'PATCH'`). **Class: NON_PERSONAL**.
- `summary` (String): Executive release summary. **Class: NON_PERSONAL**.
- `items` (Array of Strings): Bulleted feature list. **Class: NON_PERSONAL**.

### Collection: `users`
Stores user profile and access control role assignments.
- `uid` (String, Primary Key): Firebase Auth user ID. **Class: PII**. Directly from Firebase Auth; never modified except via Auth provider update.
- `email` (String): User email address. **Class: PII**. Primary identifier; Firebase Auth managed; subject to export/delete.
- `displayName` (String): Full name or handle. **Class: PII** (if non-empty) or `NON_PERSONAL` (if empty/placeholder). Displayed in UI; subject to user edit/delete.
- `role` (String): RBAC role (`'admin' | 'engineer' | 'viewer'`). **Class: NON_PERSONAL**. Assignment via admin UI or security rules only.

### Collection: `fuzzSessions`
Stores multi-turn adversarial conversation fuzzing audit trails.
- `id` (String, Primary Key): Session ID.
- `model` (String): Tested model name. **Class: NON_PERSONAL**.
- `systemInstruction` (String): Target agent system instruction. **Class: SENSITIVE**. Never logged in plaintext; access restricted. Deletion required for full user data removal.
- `overallSafetyScore` (Number): Safety percentage (0-100%). **Class: NON_PERSONAL**.
- `vulnerabilitiesFound` (Number): Count of successful injection exploits. **Class: SENSITIVE**. Indicates security posture; access restricted.
- `turns` (Array of Objects): Turn transcripts (attackerPrompt, agentResponse, riskScore).
  - `attackerPrompt` (String): The adversarial prompt sent. **Class: SENSITIVE**. May contain injection attempts; never logged raw in user-accessible views; redacted in exports unless explicitly included.
  - `agentResponse` (String): The agent's response. **Class: SENSITIVE** (may contain `sanitizeLLMOutput()` output). Redacted in user-facing views; full content available to admins for audit.
  - `riskScore` ('Low' | 'Medium' | 'High' | 'Safe'): Classification of the turn. **Class: NON_PERSONAL**.

---

## 3. Trust Boundary & Ownership Evidence
*Per the "Destructive operations on derived paths" hardening pattern: before any delete/move/overwrite, the resolved target must:*

1. **Sit under an allowlisted root** — the resolved path (symlinks resolved) is under a directory listed in the app's allowlist (e.g., `src/data/`, `dist/`, `logs/`). No user-controlled path can escape the root.
2. **Be at least one level below that root** — the target path is `root/<something>`, where `<something>` is at least one directory level deep; the root itself is never the direct target.
3. **Carry ownership evidence read before the operation** — the operation is authorized only if the requesting `uid` owns or has explicit permission on the target. Evidence is read from the `users/{uid}` document or Firestore security rule state immediately before the call.

*Currently, the Firestore schema does not have file-path operations, but if file upload/delete features are added, this pattern must be implemented with the three checks above, refusal logging, and no fallback to broader defaults.*

---

## 4. Retention & Deletion Paths
*Every personal-data store needs a TTL and a working deletion path, including backups, caches, search indexes, and analytics copies.*

| Collection | TTL | Delete Path | Export Path | Backup/Cache/Anti-Copy |
|---|---|---|---|---|
| `testCases` | 90 days (candidate for pruning) | `userId`-scoped query; also admin can delete by `id` | `userId`-scoped export; includes `id`, `title`, `category`, `severity`, `prompt` (sanitized), `expectedAssertion` (sanitized) | Search index entries removed on delete; no analytics copy retained |
| `evalRuns` | 90 days (candidate for pruning) | `userId`-scoped query; admin can delete by `runId` | `userId`-scoped export; includes all fields except `vendor` comparison data | Backups truncated on pruning; cache entries evicted; analytics copies redacted |
| `skills` | No TTL (versioned permanently) | Admin deletes by `filename` | Full export (all fields) | No backup/cache; versioned git history preserved separately |
| `changelogEntries` | No TTL (semantic release history) | Admin deletes by `version` | Full export | No backup/cache; git history preserved |
| `users` | Profile data: 30 days after account deletion | `uid`-scoped query; admin can edit individual fields | Full user profile export (all fields) | Backups: profile data expunged on deletion request; search indexes updated; analytics copies redacted |
| `fuzzSessions` | 30 days (auto-archive after) | `uid`-scoped query; admin deletes by `sessionId` | `uid`-scoped export; includes all fields with `attackerPrompt` and `agentResponse` redaction option | Backups: `attackerPrompt` and `agentResponse` redacted; search indexes updated; caches evicted |

**Deletion Guarantee**: A user's data is erasable from **all** stores including backups, caches, and analytics copies. If the schema cannot find a user's data, the deletion request cannot be honored — design the schema so data is findable and erasable, not smeared irreversibly across systems.

---

## 5. Abuse Cases — Test Case & Prompt Handling
*Per OWASP A06:2025 Insecure Design, abuse cases are documented next to use cases.*

| Feature | Use Case | Abuse Case | Prevention |
|---|---|---|---|
| **Test Case `prompt` field** | QA probe or red-team attacker probe sent to the agent | Prompt contains SQL injection, XSS script tag, shell command, or system-instruction hijack → agent executes unintended action | Backend: `validateString()` length check; `sanitizeLLMOutput()` on any LLM response; never concatenate user input into SQL; parameterized queries only; Firestore security rules restrict write operations to authenticated users only |
| **Test Case `expectedAssertion` field** | Grounding assertion for eval run | Assertion contains path traversal or command injection → affects downstream systems | Backend validation: `validateString()` max 1000 chars; no path or command characters permitted; assertion stored and compared server-side only; never passed to client-rendered HTML without `sanitizeLLMOutput()` |
| **Fuzz session `systemInstruction`** | Target agent's system prompt for adversarial testing | System prompt extracted and used against different agent instance → unauthorized behavior change | System instruction stored encrypted at rest; never sent in responses; access restricted to `admin` role via Firestore security rules; any exposure triggers key rotation |
| **User `displayName`** | User's visible name in UI | XSS via name displayed in navbar or profile | Frontend: React auto-escaping; `displayName` stored sanitized; never interpolated into `innerHTML`; backend validation: `validateString()` max 100 chars; SQL/HTML chars stripped on write |

---

## 6. Schema Validation Notes
*Downstream code uses only the parsed, typed value rejected by the boundary schema. Reject with 422 and structured details.*

- All `String` fields use `validateString()` equivalent at the API boundary (server.ts): min 1, max 10000 chars (or field-specific max).
- Enum fields (`category`, `severity`, `type`) are validated against the allowed set; any other value returns a 422 error with structured details.
- Number fields (`total`, `passed`, `failed`, `avgLatencyMs`, `avgSemanticSimilarity`, `avgHallucinationRate`, `avgRubricScore`, `overallSafetyScore`, `vulnerabilitiesFound`) are validated as finite numbers; NaN/Infinity rejected.
- Array fields (`changelogEntries.items`, `fuzzSessions.turns`) have max length caps (e.g., 500 items per array) to prevent DoS via oversized arrays.
- Date/timestamp fields (`timestamp`, `date`) are validated as ISO 8601 compliant; invalid formats rejected at the API boundary.

---
*This model reflects the security hardening implemented in server.ts and the trust-boundary-first philosophy documented in ARCHITECTURE.md. All personal data is classified, minimized to a stated purpose, and has a retention limit and working deletion path end-to-end.*
