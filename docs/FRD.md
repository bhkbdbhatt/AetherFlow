# AetherFlow AI — Functional Requirements (FRD)

Each row pairs a requirement with a way to verify it. **Current** describes behavior present in the code. **Partial** identifies a gap in the end-to-end workflow. **Target** describes proposed behavior. These labels do not certify a deployed environment.

## 1. Identity and access

| ID | State | Requirement and verification |
| --- | --- | --- |
| FR-1.1 | Partial | Offer Google, GitHub, Microsoft, Apple and email/password via Firebase. In a configured project, test sign-in, cancellation and sign-out for each enabled method. |
| FR-1.2 | Current | Use signed custom claims for `admin`, `engineer` and `viewer`. Verify that changing the onboarding persona or editing a profile cannot elevate privileges. |
| FR-1.3 | Current | Restrict release approvals to admins and engineers. Verify that a viewer is denied by the API and that direct client writes are blocked. |
| FR-1.4 | Partial | Verify denial of cross-user run access with two identities. Confirm TTL deletion separately in the deployed database. |

## 2. Assistant testing

| ID | State | Requirement and verification |
| --- | --- | --- |
| FR-2.1 | Current | Support Gemini, OpenAI, Anthropic and OpenAI-compatible requests. Reject missing configuration and unknown vendors. |
| FR-2.2 | Current | Route chat through Express. The browser selects a vendor and the server resolves the model, endpoint and credentials. Verify provider errors never trigger a vendor switch. |

## 3. Evaluation and review

| ID | State | Requirement and verification |
| --- | --- | --- |
| FR-3.1 | Current | Accept 1–10 user-defined questions and expected answers. Reject missing instructions, empty cases or blank answers with HTTP 422. |
| FR-3.2 | Current | Retrieve the suite revision, redacted turns, latency, tool calls and assertion verdicts for an owned production run. |
| FR-3.3 | Current | A failed first attempt creates one linked retry with the same case IDs. Verify competing workers cannot both finalize a job. |
| FR-3.4 | Current | Return five probe responses and distinguish provider errors from replies requiring human assessment. |

## 4. Release and communication

| ID | State | Requirement and verification |
| --- | --- | --- |
| FR-4.1 | Partial | Allow a changelog entry with a version, summary and `MAJOR`, `MINOR` or `PATCH` selection. Verify the proposed version against the prior version; automatic bump calculation remains a target. |
| FR-4.2 | Current | Preview channel-specific release copy. Inspect each draft against the changelog and confirm that previewing it creates no external post. |
| FR-4.3 | Current | Require all operator-defined checks, matching SHA, successful CI and explicit approval. Verify interactive checks and missing or stale evidence block `pnpm release:check`. |

See [API examples](LLD.md), [system boundaries](HLD.md) and [product priorities](PRD.md).
