# AetherFlow AI — Conversational AI Testing & Continuous Platform

AetherFlow AI is a React and Express workspace for testing conversational assistants, evaluating real model responses and preparing releases.

## Documentation

- **System design:** [High-level design](docs/HLD.md) · [Low-level design and API checks](docs/LLD.md) · [Production setup](docs/PRODUCTION.md)
- **Requirements:** [Business](docs/BRD.md) · [Product](docs/PRD.md) · [Functional acceptance checks](docs/FRD.md)
- **Reference:** [Security architecture](docs/ARCHITECTURE.md) · [Database model](docs/DATABASE_MODEL.md) · [Roadmap](docs/FUTURE_PLANS.md)

---

## Key Platform Capabilities

- **Chat sandbox:** Choose Google Gemini, OpenAI, Anthropic or an OpenAI-compatible service such as Ollama.
- **No-Code Business Studio**: Empower non-technical business users (marketers, support leads, legal compliance officers) to build and test AI assistants using plain English templates.
- **QA Eval Gate:** Enter your own questions and expected answers, inspect redacted traces and replay saved cases. Release approval requires a separate server-defined suite.
- **Safety review:** Inspect five independent probes. Live responses require manual assessment.
- **Release approval:** Verify a candidate against saved evidence and GitHub Actions, preview the changelog and record approval. Use `pnpm release:check` before deployment.

---

## Prerequisites

- **Node.js**: Version 24 (`node -v`), including `node:sqlite`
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
Configure one or more providers in the server `.env` using [`.env.example`](.env.example). Set `AI_PROVIDER` to your preferred default. This also selects the release provider.

| `AI_PROVIDER` | Settings |
| --- | --- |
| `gemini` (default) | `GEMINI_API_KEY`; `GEMINI_MODEL` defaults to `gemini-4-hydrogen` |
| `openai` | `OPENAI_API_KEY`, `OPENAI_MODEL` (Chat Completions model) |
| `anthropic` | `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` (Messages model) |
| `custom` | `CUSTOM_BASE_URL`, `CUSTOM_MODEL`, optionally `CUSTOM_API_KEY` |

Use a model ID available to your account. Restart the server after changes. Choose **Workspace provider** to switch between configured models for chat, probes and new workspace checks. Provider requests may incur charges. Keep secrets on the server. See [provider setup](docs/PRODUCTION.md#ai-providers) for Ollama and hosted workers.

### 4. Start the frontend and API together

**One terminal and one port are enough locally.** [Express](server.ts) serves React at `/` and the API at `/api/*`. During development, Vite runs inside Express. Start both with:

```bash
pnpm dev
```
Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Select the generated `workspace.key` file from your home directory's `.aetherflow` folder. Its location is printed at startup. The server only accepts local connections. The browser keeps the credential in memory until you lock or reload.

Check [http://127.0.0.1:3000/api/health](http://127.0.0.1:3000/api/health) for `"status": "ok"`. This checks the HTTP server only. You do not need a separate Vite server on port `5173`.

**`EADDRINUSE` on port 3000:** `pnpm local` and `pnpm dev` each start the entire local app. Run only one at a time. To switch, press `Ctrl+C` in the terminal running the first server before starting the other.

If another application needs port `3000`, set `PORT=3100` in `.env` and restart. Open `http://127.0.0.1:3100` for the app and `http://127.0.0.1:3100/api/health` for the health check. The frontend uses relative API paths, so both move together. Use `127.0.0.1` locally because the workspace validates the request host.

The local worker starts automatically. History and approvals persist in `~/.aetherflow/workspace.sqlite`. Keep this directory private. To rotate access, stop the server and move `workspace.key` out of the folder before restarting. Leave the SQLite file in place. For Firebase and GitHub Actions follow [Production setup](docs/PRODUCTION.md).

---

## Available NPM Scripts

- `npm run dev`: Starts the Express backend proxy server and Vite development middleware on port 3000.
- `npm run build`: Bundles the React frontend for production deployment into `dist/`.
- `pnpm local`: Serves the built frontend, authenticated local API and worker. Vite preview alone lacks the API.
- `npm run lint`: Runs TypeScript typechecking (`tsc --noEmit`).
- `pnpm eval:smoke`: Runs the offline API and evaluation tests.
- `pnpm test:firestore`: Tests authorization, concurrency and approval with a local Firestore emulator.
- `pnpm start`: Serves the built frontend and hosted Express API. Run `pnpm worker` separately. `pnpm dev:hosted` enables Vite for Firebase development.
