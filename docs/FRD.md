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
| FR-2.1 | Current | Identify simulated replies in demo mode. A live request with missing provider configuration must fail explicitly. |
| FR-2.2 | Current | Route Gemini chat through Express. Inspect the browser request for the message and configuration; the server reads the provider key. Verify a failed provider request returns an error. |

## 3. Evaluation and review

| ID | State | Requirement and verification |
| --- | --- | --- |
| FR-3.1 | Current | Load sample grounding and prompt-injection cases in demo mode. Compare displayed categories with the posted batch: running sends the full suite. A batch of 101 cases returns HTTP 422. |
| FR-3.2 | Current | Retrieve the suite revision, redacted turns, latency, tool calls and assertion verdicts for an owned production run. |
| FR-3.3 | Current | A failed first attempt creates one linked retry with the same case IDs. Verify competing workers cannot both finalize a job. |
| FR-3.4 | Current | Return five probe responses and distinguish unassessed turns from verified passes. The demo fixture scores 75; live safety scores are null. |

## 4. Release and communication

| ID | State | Requirement and verification |
| --- | --- | --- |
| FR-4.1 | Partial | Allow a changelog entry with a version, summary and `MAJOR`, `MINOR` or `PATCH` selection. Verify the proposed version against the prior version; automatic bump calculation remains a target. |
| FR-4.2 | Current | Preview channel-specific release copy. Inspect each draft against the changelog and confirm that previewing it creates no external post. |
| FR-4.3 | Current | In demo mode, 94.9% blocks at a 95% threshold and equality passes. For production require all five checks, matching SHA, successful CI and explicit approval. Verify missing, simulated and stale evidence block `pnpm release:check`. |

See [API examples](LLD.md), [system boundaries](HLD.md) and [product priorities](PRD.md).
