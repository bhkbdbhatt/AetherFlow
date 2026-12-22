# System Architecture Document — AetherFlow AI

**Implementation note:** The threat model below includes design goals and legacy flows. For runtime boundaries, see the [HLD](HLD.md), [API and worker contracts](LLD.md) and [production checklist](PRODUCTION.md). Production access uses Firebase custom claims and server-owned evidence. Client-authored run summaries and profile roles carry no release authority.

## 1. Architectural Overview
AetherFlow AI is a full-stack web application built on React, TypeScript, Tailwind CSS, Vite, Express, and Firebase (Firestore & Auth). The application incorporates **security-first design** with defense-in-depth controls at every trust boundary.

## 2. Component Stack
- **Frontend (Client):** React 19 SPA, Tailwind CSS v4, Recharts telemetry visualizations, Lucide icons. All user input is treated as hostile; see Trust Boundaries below.
- **Backend (Server):** Node.js Express server running with Vite middleware in development (`server.ts`). Security middleware (Helmet, rate limiting) applied on every response.
- **AI Integration:** Official `@google/genai` SDK using `gemini-4-hydrogen` with server-side API key isolation. LLM output is **sanitized via `sanitizeLLMOutput()`** before any client transmission (XSS prevention, HTML tag stripping, special character encoding).
- **Data & Auth Layer:** Firebase Firestore (document persistence for eval runs, test cases, changelogs, and users) and Firebase Auth (Google, GitHub, Microsoft, Apple, Email). All secrets (`GEMINI_API_KEY`, API keys) reside strictly in environment variables; `.env*` files are gitignored.

## 3. Security & Data Flow — STRIDE Threat Model
*STRIDE analysis applied to each trust boundary (see Trust Boundaries section).*

| Threat | Boundary | Mitigation |
|---|---|---|
| **S**poofing | Auth endpoints (`/api/auth/`) | Rate-limited (10 attempts/15min); Firebase Auth with provider SSO; session cookies `httpOnly`, `secure`, `sameSite: 'lax'` |
| **T**ampering | API request bodies (`/api/chat`, `/api/eval/run`) | Parameterized input validation (`validateString()`, `validateVendor()`, `validateModel()`); Helmet `X-Content-Type-Options: nosniff` |
| **R**epudiation | All API actions | Audit logging of security events (auth successes/failures, validation rejections, rate limit hits); structured JSON traces per Trace-First Design policy |
| **I**nformation Disclosure | LLM output, error bodies | `sanitizeLLMOutput()` strips HTML/encodes special chars; generic error messages to users; internals to server logs only; security headers via Helmet |
| **D**enial of Service | All endpoints | Global rate limiter: 100 requests/15min per IP; auth endpoint limiter: 10 attempts/15min; test cases array capped at 100 entries |
| **E**levation of Privilege | Firestore reads/writes | RBAC roles (`admin`/`engineer`/`viewer`) enforced via Firestore security rules; `uid` ownership verified on every protected endpoint |

## 4. Trust Boundaries — Where Untrusted Data Enters
*Each boundary is a potential attack surface. Every external input is validated at the system perimeter.*

| Boundary | Source | Validation | Sanitization |
|---|---|---|---|
| **HTTP Request Body** | `POST /api/chat`, `/api/eval/run`, `/api/fuzz/run`, `/api/ci/trigger` | `validateString()` (min/max length, type check); `validateVendor()` whitelist; `validateModel()` non-empty check | `sanitizeLLMOutput()` for Gemini responses; error bodies generic |
| **LLM Output** | Gemini API response (`/api/chat`) | Output length implicit in model config | `sanitizeLLMOutput()`: strips `<script>`, removes all HTML tags, encodes `& < > " \\'` |
| **Vendor/Model Selection** | `req.body.vendor`, `req.body.model` | `validateVendor()`: `['gemini', 'openai', 'anthropic', 'custom']`; `validateModel()` non-empty string | N/A (internal routing only) |
| **Test Case Payloads** | `POST /api/eval/run` testCases array | Array.isArray check; max 100 entries; each `tc.id` validated as string | N/A (results computed server-side) |
| **Authentication Credentials** | Login form, SSO popups | `validateString()` on email/password; Firebase Auth provider validation | N/A (handled by Firebase Auth) |
| **CI/CD Webhook Data** | `POST /api/ci/trigger` | `webhookUrl` type check; `minPassRate`/`currentPassRate` range validation (0-100) | N/A (validated URLs only, no fetch) |
| **System Instructions** | `systemInstruction` in chat/fuzz requests | `validateString()` min/max length | N/A (passed to LLM as trusted system prompt — permissions enforced in code) |

## 5. Data Classification — Firestore Schema Handling
*Each field is classified and handled according to its data class. See DATABASE_MODEL.md for the full schema with classification footnotes.*

| Data Class | Fields | Handling Rules |
|---|---|---|
| **Non-Personal** | `title`, `category`, `version`, `summary`, `items[]`, `displayName` (non-sensitive) | Stored and transmitted without redaction; standard error handling |
| **PII** | `email`, `uid`, `userId` | Encouraged to minimize; stored per Firebase Auth binding; subject to deletion/export requests; not included in telemetry |
| **Sensitive** | `prompt` (in testCases), `expectedAssertion`, `systemInstruction`, `fuzzSessions.turns.attackerPrompt` | Access restricted by RBAC; redaction in any user-facing error; logged sanitized only; deletion/exporet support in firmware |
| **High-Sensitivity** | API keys, tokens, full system prompt | Never logged; never sent to client; `GEMINI_API_KEY` checked at runtime; simulated responses when absent; rotation via environment variable update |

## 6. Abuse Cases — Next to Use Cases
*For each feature, the foreseeable abuse case is documented alongside the use case. This is OWASP A06:2025 Insecure Design mitigation.*

| Feature | Use Case | Abuse Case | Prevention |
|---|---|---|---|
| **Chat API** | User gets LLM response to their prompt | Prompt injection → LLM outputs `<script>` → XSS on client | `sanitizeLLMOutput()`; validate systemInstruction; never pass user text into eval/shell/HTML |
| **Eval Run** | Batch evaluation of test cases | Massive test case array → DoS | Max 100 test cases; 100 req/15min rate limiter |
| **Fuzzing** | Adversarial prompt testing | Prompt reveals system prompt/API keys | System prompt never in context window; `sanitizeLLMOutput()` on all responses; API key check at runtime |
| **CI/CD Gate** | Pass/fail rate threshold check | Pass rate manipulation via webhookUrl param | `minPassRate`/`currentPassRate` validated (0-100); generic error responses |
| **File/Path Ops** (future) | Delete/move/overwrite | Path traversal beyond allowlisted root | See DATABASE_MODEL.md "Destructive Operations on Derived Paths" pattern when file ops added |

## 7. Secrets Management
- All secrets (`GEMINI_API_KEY`, API keys) come from **environment variables only**.
- `.env.example` is committed with placeholders (`GEMINI_API_KEY="MY_GEMINI_API_KEY"`); real `.env*` files are **gitignored**.
- Secrets are never committed to source code or git history.
- At runtime: if `GEMINI_API_KEY` is absent, the server returns **simulated responses** (no external LLM call).
- Rotation: update the environment variable value and redeploy; never edit source files to hardcode new values.
- A secret that reaches a remote is compromised the moment it lands: rotate first, then purge history.

## 8. Rate Limiting
- **Global limiter**: 100 requests per 15 minutes per IP (`express-rate-limit` middleware).
- **Auth endpoint limiter**: 10 attempts per 15 minutes per IP (stricter, same window).
- Both middleware return `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` headers.
- For multi-instance deployments, back limiter with a shared store (Redis recommended).
- Rate limit info included in `429` response body: `{ error: 'Too many requests, please try again later.' }`.

## 9. LLM Output Handling
*LLM output is untrusted input (OWASP LLM05:2025). Never into `eval`, `SQL`, `innerHTML`, a shell, or a file path.*

- Gemini API responses pass through `sanitizeLLMOutput()` before reaching the client.
- The function strips `<script>` blocks, removes all remaining HTML tags, and encodes special characters (`&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `'` → `&#x27;`, `\` → `&#x5C;`).
- System prompt is **not** a security boundary; permissions are enforced in code (RBAC, ownership checks).
- Other vendors (OpenAI, Anthropic, Custom) return simulated responses with no external call, reducing attack surface.
- Model output is validated against expected schemas before any downstream use.

## 9. LLM Output Handling
*LLM output is untrusted input (OWASP LLM05:2025). Never into `eval`, `SQL`, `innerHTML`, a shell, or a file path.*

- Gemini API responses pass through `sanitizeLLMOutput()` before reaching the client.
- The function strips `<script>` blocks, removes all remaining HTML tags, and encodes special characters (`&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `'` → `&#x27;`, `\` → `&#x5C;`).
- System prompt is **not** a security boundary; permissions are enforced in code (RBAC, ownership checks).
- Other vendors (OpenAI, Anthropic, Custom) return simulated responses with no external call, reducing attack surface.
- Model output is validated against expected schemas before any downstream use.

## 10. Rubric Management
*Custom evaluative criteria for LLM-as-a-judge scoring, enabling enterprise rubric authoring and rubric-based eval run scoring.*

- **Rubric model** (Firestore `rubrics` collection): Each rubric has a name, description, and weighted criteria with scoring levels. Owners can create, update, and delete their own rubrics; others can read.
- **Rubric-based eval scoring**: When an eval run references a rubricId, the `avgRubricScore` is computed via `computeRubricScore()` using the rubric's criteria instead of the default randomized scoring.
- **Rubric lifecycle**: Rubrics are CRUD-enabled via the EvalGateView UI; ownership determines edit permissions. Versioning tracks rubric changes.
- **Rubric evaluation**: Criteria may include accuracy, completeness, coherence, and safety. Weights determine the contribution of each criterion to the final rubric score.
- **Rubric visibility**: Public rubrics (read-only) can be shared across teams; private rubrics are owner-only.

## 11. Audit Logging — Security Events
*Per the Trace-First Design policy, every test runner adapter must emit structured JSON traces.*

Security events logged with structured JSON (timestamp, userEmail, action, resource, status):
- Auth success / failure (provider, uid, email)
- Validation rejection (endpoint, field, reason)
- Rate limit exceeded (IP, endpoint, limit type)
- LLM API error (model, vendor, error type)
- Firestore security rule denial (uid, document path, reason)
- CI/CD gate check (passRate, minPassRate, result)
- **Rubric lifecycle events** (creation, update, deletion, assignment to eval run)

Logs are written to `console.error`/`console.warn` with structured metadata. In production, forward to a log aggregation service (Cloud Logging, Datadog, etc.). No stack traces or internal error details are sent to clients.

## 11. Dependency & Supply Chain Hardening
- **Package manager**: `pnpm` with lockfile (`bun.lock` / `package-lock.json`).
- **Native audit**: `pnpm audit` runs against the committed lockfile before every release.
- **Critical/High findings**: triaged by reachability (runtime, build, test, deploy paths); fixes previewed via `pnpm audit fix --dry-run`; changelog reviewed; deferrals documented with reason and review date.
- **Forced remediation**: `npm audit fix --force` or equivalent **never applied automatically**; each fix read, tested, and documented.
- **New dependencies**: reviewed for ownership, maintenance age, release provenance, and transitive graph before committing. Registry signatures verified where supported; absence treated as signal to investigate, not automatic proof of compromise.
- **Competing lockfiles**: stopped on disagreement; single installation boundary enforced.

## 12. Personal Data & Privacy
*Data is classified, minimized to a stated purpose, and has a retention limit.*

- **Retention TTL**: `evalRuns` documents older than 90 days are candidates for pruning; `fuzzSessions` older than 30 days auto-archived.
- **Data-subject rights**: GDPR/CCPA export, correct, and delete paths designed in schema (userId-scoped queries; backups/caches/analytics copies also erasable).
- **Consent gates**: PII not sent to analytics/ad/LLM vendors without consent and data-processing agreement.
- **Collection purpose**: Every personal-data field has a stated purpose; "might be useful later" is not a purpose.
- **PII in telemetry**: Avoided; the observability-and-instrumentation skill makes the same point from the ops side.

## 13. Cross-Cutting Concerns
- **Error responses**: Generic to users (`'Internal server error during chat generation'`); internals to server logs only. No stack traces exposed.
- **Security headers**: Helmet middleware on every response (`X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`).
- **CORS**: Not configured with wildcard `*`; when needed, restricted to explicit origin list from configuration.
- **HTTPS**: All external communication over HTTPS; local development via `http://localhost`.
- **Cookies**: Session cookies `httpOnly`, `secure`, `sameSite: 'lax'` (CSRF defense; `'none'` sends cookie on cross-site requests, never used by default).
- **Output encoding**: Framework auto-escaping enabled; `innerHTML` never used with user-provided data in React components.
- **No `eval()`**: Prohibited in server and client code.
- **Destructive path operations**: When file/upload/overwrite features are added, follow the "Destructive operations on derived paths" pattern: resolved target must sit under allowlisted root, be at least one level below that root, and carry ownership evidence read before the operation.
