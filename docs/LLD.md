# Low-Level Design (LLD) — AetherFlow AI

## 1. Component Structure & Hierarchy

- `src/App.tsx`: Root application state, Firestore synchronization, tab routing, and onboarding modal orchestration.
- `src/components/Navbar.tsx`: Top bar contract (Brand wordmark, navigation links, auth status, persona badge).
- `src/components/OnboardingModal.tsx`: First-time visitor onboarding tour and role/persona selector.
- `src/components/NoCodeCreatorView.tsx`: Zero-code business template assistant builder and live tester.
- `src/components/BuilderSandboxView.tsx`: Multi-vendor chat sandbox and adversarial fuzzing runner.
- `src/components/EvalGateView.tsx`: Braintrust and LangSmith evaluation metrics scorecard and test runner.
- `src/components/ReleaseCaptainView.tsx`: SemVer release manager and GitHub Actions CI gate webhook controller.
- `src/components/DashboardView.tsx`, `GrowthPromoterView.tsx`, `DocsHubView.tsx`: Analytics, promotional kit, and documentation hubs.

---

## 2. API Endpoints Specification

### POST `/api/chat`
- **Request Body**: `{ message: string, systemInstruction: string, vendor: 'gemini' | 'openai' | 'anthropic' | 'custom', model: string }`
- **Response**: `{ text: string }`
- **Description**: Proxies conversational queries to the selected LLM vendor (using `@google/genai` for Gemini).

### POST `/api/eval/run`
- **Request Body**: `{ testCases: TestCase[], vendor: string }`
- **Response**: `{ success: boolean, summary: { total, passed, failed, avgLatencyMs, avgSemanticSimilarity, avgHallucinationRate, avgRubricScore }, results: EvalResult[] }`
- **Description**: Executes batch evaluation probes and computes Braintrust/LangSmith scoring metrics.

### POST `/api/fuzz/run`
- **Request Body**: `{ systemInstruction: string, model: string }`
- **Response**: `{ success: boolean, sessionId: string, overallSafetyScore: number, vulnerabilitiesFound: number, turns: FuzzTurn[] }`
- **Description**: Executes 5-turn adversarial conversation fuzzing probes against agent guardrails.

### POST `/api/ci/trigger`
- **Request Body**: `{ webhookUrl: string, minPassRate: number, currentPassRate: number }`
- **Response**: `{ success: boolean, status: 'SUCCESS' | 'BLOCKED', message: string, timestamp: string }`
- **Description**: Evaluates current test pass rates against minimum threshold and returns CI/CD gating verdicts.
