---
name: qa-eval-gate
description: Runs self-testing on the platform itself—verifying multi-turn simulation, RAG faithfulness, red-team resilience, and UI rendering before any release.
---

## Verification Steps
1. **Deterministic Regression:** Execute unit checks for schema validation and latency thresholds.
2. **Self-Evaluation Run:** Run evaluation suite against reference probes covering RAG grounding and prompt injection.
3. **Gate Criteria:**
   - Critical security/injection leaks: 0 allowed
   - Functional task completion: >= 90%
4. **Output:** Write structured evaluation reports and trace logs to Firestore and console telemetry.
