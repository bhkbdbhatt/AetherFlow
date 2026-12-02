# AetherFlow AI — Conversational AI Testing & Continuous Platform

AetherFlow AI is a platform-agnostic, production-grade conversational AI evaluation, multi-turn simulation, red-teaming, and release platform designed to run across any cloud provider (AWS, GCP, Azure, On-Premise) and integrate with any CI/CD pipeline (GitHub Actions, GitLab CI, Jenkins).

---

## Key Platform Capabilities

- **Platform-Agnostic Multi-Vendor LLM Gateway**: Seamlessly benchmark and test models across Google Gemini, OpenAI GPT-4o, Anthropic Claude, and custom webhook endpoints.
- **No-Code Business Studio**: Empower non-technical business users (marketers, support leads, legal compliance officers) to build and test AI assistants using plain English templates.
- **QA & Red-Team Eval Gate**: Measure Braintrust and LangSmith metrics including semantic similarity, hallucination rate, token efficiency, and rubric scoring.
- **Adversarial Fuzzing Agent**: Automatically simulate multi-turn prompt injections, jailbreak attempts, and PII extraction against agent system instructions.
- **Automated CI/CD Gating**: Enforce minimum passing thresholds and block production releases via webhooks and pipeline check runs.

---

## Prerequisites

- **Node.js**: Version 22.x or higher (`node -v`)
- **npm**: Version 10.x or higher (`npm -v`)

---

## Local Instance Setup Guide

### 1. Clone & Navigate to Project Root
```bash
git clone https://github.com/bhkbdbhatt/AetherFlow.git
cd AetherFlow
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` (or create a new `.env` file) in the project root:
```env
PORT=3000
GEMINI_API_KEY=your_llm_provider_api_key_here
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available NPM Scripts

- `npm run dev`: Starts the Express backend proxy server and Vite development middleware on port 3000.
- `npm run build`: Bundles the React frontend for production deployment into `dist/`.
- `npm run preview`: Previews the production bundle locally.
- `npm run lint`: Runs TypeScript typechecking (`tsc --noEmit`).
