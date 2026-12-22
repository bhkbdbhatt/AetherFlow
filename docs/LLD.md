# AetherFlow AI — Low-Level Design (LLD)

[server.ts](../server.ts) serves the [Express API](../backend/api.ts) with Vite or built assets. [App](../src/App.tsx) requests `GET /api/workspace` to select local file authentication or Firebase sign-in. The [API client](../src/lib/api.ts) sends a bearer credential. `GET /api/session` verifies access and returns the role, model and configuration flags. Flags indicate configuration presence, not upstream availability.

## HTTP contract

Send JSON objects on POST. The API allows 100 requests per IP per 15 minutes per process. Invalid input, unauthenticated requests, missing privileges, unavailable records, conflicts and dependency failures return `{error:string}` with an appropriate non-2xx status. A 202 acknowledges persistence only.

| Route | Input | Result |
| --- | --- | --- |
| `GET /api/health` | Public | `status`, `timestamp`; process liveness only |
| `GET /api/session` | Authenticated user | Default vendor, model, configuration flags and `providers` list with vendor, model and configured flag |
| `POST /api/chat` | `message`, `systemInstruction`, optional `vendor` (`gemini`, `openai`, `anthropic`, `custom`) | `mode`, `vendor`, `model`, `text`; single message, server-selected model |
| `POST /api/fuzz/run` | `systemInstruction`, optional `vendor` | Provider, model and five independent turns with latency and verdict; manual review required |
| `POST /api/eval/run` | `{suite:{instruction,cases:[{prompt,expected}]},vendor?}` or `{}` | 202 `{id}` for a workspace check or, with an empty object, the configured release suite. |
| `POST /api/eval/replay` | `{runId}` | 202 `{id}` for a fresh evaluation of the original saved configuration |
| `GET /api/eval/runs` | Authenticated user | `{runs}`: newest 25 owned jobs, including state, configuration and available report |
| `POST /api/ci/trigger` | `{runId, version, type, summary}` | Verified preview with `id`, revision, suite fingerprint and CI run ID. No webhook URL is accepted as evidence. |
| `POST /api/releases/approve` | `{previewId, confirm:true}` | Recorded approval, or conflict for expired, duplicate or changed evidence |
| `GET /api/releases` | Authenticated user | Latest 25 approved public summaries, versions, revisions, CI IDs and approval times |

Live GET operations accept `viewer`, `engineer` and `admin`. Live POST operations require `engineer` or `admin`. Chat messages and instructions are limited to 10,000 characters. Versions use `vMAJOR.MINOR.PATCH`; type is `MAJOR`, `MINOR` or `PATCH`. Public summaries require 1–500 characters.

## Jobs and traces

[jobs.ts](../backend/jobs.ts) saves an immutable input snapshot for each job. `queued → running → complete` is the normal path. A transaction assigns a five-minute lease. Only its current holder can finalize. After two expired claims the next worker marks the job `interrupted`. A failed first report creates exactly one second job with `parentId` in the same transaction. Manual replay starts a new pair of attempts and may incur costs. Avoid blindly resubmitting a timed-out POST; check history first.

[evidence.ts](../backend/evidence.ts) fingerprints the instruction, probes, expected answers, generation settings and scoring version. Each turn records prompt, expected answer, response, elapsed milliseconds, tool calls (empty for this suite) and `pass`, `fail` or `error`. Only expected responses are retained verbatim. Errors and mismatches are redacted. A provider error blocks approval. Chat and manual safety probes are separate from this release suite.

[release.ts](../backend/release.ts) compares the stored report to the current configuration and verifies GitHub's latest push workflow for the exact SHA. The [CLI](../backend/gate.ts) repeats these checks before deployment. A successful deployment check exits 0; a block exits 1.

## Storage and trust

Workspace jobs use a reserved `workspace` revision. Only jobs created from the server-selected suite and candidate SHA qualify for release. The authenticated local owner has admin rights within a private database. Hosted servers always require provisioned Firebase roles. Neither credentials nor records transfer between workspaces.

The original public simulation endpoints return HTTP 404. Check `/api/health` for process liveness and `pnpm eval:smoke` for authenticated API and storage regression tests.

See the [HLD](HLD.md) and [production checklist](PRODUCTION.md).
