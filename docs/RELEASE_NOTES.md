# AetherFlow AI — Unreleased changes

- Production mode uses authenticated APIs, a fixed Gemini reference suite, durable Firestore jobs and a separate worker. Browser polling no longer initiates evaluations.
- A failed run schedules one retry. The review screen exposes redacted turn traces and allows manual replay.
- Release Captain checks GitHub Actions, saves a private preview and requires explicit approval. Growth Promoter drafts copy from the latest approved entry. Deployment pipelines can require `pnpm release:check`.
- **Migration:** Public simulated calls moved to `/api/demo/*`. Live operations require provisioned custom claims. Legacy profile roles and `evalRuns` summaries cannot authorize releases.
- **Operator action:** Follow [production setup](PRODUCTION.md) before enabling live use. The reference checks exercise the bundled returns assistant. Adapt the versioned suite before using it to assess another assistant.
