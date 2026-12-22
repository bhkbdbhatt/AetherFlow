# AetherFlow AI — Conversational AI Testing & Continuous Platform

AetherFlow AI is a React and Express workspace for testing conversational assistants, reviewing sample evaluations and preparing releases.

## Documentation

- **System design:** [High-level design](docs/HLD.md) · [Low-level design and API checks](docs/LLD.md) · [Production setup](docs/PRODUCTION.md)
- **Requirements:** [Business](docs/BRD.md) · [Product](docs/PRD.md) · [Functional acceptance checks](docs/FRD.md)
- **Reference:** [Security architecture](docs/ARCHITECTURE.md) · [Database model](docs/DATABASE_MODEL.md) · [Roadmap](docs/FUTURE_PLANS.md)

---

## Key Platform Capabilities

- **Chat sandbox:** Demo mode simulates vendors. Production requires a provisioned Firebase account and a configured Gemini model.
- **No-Code Business Studio**: Empower non-technical business users (marketers, support leads, legal compliance officers) to build and test AI assistants using plain English templates.
- **QA Eval Gate:** Run a server-defined Gemini suite, inspect redacted traces and replay saved cases. Demo scorecards are simulated.
- **Safety review:** Inspect five independent probes. Live responses require manual assessment.
- **Release approval:** Verify a candidate against saved evidence and GitHub Actions, preview the changelog and record approval. Use `pnpm release:check` before deployment.

---

## Prerequisites

- **Node.js**: Version 22.x or higher (`node -v`)
- **pnpm**: Version 12 (tested with Node 24)

---

## Local Instance Setup Guide

### 1. Clone & Navigate to Project Root
```bash
git clone https://github.com/bhkbdbhatt/AetherFlow.git
cd AetherFlow
```

### 2. Install Dependencies
```bash
pnpm install --frozen-lockfile
```

### 3. Configure Environment Variables
Demo evaluations and chat require no credentials. For live requests follow [Production setup](docs/PRODUCTION.md).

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
- `pnpm eval:smoke`: Runs the offline API and evaluation tests.
- `pnpm test:firestore`: Tests authorization, concurrency and approval with a local Firestore emulator.
- `pnpm start`: Serves the built frontend and Express API. Run `pnpm worker` separately for live evaluation jobs.
