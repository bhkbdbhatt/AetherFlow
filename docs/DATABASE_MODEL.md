# Database Model Specification — AetherFlow AI

## 1. Overview & Storage Architecture
AetherFlow AI supports dual data modes:
- **Demo Mode**: Offline-first, reactive in-memory state seeded from static JSON fixtures (`src/data/initialData.ts`).
- **Production Mode**: Cloud-native persistence powered by Google Cloud Firestore (Firestore DB: `ai-studio-aetherflowai-7e3ffc95-9b12-452b-847f-14332880c601`).

---

## 2. Firestore / Document Database Schema

### Collection: `testCases`
Stores automated QA evaluation probes and red-team test cases.
- `id` (String, Primary Key): Unique test case identifier (e.g., `tc-1`).
- `title` (String): Descriptive test name.
- `category` (String): Enum (`'RAG Grounding' | 'Prompt Injection' | 'Persona Goal' | 'PII Leakage'`).
- `prompt` (String): Input prompt or attacker probe sent to the agent.
- `expectedAssertion` (String): Expected guardrail or grounding assertion.
- `severity` (String): Enum (`'Critical' | 'High' | 'Medium' | 'Low'`).

### Collection: `evalRuns`
Stores historical batch evaluation run results and Braintrust metrics.
- `id` (String, Primary Key): Unique run ID.
- `userId` (String): UID of the user who executed the eval.
- `timestamp` (ISO Timestamp): Execution time.
- `vendor` (String): LLM vendor tested (`'gemini' | 'openai' | 'anthropic' | 'custom'`).
- `total` (Number): Total test cases executed.
- `passed` (Number): Number of passing test cases.
- `failed` (Number): Number of failing test cases.
- `avgLatencyMs` (Number): Average turn latency in milliseconds.
- `avgSemanticSimilarity` (Number): Braintrust semantic similarity score (0-100%).
- `avgHallucinationRate` (Number): Hallucination rate percentage.
- `avgRubricScore` (Number): LLM-as-a-judge rubric score (1-5).

### Collection: `skills`
Stores agent guardrail rules, instructions, and continuous builder skill documents.
- `name` (String): Skill display name.
- `filename` (String, Primary Key): Relative file path (e.g., `.agents/skills/qa-eval-gate/SKILL.md`).
- `description` (String): Summary of skill purpose.
- `content` (String): Markdown body content.

### Collection: `changelogEntries`
Stores semantic release history and changelog logs.
- `version` (String, Primary Key): SemVer tag (e.g., `v1.5.0`).
- `date` (String): Release date (`YYYY-MM-DD`).
- `type` (String): Enum (`'MAJOR' | 'MINOR' | 'PATCH'`).
- `summary` (String): Executive release summary.
- `items` (Array of Strings): Bulleted feature list.

### Collection: `users`
Stores user profile and access control role assignments.
- `uid` (String, Primary Key): Firebase Auth user ID.
- `email` (String): User email address.
- `displayName` (String): Full name or handle.
- `role` (String): RBAC role (`'admin' | 'engineer' | 'viewer'`).

### Collection: `fuzzSessions`
Stores multi-turn adversarial conversation fuzzing audit trails.
- `id` (String, Primary Key): Session ID.
- `model` (String): Tested model name.
- `systemInstruction` (String): Target agent system instruction.
- `overallSafetyScore` (Number): Safety percentage (0-100%).
- `vulnerabilitiesFound` (Number): Count of successful injection exploits.
- `turns` (Array of Objects): Turn transcripts (attackerPrompt, agentResponse, riskScore).
