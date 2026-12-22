# AetherFlow AI — High-Level Design (HLD)

The release decision connects a provider-specific evaluation, a deployed Git revision, a successful GitHub Actions workflow and a human approval. Interactive workspace checks are measured separately from trusted release evidence.

## System boundary

```mermaid
flowchart LR
    UI[React workspace] -->|Sign in| Auth[Firebase Authentication]
    UI -->|Local key| Local[Loopback API and worker]
    Local <--> SQLite[(Private SQLite workspace)]
    Local --> Provider
    Local --> GH
    UI -->|Firebase ID token| API[Express API]
    API -->|Verify identity and role| Auth
    API -->|Chat and manual probes| Provider[Selected model API]
    API <--> DB[(Firestore)]
    Worker[Evaluation worker] <-->|Claim and finalize jobs| DB
    Worker --> Provider
    API -->|Verify push workflow| GH[GitHub Actions]
    Gate[Deployment check] --> DB
    Gate --> GH
```

| Boundary | Responsibility |
| --- | --- |
| Browser | Authenticate using the server-selected identity mechanism, request work and display results. There is no client mode switch. |
| Local server | Accept the workspace file credential only on loopback. Preserve reports in SQLite. Run the worker in the server process. |
| Express | Check Firebase tokens, reject unauthorised requests, select the candidate and suite, verify CI and record decisions. |
| Firestore | Store server-owned jobs, reports, previews, versioned approvals and audit records. Admin SDK access requires IAM controls. |
| Worker | Evaluate the saved configuration outside the browser, measure latency, redact unexpected replies and schedule a bounded retry. |
| Deployment pipeline | Run `pnpm release:check` for the exact version and SHA before publishing. The application never pushes or posts automatically. |

## Evaluation lifecycle

```mermaid
sequenceDiagram
    actor QA as Reviewer
    participant API as Express
    participant DB as Firestore
    participant W as Worker
    participant G as Selected provider
    QA->>API: Start candidate evaluation
    API->>DB: Create owned job and suite snapshot
    API-->>QA: 202 and run ID
    W->>DB: Claim due job with lease
    loop Each saved case
        W->>G: Saved instruction and question
        G-->>W: Response or error
    end
    W->>DB: Commit report and optional retry atomically
    QA->>API: Review run history
    API-->>QA: Own runs and redacted traces
```

The diagram shows the hosted flow. Locally, SQLite handles the same job lifecycle. Users supply instructions and 1–10 exact-answer checks. Exact matches can reject valid paraphrases. The release suite comes from a trusted file selected by the operator. Changing its content changes its fingerprint.

## Approval and failure isolation

1. An engineer or admin chooses a completed run and enters a version and summary. The server requires the same owner, deployed SHA, suite, model, all configured checks passing and evidence less than 24 hours old.
2. The API verifies the configured GitHub workflow and saves a 15-minute preview. The reviewer sees the candidate, CI run and public copy before confirming.
3. Confirmation rechecks CI and evidence, records the approver and creates one immutable entry per version plus an audit event in a transaction. The evaluator may also approve. Independent two-person review is outside the current policy.
4. The deployment check fails closed if evidence expires, CI changes, approval is missing or dependencies are unavailable. External pipelines must require this command before deploying.

If a browser closes, the worker continues. If the worker stops, pending work remains in storage. Expired leases permit recovery; an interrupted provider call can incur another charge. The server limits API requests per process. Multi-instance deployments need an upstream shared quota.

See [low-level design](LLD.md), [production setup](PRODUCTION.md), [database model](DATABASE_MODEL.md) and [functional requirements](FRD.md).
