# Production setup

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
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Server secret and an available, verified model ID. Prefer a pinned version. The deployment check needs only the model ID. |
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

For a live staging check, sign in as a provisioned engineer, switch to Production Mode and run the candidate suite in QA Eval Gate. Confirm the worker reports the intended model and revision. Review every trace, including retries. Use Release Captain to select the run, supply the public summary and inspect the preview. Confirm only after review. Verify a viewer cannot approve and a different account cannot access the original run.

## Enforce the decision

Require `pnpm release:check` in the **deployment job** with the exact target SHA and version. The checked GitHub push workflow must finish before approval; keep the deployment job separate to avoid circular dependencies. Stop deployment on every nonzero exit. The command never publishes, pushes or tags. Restrict direct deployment permissions so the check cannot be bypassed.

If the worker is down, recover it before submitting new jobs. If a release is blocked, check evidence age, case verdicts, SHA, model, suite revision and GitHub workflow status. A new CI run requires a fresh preview. If an already-approved version becomes stale, use a new version. To roll back, restore the previous application and matching worker together and keep the restrictive database rules in place.
