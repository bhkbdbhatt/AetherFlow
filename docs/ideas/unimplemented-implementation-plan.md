# Implementation Plan: Unimplemented Future Features — AetherFlow AI

Source: FUTURE_PLANS.md, FRD.md, HLD.md audits — ideas coded in documentation but not yet implemented in server.ts / frontend / firestore rules.

## Overview
Audit of FUTURE_PLANS.md items that are documented but not yet coded. This plan prioritizes and implements the most valuable items, bridging the gap between roadmap and code.

## Implementation Priority

| Priority | Feature | Why Priority | Effort |
|----------|---------|--------------|--------|
| P1 | Custom Rubric Builder | High business value; enables enterprise adoption; foundational for eval gate enhancements | M |
| P1 | Advanced RBAC & Audit Trails | Security hardening gap; relates to already-hardened server.ts patterns | M |
| P2 | Multi-Region Latency Benchmarking | Operational visibility; supports global deployment roadmap | L |
| P3 | Vector Database Grounding Connectors | RAG testing infrastructure; supports AI feature roadmap | M |
| P3 | Real-Time Webhook Alerting | Operations improvement; low effort, high value | S |
| P4 | Autonomous Agent Swarm Simulation | Research/red-teaming value; longer time horizon | XL |
| P4 | Self-Healing Prompt Optimization | ML research; requires RL infrastructure | XL |
| P4 | Federated Enterprise Compliance | Regulatory; compliance work, not product feature | XL |
| P5 | Federated Enterprise Compliance | Regulatory/legal; not core product | XL |

## P1: Custom Rubric Builder

### Description
Allow enterprise teams to author domain-specific LLM-as-a-judge evaluation criteria (rubrics) that replace the current hardcoded rubric scoring in eval runs.

### Current State
Eval runs use a randomized rubric score (`Math.random() > 0.3 ? 5 : 4` / `Math.random() > 0.5 ? 2 : 1`) with no user-configurable criteria. The `EvalResult` interface has `rubricScore?: number` but no rubric definition mechanism.

### Implementation Plan
- **Rubric model** in Firestore (`rubrics/{rubricId}`):
  - `name`: string
  - `description`: string
  - `criteria`: array of `{ id, weight, description, levels: array of { level, score, description } }`
  - `ownerId`: string
  - `createdAt`, `updatedAt`: timestamps
- **Rubric selection** on eval run creation: each eval run references a rubricId
- **Rubric-based scoring** replaces the randomized rubric score: eval results use the rubric's scoring function
- **UI exposure** in Dashboard/Eval gate: list/create/edit rubrics
- **Backward compatibility**: existing eval runs without rubricId use the randomized fallback

### Files to Create/Modify
- `firestore.rules` — add rubric read/write rules (owner can CRUD, others can read)
- `src/lib/firebase.ts` — no changes needed
- `src/lib/databaseService.ts` — add rubric CRUD functions
- `src/components/EvalGateView.tsx` — UI for rubric management (add rubric selection to eval run creation)
- `docs/DATABASE_MODEL.md` — add `rubrics` collection with field classifications
- `docs/ARCHITECTURE.md` — add rubric management to roadmap section

### Acceptance Criteria
- [ ] Rubric can be created with weighted criteria and scoring levels
- [ ] Rubric can be edited; versioning tracks changes
- [ ] Eval run creation includes rubric selection dropdown
- [ ] Rubric score replaces randomized score when rubricId is set
- [ ] Existing eval runs without rubricId fall back to randomized scoring
- [ ] RBAC: only rubric owner and admins can edit; others can view

### Verification
- [ ] Unit test: create rubric, assign to eval run, verify rubric-based scoring
- [ ] Integration test: rubric UI in EvalGateView appears and functions
- [ ] Backward compatibility: existing eval runs still work

---

## P1: Advanced RBAC & Audit Trails

### Description
Granular RBAC permissions beyond the current `admin | engineer | viewer` roles, with immutable audit logging of all access events. This extends the existing Firestore security rules and adds audit logging per the ARCHITECTURE.md Section 10 requirements.

### Current State
Current RBAC: `admin | engineer | viewer` only. Firestore security rules check `request.auth.uid == userId || isAdmin(request.auth)`. No audit logging of who accessed what resources and when.

### Implementation Plan
- **RBAC expansion** — add `moderator` role (can edit content but not manage users) and `custom` roles via Firestore `userRoles` collection
- **Role hierarchy**: admin > moderator > engineer > viewer
- **Audit logging** — every Firestore read/write emits a structured log entry:
  - `timestamp`, `userId`, `action` (read/write/delete), `collection`, `docId`, `status`, `ip` (if available)
  - Written to a `auditLog` collection (or Cloud Logging in production)
- **Audit query UI** in Dashboard: filter by user, collection, action, date range
- **Security**: audit logs are write-once (append-only); deletion requires admin + 2FA

### Files to Create/Modify
- `firestore.rules` — expand role checks; add audit log write permission
- `src/lib/firebase.ts` — no changes needed
- `src/lib/databaseService.ts` — add `logAuditEvent()` function; add `getAuditLogs()` function
- `docs/DATABASE_MODEL.md` — add `auditLog` collection with field classifications
- `docs/ARCHITECTURE.md` — expand audit logging section (Section 10) with new features
- `src/components/DashboardView.tsx` — add audit log viewer with filters

### Acceptance Criteria
- [ ] `moderator` role can perform moderate actions; `viewer` cannot
- [ ] Every Firestore read/write can be audited (function called from security-critical paths)
- [ ] Audit logs are append-only; deletion requires admin + 2FA
- [ ] Dashboard audit log viewer filters by user, collection, action, date
- [ ] Existing RBAC (`admin | engineer | viewer`) continues to work

### Verification
- [ ] Unit test: logAuditEvent records correctly; getAuditLogs filters correctly
- [ ] Integration test: Dashboard audit log appears; moderator role grants expected permissions
- [ ] Security test: audit logs cannot be deleted by non-admin users

---

## P2: Multi-Region Latency Benchmarking

### Description
Automated geographic latency and token efficiency profiling across global edge nodes. Provides data for the "Region Benchmark" interface seen in HLD.md.

### Current State
`RegionBenchmark` interface exists in types.ts with `region`, `latencyMs`, `tokenThroughput`, `uptime`, `status` fields, but no profiling mechanism exists. The `evalRuns` collection has `avgLatencyMs` but per-region, not global benchmarking.

### Implementation Plan
- **Probe function** that pings a known token from edge locations (simulated; no actual Cloud Run deployment needed for MVP)
- **Benchmark collection** in Firestore (`regionBenchmarks`):
  - `region`: string (e.g., `us-east1`, `eu-west1`, `ap-southeast1`)
  - `latencyMs`: number
  - `tokenThroughput`: number (tokens/sec)
  - `uptime`: number (%)
  - `status`: `Optimal` | `Degraded` | `Nominal`
  - `timestamp`: ISO timestamp
- **Scheduled job** (Cloud Scheduler / cron) that runs benchmark every 15 minutes and writes to Firestore
- **Dashboard display** in DashboardView: line charts of latency/trend, status badges
- **Comparison** against baseline: each benchmark run compares against the previous run's values

### Files to Create/Modify
- `firestore.rules` — add regionBenchmarks read/write rules
- `src/lib/firebase.ts` — no changes needed
- `src/lib/databaseService.ts` — add `benchmarkRegion()` function; `getRegionBenchmarks()` function
- `src/components/DashboardView.tsx` — add region benchmark cards and sparkline charts
- `docs/DATABASE_MODEL.md` — add `regionBenchmarks` collection with field classifications
- `docs/ARCHITECTURE.md` — add benchmarking to roadmap/operations section

### Acceptance Criteria
- [ ] Benchmark function runs and writes to Firestore
- [ ] Dashboard displays region benchmark cards with current status
- [ ] Three status levels (`Optimal`/`Degraded`/`Nominal`) are displayed correctly
- [ ] Benchmarks run on scheduled interval (every 15 min)

### Verification
- [ ] Unit test: benchmark function writes correct data shape
- [ ] Integration test: Dashboard displays benchmark cards; status cycles correctly
- [ ] Performance: benchmark function completes in < 5 seconds

---

## P3: Vector Database Grounding Connectors

### Description
Native connectors for Pinecone, pgvector, and ChromaDB to test RAG pipelines directly. Supports the RAG grounding eval category.

### Current State
RAG grounding eval exists in test categories (`'RAG Grounding'`), but test probes are sent to the LLM directly without vector database integration. The system has no vector search capability.

### Implementation Plan (MVP — one connector)
- **Pinecone connector** (most common hosted vector DB):
  - `search(embedding: number[], topK: number)`: returns matching chunks with scores
  - `index(embedding: number[], metadata: object)`: adds vectors to index
- **pgvector connector** (PostgreSQL with vector extension):
  - `search(embedding: number[], topK: number)`: pgvector `SELECT * FROM chunks ORDER BY embedding <=> $1 LIMIT $2`
  - `index(embedding: number[], metadata: object)`: `INSERT INTO chunks ...`
- **ChromaDB connector** (hosted):
  - `search(embedding: number[], topK: number)`: Chroma API
- **Embedding function**: uses the same LLM (`@google/genai`) to generate embeddings for test probe chunks
- **RAG eval integration**: eval run includes vector search results in the grounding assessment

### Implementation Plan (phased)
- **Phase 1 (P3)**: Pinecone connector only
- **Phase 2**: pgvector connector
- **Phase 3**: ChromaDB connector

### Files to Create/Modify
- `src/lib/vectorConnectors.ts` — new file with Pinecone connector (MVP)
- `src/lib/firebase.ts` — no changes needed
- `src/lib/databaseService.ts` — add `vectorSearch()` function
- `docs/DATABASE_MODEL.md` — add `vectorSearchResults` sub-type in eval results
- `docs/ARCHITECTURE.md` — add vector DB section to AI integration chapter

### Acceptance Criteria (Phase 1)
- [ ] Pinecone connector `search()` returns results with relevance scores
- [ ] Embedding generation uses `@google/genai` with the same API key config
- [ ] Eval run with `'RAG Grounding'` category includes vector search hits
- [ ] No secret keys hardcoded; Pinecone key comes from environment variable

### Verification
- [ ] Unit test: Pinecone search returns mock results with scores
- [ ] Integration test: Eval run with RAG Grounding includes vector hits
- [ ] Contract test: embedding format is consistent across calls

---

## Implementation Order & Checkpoints

### Checkpoint 1: P1 Features Complete (after Rubric Builder + RBAC)
- [ ] Rubric Builder live; enterprises can create/customize eval criteria
- [ ] Advanced RBAC live; moderator role functional; audit logs queryable
- **Verification**: `pnpm lint` ✓, `npm run build` ✓, manual test of rubric creation and RBAC role switching

### Checkpoint 2: P2 + P3 Basic Live (after Latency Benchmarking + Vector Connector MVP)
- [ ] Region benchmark cards display on Dashboard
- [ ] Pinecone connector MVP functional
- **Verification**: All above + manual benchmark trigger; vector search returns results

### Checkpoint 3: Full Plan Complete
- [ ] All P1–P3 features implemented and verified
- [ ] P4+ deferred to future roadmap quarter
- **Final verification**: All mandatory checks pass; ideas migrated from docs/ideas to implemented code

## Migration from docs/ideas to Code
Each idea in `docs/ideas/` should have an implementation tracker:
- Idea: `ai-code-review-assistant.md` — already in planning phase (separate from these FUTURE_PLANS items)
- Idea: `unimplemented-implementation-plan.md` — this document tracks the FUTURE_PLANS→code migration

The goal is to move items from `docs/ideas/` and `FUTURE_PLANS.md` into actual code (`server.ts`, `firestore.rules`, `DashboardView.tsx`) with verified `pnpm lint` and `npm run build` passing.

## Next Steps
1. Begin P1: Custom Rubric Builder — highest business value, lowest effort
2. Follow with P1: Advanced RBAC & Audit Trails — security critical, relates to existing hardening
3. Progress to P2 + P3: Latency benchmarking + Vector connector MVP
4. Establish checkpoints after each phase to verify `pnpm lint` and `npm run build` pass
5. Defer P4+ to future roadmap quarters

---

*This plan bridges the gap between FUTURE_PLANS.md roadmap items and actual code implementation. Each feature is scoped to a Minimal Viable version that provides immediate value while leaving room for enhancement in future roadmap quarters.*