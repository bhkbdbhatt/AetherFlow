import { ProjectDocument } from '../types';

export const INITIAL_DOCUMENTS: ProjectDocument[] = [
  {
    id: 'prd',
    title: 'Product Requirements (PRD)',
    filename: 'PRD.md',
    content: `# Product Requirements Document (PRD) — AetherFlow AI

## 1. Executive Summary
AetherFlow AI is a unified conversational AI testing, continuous building, release management, and promotion platform designed for teams developing and deploying AI agents using Google Gemini (Gemini 4 Hydrogen/Neon) and multi-vendor LLM ecosystems.

## 2. Product Goals & Objectives
- **Continuous Reliability:** Provide automated evaluation gates for RAG grounding and prompt injection.
- **Multi-Vendor Support:** Enable side-by-side agent testing across Google Gemini, OpenAI GPT-4o, Anthropic Claude 3.5 Sonnet, and custom endpoints.
- **Release Orchestration:** Automate semantic versioning (SemVer), changelog generation, and GitHub Actions CI workflow gating.
- **Security & RBAC:** Enforce secure-by-default Firestore rules and role-based access control (Admin, Engineer, Viewer).

## 3. Core Features & Capabilities
1. **Continuous Builder & Agent Sandbox:** Live prompt testing with customizable system instructions and multi-vendor model selection.
2. **QA Eval Gate:** Automated test probe runner with structured trace logs, latency metrics, and failure detection.
3. **Release Captain:** Automated changelog management, semantic version tagging, and CI workflow templates.
4. **Growth Promoter:** Instant generation of DEV.to technical articles, GitHub release notes, and social media announcements.
5. **Test Automation Service:** Background monitoring service that polls Firestore for test regressions and triggers automated re-runs.`,
  },
  {
    id: 'brd',
    title: 'Business Requirements (BRD)',
    filename: 'BRD.md',
    content: `# Business Requirements Document (BRD) — AetherFlow AI

## 1. Business Vision
As organizations adopt conversational AI for mission-critical workflows, the risk of ungrounded hallucinations, prompt injection vulnerabilities, and unverified releases creates substantial enterprise exposure. AetherFlow AI establishes rigorous compliance, security gating, and release governance.

## 2. Target Stakeholders & Personas
- **AI Engineers & Developers:** Require rapid agent prototyping, multi-vendor testing, and robust prompt debugging.
- **QA & Security Leads:** Require automated evaluation suites, prompt injection red-teaming, and regression detection.
- **Product Managers & Release Captains:** Require semantic versioning, automated changelogs, and one-click developer marketing kits.

## 3. Business Value & ROI
- **Reduced Time-to-Market:** Accelerates agent release cycles by 60% through automated CI evaluation gates.
- **Risk Mitigation:** Prevents critical security leaks, PII exfiltration, and hallucinations before production deployment.
- **Unified Workflow:** Eliminates fragmented toolchains by combining testing, versioning, and developer promotion into a single platform.`,
  },
  {
    id: 'frd',
    title: 'Functional Requirements (FRD)',
    filename: 'FRD.md',
    content: `# Functional Requirements Document (FRD) — AetherFlow AI

## 1. User Authentication & Authorization (RBAC)
- **FR-1.1:** The platform shall support SSO sign-in via Google, GitHub, Microsoft, Apple, and Email/Password using Firebase Auth.
- **FR-1.2:** The platform shall assign and store user RBAC roles (\`admin\`, \`engineer\`, \`viewer\`) in Firestore (\`users/{uid}\`).
- **FR-1.3:** The platform shall restrict destructive actions (such as publishing semantic releases or editing guardrails) to users with \`admin\` or \`engineer\` roles.

## 2. Multi-Vendor Agent Playground
- **FR-2.1:** The platform shall provide a chat sandbox allowing users to query Google Gemini, OpenAI GPT-4o, Anthropic Claude, and custom webhooks.
- **FR-2.2:** The platform shall route all Gemini API calls securely through server-side Express proxy endpoints using \`@google/genai\`.

## 3. Automated QA Eval Gate
- **FR-3.1:** The platform shall maintain pre-loaded RAG grounding and prompt-injection test probes.
- **FR-3.2:** The platform shall execute evaluation runs and persist structured metrics (\`evalRuns\`) to Firestore.
- **FR-3.3:** The \`TestAutomationService\` shall periodically poll Firestore eval runs and trigger automated re-runs upon detecting high-priority regressions.

## 4. Semantic Releases & Growth Promoter
- **FR-4.1:** The platform shall calculate semantic version bumps (MAJOR, MINOR, PATCH) and curate release changelogs.
- **FR-4.2:** The platform shall generate multi-channel marketing kits (DEV.to articles, GitHub release notes, X threads, LinkedIn posts).`,
  },
  {
    id: 'architecture',
    title: 'System Architecture',
    filename: 'ARCHITECTURE.md',
    content: `# System Architecture Document — AetherFlow AI

## 1. Architectural Overview
AetherFlow AI is a full-stack web application built on React, TypeScript, Tailwind CSS, Vite, Express, and Firebase (Firestore & Auth).

## 2. Component Stack
- **Frontend (Client):** React 19 SPA, Tailwind CSS v4, Recharts telemetry visualizations, Lucide icons.
- **Backend (Server):** Node.js Express server running with Vite middleware in development (\`server.ts\`).
- **AI Integration:** Official \`@google/genai\` SDK using \`gemini-4-hydrogen\` with server-side API key isolation.
- **Data & Auth Layer:** Firebase Firestore (document persistence for eval runs, test cases, changelogs, and users) and Firebase Auth (Google, GitHub, Microsoft, Apple, Email).

## 3. Security & Data Flow
1. All API keys (\`GEMINI_API_KEY\`) remain strictly server-side in environment variables.
2. Firestore security rules enforce authenticated read/write operations and role-based permissions.
3. Automated test automation workers continuously monitor system telemetry and flag regressions.`,
  },
];
