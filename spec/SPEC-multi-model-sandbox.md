# Spec: Multi-Model Sandbox Environment — V1

## Objective
Extend AetherFlow's sandbox environment to support arbitrary custom AI models beyond just Gemini, enabling evaluation, simulation, and red-teaming across multiple providers with consistent testing.

## Tech Stack
- Framework: React + TypeScript (existing project)
- Language: TypeScript (strict, zero `any`)
- Key dependencies: @google/genai ^2.4.0, express ^4.21.2, firebase ^13.4.0 / firebase-admin ^14.7.0, react ^19.0.1, vite ^8.3.0

## Commands
| Purpose | Command |
|---|---|
| Build | `pnpm build` |
| Test (smoke eval suite) | `pnpm eval:smoke` |
| Lint (typecheck) | `pnpm lint` |

## Project Structure
- src/ → Application source code
- src/components/ → React components
- src/lib/ → Shared utilities and logic
- src/lib/types.ts → Type definitions
- src/lib/databaseService.ts → Firestore CRUD operations
- src/lib/api.ts → Express API routes
- src/lib/provider-translations.ts → Translation layer implementations
- src/services/ → Business logic and workers
- src/services/worker.ts → Evaluation worker
- server.ts → Express server entry point
- tests/ → Unit and integration tests
- docs/ → Documentation

## Code Style
- 2-space indentation
- Single quotes for strings
- Semicolons at end of statements

## Testing Strategy
- Unit tests for translation functions, schema validation, Firestore CRUD
- Integration tests for API end-to-end flow
- Smoke test command: `pnpm eval:smoke`

## Success Criteria
- Schema defined in src/lib/types.ts with fields: model, system_instruction, user_prompt, expected_assertion, severity
- Does NOT include provider-specific fields
- Translation interfaces in src/lib/provider-translations.ts
- Gemini translation produces correct generateContent params
- OpenAI translation produces correct chat/completions params
- Firestore CRUD operations work
- Build passes: `pnpm build` exits 0
- Lint passes: `pnpm lint` exits 0