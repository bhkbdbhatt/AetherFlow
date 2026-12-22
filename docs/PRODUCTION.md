# Production setup

## Ports and processes

The React frontend and Express API share one HTTP listener (`PORT`, default `3000`). Choose one row for your environment. Build with `npm run build` before using either built-app command.

| Environment | Web process: frontend and `/api/*` | Evaluation worker |
| --- | --- | --- |
| Local development | `pnpm dev` | Included |
| Local built app | `pnpm local` | Included |
| Hosted development | `pnpm dev:hosted` | `pnpm worker` in another terminal |
| Hosted built app | `pnpm start` | `pnpm worker` as a separate process |

The hosted worker reads the Firestore queue and opens no HTTP port. It can run even when the web process already occupies port `3000`. A hosted UI can load and `/api/health` can return `ok` while evaluations remain queued if the worker is stopped.

For hosted deployments behind a reverse proxy, route `/` and `/api/*` to the same web service and preserve the `/api` prefix. For example, public HTTPS on port `443` can forward to internal port `3000`. The browser uses one origin. Local workspaces accept only direct requests to `127.0.0.1` on the configured port.

## Single-user local workspace

With Node 24, run `pnpm install --frozen-lockfile`, configure an AI provider below, and start `pnpm dev` or `npm run build` followed by `pnpm local`. Open the `127.0.0.1` URL printed by the server and select the generated `workspace.key`. The server binds exclusively to IPv4 loopback. Do not proxy this endpoint or expose the key. Local access grants administrative rights over that workspace.

The embedded worker and SQLite database use `~/.aetherflow`. Local jobs are retained for 30 days, previews for 15 minutes; expired records are removed during worker scans. Keep the directory private with normal OS account permissions and disk encryption. The key authenticates access to the server; it does not encrypt the database. The browser holds it only in memory. To rotate it, stop the process and move the key out of that directory before restarting.

No Firebase credentials are required locally. Use `pnpm exec tsx backend/gate.ts --local` to verify an approval in the same workspace. Hosted deployments never trust a local approval. `pnpm start` and `pnpm dev:hosted` require Firebase.

## AI providers

Set `AI_PROVIDER=gemini`, `openai`, `anthropic` or `custom`. Each provider has one server-configured model. The workspace selector shows configuration status; the first request tests access. Requests never switch vendors on error. Enable only destinations authorized to receive your users' instructions and questions.

For local Ollama, start Ollama, run `ollama list`, and use the exact installed model name in `.env`:

```dotenv
AI_PROVIDER=custom
CUSTOM_BASE_URL=http://127.0.0.1:11434/v1
CUSTOM_MODEL=<installed model name>
```

The server appends `/chat/completions` to the API root. Use HTTPS except on loopback. Embedded credentials, query strings, fragments and redirects are unsupported. The endpoint must return a complete non-streaming text choice with `finish_reason: "stop"` within 20 seconds. Set `CUSTOM_API_KEY` only if the endpoint needs bearer authentication. In hosted environments loopback refers to the individual service container.

Stop older workers before accepting multi-provider jobs. Deploy the same version and settings on the API and workers. Restart both after changes. Replays and retries use the original vendor and model; changing the custom URL blocks replay to the new destination. Older runs are treated as Gemini. Release checks always use `AI_PROVIDER` (default `gemini`). Supply the same vendor, model and any custom base URL to the deployment checker; it needs no provider API key.

## Evaluation input

QA Eval Gate accepts 1–10 checks with an instruction (up to 10,000 characters) and `prompt` and `expected` strings (up to 2,000 characters each). Comparisons are case-sensitive and trim leading and trailing whitespace. These inputs persist with the run. Avoid secrets and private data. Workspace checks always use the reserved revision `workspace`.

For release checks provide `EVAL_SUITE_PATH`, pointing to an operator-controlled JSON file outside public web roots. Its root object must contain `instruction` and a `cases` array of objects with `prompt`, `expected`, and optionally `category`. Use your actual acceptance criteria. Protect edits to this file and use identical content on the API and deployment checker. Set `CANDIDATE_SHA` to the tested revision. The approval policy requires every configured check to pass.

## Configure an isolated environment

1. Use Node 24 and pnpm 12. Install with `pnpm install --frozen-lockfile`. Keep the TypeScript runtime (`tsx`) installed for the API, worker and gate. Package build scripts are disabled for the listed dependencies in `pnpm-workspace.yaml`.
2. Set the Firebase web application configuration in `firebase-applet-config.json` for the intended project. Only public Firebase web settings belong there. Enable the sign-in methods you support and authorize the application domain. The browser and server must use the same project. Never place service account credentials in the repository.
3. Provision Firebase Auth custom claim `role` through trusted administration: `viewer`, `engineer` or `admin`. Existing profile roles do not grant access. Have users refresh their ID token after changing claims. Revoke sessions when removing permissions.
4. Deploy [rules](../firestore.rules) and [indexes](../firestore.indexes.json) to the **selected database**. Merge index definitions with existing indexes. Enable Firestore TTL on `expiresAt` for `verifiedRuns` (30 days) and `releasePreviews` (15 minutes). TTL removal is asynchronous. Preview validity is checked separately by the API. Restrict Admin SDK access through IAM and set an organizational retention policy for approvals, logs and backups.
5. Configure Application Default Credentials through workload identity. The API needs Firebase token verification with revocation checks and Firestore access. Give the worker Firestore access and the deployment check read-only access. Never set emulator environment variables on hosted services.

## Server environment

| Setting | Source |
| --- | --- |
| `FIREBASE_PROJECT_ID`, `FIRESTORE_DATABASE_ID` | Firebase project and database identifiers. Use `(default)` only for the default database. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Server secret and an available, verified model ID. Defaults to `gemini-4-hydrogen`. The deployment check needs only the model ID. |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | OpenAI API key and Chat Completions model supporting `max_completion_tokens`. |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Anthropic API key and Messages model ID. |
| `CUSTOM_BASE_URL`, `CUSTOM_MODEL`, `CUSTOM_API_KEY` | Trusted OpenAI-compatible API root, model ID and optional key. |
| `EVAL_SUITE_PATH` | Protected JSON file for release checks. Optional for chat and interactive evaluations. |
| `CANDIDATE_SHA` | Lowercase 40-character commit SHA supplied by the trusted build system. Use the same immutable build for API, worker and deployment check. |
| `GITHUB_REPOSITORY`, `GITHUB_WORKFLOW_ID` | `owner/repo` and numeric ID of the required push workflow. Protect workflow edits and the candidate branch. |
| `GITHUB_TOKEN` | Read-only GitHub Actions access for the API and deployment check. |
| `RELEASE_VERSION` | Approved version such as `v1.2.3`, required only for `pnpm release:check`. |
| `PORT` | API and static asset port, default 3000. |

## Run and verify

```sh
pnpm lint
pnpm eval:smoke
npm run build
pnpm start
```

Run `pnpm worker` as a separate continuously scheduled process with CPU available outside HTTP requests. For a scheduled job, run `pnpm exec tsx backend/worker.ts --once` repeatedly; each invocation handles at most five due jobs. Keep staging and production databases separate. Configure TLS, shared request limits, provider budgets and monitoring for queued work older than five minutes.

For local integration tests set `FIRESTORE_EMULATOR_JAR` to a local Firestore emulator JAR (tested with 1.19.8 and Java 21), then run `pnpm test:firestore`. The harness starts a disposable emulator on `127.0.0.1:18782`. It uses synthetic identities and provider/CI fixtures. The smoke suite needs no credentials.

For a live staging check, sign in as a provisioned engineer and run the candidate suite in QA Eval Gate. Confirm the worker reports the intended model and revision. Review every trace, including retries. Use Release Captain to select the run, supply the public summary and inspect the preview. Confirm only after review. Verify a viewer cannot approve and a different account cannot access the original run.

## Enforce the decision

Require `pnpm release:check` in the **deployment job** with the exact target SHA and version. The checked GitHub push workflow must finish before approval; keep the deployment job separate to avoid circular dependencies. Stop deployment on every nonzero exit. The command never publishes, pushes or tags. Restrict direct deployment permissions so the check cannot be bypassed.

If the worker is down, recover it before submitting new jobs. If a release is blocked, check evidence age, case verdicts, SHA, model, suite revision and GitHub workflow status. A new CI run requires a fresh preview. If an already-approved version becomes stale, use a new version. To roll back, restore the previous application and matching worker together and keep the restrictive database rules in place.
