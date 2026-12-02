# High-Level Design (HLD) — AetherFlow AI

## 1. Architecture Overview

AetherFlow AI follows a modern full-stack single-page application (SPA) architecture combined with a Node.js Express proxy and runner backend. It bridges developer LLM sandboxes with enterprise QA gating, continuous release tracking, and business no-code interfaces.

```
┌─────────────────────────────────────────────────────────────┐
│                       Client Tier                           │
│   (React SPA + Tailwind CSS + Lucide Icons + Recharts)      │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
               ▼                              ▼
┌──────────────────────────────┐    ┌─────────────────────────┐
│     Firebase Firestore       │    │   Express API Server    │
│  (Persistent State & Auth)   │    │  (Node.js + @google/genai)│
└──────────────────────────────┘    └─────────────┬───────────┘
                                                  │
                                                  ▼
                                    ┌─────────────────────────┐
                                    │   Google Gemini API     │
                                    │ (Gemini 4 Hydrogen / Neon)│
                                    └─────────────────────────┘
```

---

## 2. Core Subsystems

1. **No-Code Business Studio**: Enables non-technical business users to configure and test AI assistants using plain English templates without writing code.
2. **Multi-Vendor Continuous Builder**: Provides multi-vendor chat sandboxes (Gemini, OpenAI, Anthropic, Custom Webhooks) with live system instruction tuning.
3. **QA & Red-Team Eval Gate**: Runs batch test cases measuring Braintrust and LangSmith metrics (semantic similarity, hallucination rate, token efficiency, rubric scores).
4. **Adversarial Fuzzing Agent**: Automatically simulates multi-turn prompt injections and jailbreak attacks against agent system instructions.
5. **Release Captain & CI/CD Gating**: Manages semantic versioning, changelog curation, and automated GitHub Actions webhook check runs.
