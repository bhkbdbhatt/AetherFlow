---
name: product-architect
description: Scopes features, updates data models and Firestore schemas first, and writes specifications in docs/ARCHITECTURE.md before UI work.
---

## Execution Workflow
1. **Analyze Scope:** Review user requirements and map out affected entities, Firestore collections, and API endpoints.
2. **Define Schemas:** Update `firebase-blueprint.json` and TypeScript type definitions in `src/types.ts`.
3. **Document Specifications:** Update `docs/ARCHITECTURE.md`, `docs/PRD.md`, `docs/BRD.md`, and `docs/FRD.md` prior to code generation.
4. **Review Constraints:** Ensure adherence to security rules, RBAC policies, and server-side API key isolation.
