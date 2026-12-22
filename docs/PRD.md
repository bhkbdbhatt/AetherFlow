# AetherFlow AI — Product Requirements (PRD)

## User journey

A support lead drafts a returns assistant and supplies an example question. An engineer tests the instruction. QA checks the answer against the approved policy and inspects failures. A release lead reviews the candidate and prepares a changelog. Communications staff use that entry to draft announcements.

The team can rehearse this journey with sample data or run the fixed returns-assistant suite in production mode. The table captures the initial product baseline and acceptance goals. The [HLD](HLD.md) and [functional checks](FRD.md) describe implementation status.

## Scope and acceptance

| Business goal | Initial baseline | Acceptance condition | Checks |
| --- | --- | --- | --- |
| BR-1: Author and test | Templates, chat and vendor selection | Show the actual execution mode and associate the prompt and model revision with the result | FR-2.1–2.2 |
| BR-2: Investigate failures | Sample probes, simulated scorecards, five-probe transcripts | Replay the same inputs and inspect each assertion, error and redacted turn | FR-3.1–3.4 |
| BR-3: Govern releases | Manual version entry, changelog and threshold preview | A policy decision uses verified evidence for the candidate and records approval | FR-4.1, FR-4.3 |
| BR-4: Prepare announcements | Channel-specific drafts | Preview release notes, DEV.to copy, X threads and LinkedIn posts before any external action | FR-4.2 |
| BR-5: Protect data | Firebase sign-in options, UI role checks and Firestore rules | Enforce permissions across storage and server operations; verify denial and deletion | FR-1.1–1.4 |

## Proposed delivery order

1. **Identify evidence and protect access.** Label live, simulated and failed requests in the UI and saved history. Verify identity and ownership. Show a persistence error when results exist only in the browser.
2. **Make evaluation repeatable.** Bind cases, assertions and redacted traces to a run. Preserve the original suite on retry. A failed provider call must remain distinguishable from a failed assertion.
3. **Connect evidence to approval.** Associate a completed run with a release revision, evaluate the policy and show the reason for a block. Require a reviewed preview and passing CI before publication.

## Release criteria and exclusions

For a production pilot, demonstrate an authorized run, a denied cross-user read, an interrupted run, a replay and a blocked candidate. Verify that a simulated result cannot authorize publication. Record the evidence with the candidate revision.

Additional live vendors, multi-region benchmarking, vector database connectors and autonomous optimization remain [roadmap items](FUTURE_PLANS.md). The pilot requires no automatic social publishing. See the [business measures](BRD.md) for how to evaluate its impact.
