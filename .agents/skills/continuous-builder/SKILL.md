---
name: continuous-builder
description: Continuously develops, tests, and self-heals features for the conversational AI platform in Google AI Studio. Use when building new adapters, evaluators, UI views, or fixing bugs.
---

## Execution Loop
1. **Inspect Context:** Read architecture docs and inspect existing schemas before creating files.
2. **Implement Incrementally:**
   - Define strict TypeScript interfaces and error handling.
   - Implement target components, services, or server endpoints.
3. **Self-Test & Heal (Max 3 Retries):**
   - Run `pnpm lint` and `npm run build`.
   - If any check fails, read the stack trace, patch the root cause, and re-run.
4. **Document:** Keep architecture and release notes synchronized under `docs/RELEASE_NOTES.md`.
