# Functional Requirements Document (FRD) — AetherFlow AI

## 1. User Authentication & Authorization (RBAC)
- **FR-1.1:** The platform shall support SSO sign-in via Google, GitHub, Microsoft, Apple, and Email/Password using Firebase Auth.
- **FR-1.2:** The platform shall assign and store user RBAC roles (`admin`, `engineer`, `viewer`) in Firestore (`users/{uid}`).
- **FR-1.3:** The platform shall restrict destructive actions (such as publishing semantic releases or editing guardrails) to users with `admin` or `engineer` roles.

## 2. Multi-Vendor Agent Playground
- **FR-2.1:** The platform shall provide a chat sandbox allowing users to query Google Gemini, OpenAI GPT-4o, Anthropic Claude, and custom webhooks.
- **FR-2.2:** The platform shall route all Gemini API calls securely through server-side Express proxy endpoints using `@google/genai`.

## 3. Automated QA Eval Gate
- **FR-3.1:** The platform shall maintain pre-loaded RAG grounding and prompt-injection test probes.
- **FR-3.2:** The platform shall execute evaluation runs and persist structured metrics (`evalRuns`) to Firestore.
- **FR-3.3:** The `TestAutomationService` shall periodically poll Firestore eval runs and trigger automated re-runs upon detecting high-priority regressions.

## 4. Semantic Releases & Growth Promoter
- **FR-4.1:** The platform shall calculate semantic version bumps (MAJOR, MINOR, PATCH) and curate release changelogs.
- **FR-4.2:** The platform shall generate multi-channel marketing kits (DEV.to articles, GitHub release notes, X threads, LinkedIn posts).
