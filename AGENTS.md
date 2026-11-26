# AGENTS.md — AetherFlow AI Agent Operating System

## Project Overview
Full-stack conversational AI evaluation, multi-turn simulation, red-teaming, and release platform built for Google AI Studio, Cloud Run, and GitHub CI/CD.

## Tech Stack & Standards
- **Frontend:** React + strict TypeScript (zero `any`, explicit cleanup of subscriptions/timers/listeners to prevent memory leaks).
- **Backend / Runner:** Node.js (Express) using official `@google/genai` SDK (Gemini 4 Hydrogen / Neon).
- **Default Models:** Use current Gemini 4 series models; verify model IDs against official documentation before hardcoding.

## Mandatory Verification Commands
- Install: `pnpm install`
- Typecheck & Lint: `pnpm lint`
- Build Verification: `npm run build`
- Eval Suite Gate: `pnpm eval:smoke`

## Non-Negotiable Rules
1. **Verify Before Done:** Never mark a task complete until `lint`, `typecheck`, and `build` exit `0`.
2. **No Hardcoded Secrets:** Read all API keys (`GEMINI_API_KEY`, Firebase config) from environment variables or server configuration files. Never expose secrets to client code.
3. **Trace-First Design:** Every test runner adapter must emit structured JSON traces (turn logs, latency, tool calls, assertion verdicts).
4. **Skill Routing:** Load the matching skill in `.agents/skills/` before executing feature planning, implementation, release, or promotion tasks.
5. **Human Approval Gate:** Never push directly to `main` or publish external social posts without generating a preview artifact and passing CI gates.
