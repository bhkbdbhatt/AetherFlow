# AetherFlow AI — Low-Level Design (LLD)

[server.ts](../server.ts) serves the [Express API](../backend/api.ts) alongside Vite in development or built assets in production. [App](../src/App.tsx) selects demo views or the [production workspace](../src/components/ProductionView.tsx). Changing account or mode remounts the workspace. The [API client](../src/lib/api.ts) adds a Firebase bearer token to live requests.

## HTTP contract

Send JSON objects on POST. The API allows 100 requests per IP per 15 minutes per process. Invalid input, unauthenticated requests, missing privileges, unavailable records, conflicts and dependency failures return `{error:string}` with an appropriate non-2xx status. A 202 acknowledges persistence only.

| Route | Input | Result |
| --- | --- | --- |
| `GET /api/health` | Public | `status`, `timestamp`; process liveness only |
| `POST /api/chat` | `message`, optional `systemInstruction`, optional `vendor: "gemini"` | `mode`, `model`, `text`; single message, server-selected model |
| `POST /api/fuzz/run` | `systemInstruction` | Five independent turns, latency, error or unassessed verdict, null live safety score; manual review required |
| `POST /api/eval/run` | `{}` | 202 `{id}` for the deployed suite. Supplied scores or cases are rejected. |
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

## Demo compatibility

The original public handlers moved under `/api/demo/`. Chat, fuzz and evaluation respond with fixtures. Batch input is `{testCases:[{id:"example"}]}` with at most 100 entries. The simulated gate takes numeric `minPassRate` and `currentPassRate` in `[0,100]`. Equality passes. These endpoints create no durable approval.

```powershell
$api = 'http://localhost:3000/api'
Invoke-RestMethod "$api/health"
$json = @{ Method = 'Post'; ContentType = 'application/json' }
$run = Invoke-RestMethod "$api/demo/eval/run" @json -Body '{"testCases":[{"id":"case-1"}]}'
if ($run.results.Count -ne 1) { throw 'Unexpected count' }
$gate = Invoke-RestMethod "$api/demo/ci/trigger" @json -Body '{"minPassRate":95,"currentPassRate":94.9}'
if ($gate.status -ne 'BLOCKED') { throw 'Unexpected decision' }
```

See the [HLD](HLD.md) and [production checklist](PRODUCTION.md).
