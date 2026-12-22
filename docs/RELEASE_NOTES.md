# AetherFlow AI — Unreleased changes

- Choose Gemini, OpenAI, Anthropic or an OpenAI-compatible endpoint for chat, probes and workspace evaluations. Set `AI_PROVIDER` for release checks. Upgrade hosted workers before enabling new providers. See [provider setup](PRODUCTION.md#ai-providers).

- The local workspace uses a private key file, SQLite and an embedded worker. Hosted deployments use Firebase custom claims, Firestore and a separate worker.
- A failed run schedules one retry. The review screen exposes redacted turn traces and allows manual replay.
- Release Captain checks GitHub Actions, saves a private preview and requires explicit approval. Growth Promoter drafts copy from the latest approved entry. Deployment pipelines can require `pnpm release:check`.
- **Migration:** Removed the demo switch, public fixture routes and preloaded results. Existing browser mode preferences are ignored. Legacy summaries cannot authorize releases.
- **Operator action:** Set the provider key and follow [production setup](PRODUCTION.md). QA accepts user-entered checks. Only a server-configured suite can authorize a candidate.
