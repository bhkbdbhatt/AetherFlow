---
name: release-and-promote
description: Cuts semantic releases, generates changelogs, tags Git commits, and prepares multi-channel promotion kits (DEV.to articles, GitHub release notes, social posts) in dist/promo/.
---

## Release & Promotion Workflow
1. **Pre-Flight Check:** Confirm working tree is clean and `qa-eval-gate` passed successfully.
2. **Determine SemVer:** Breaking changes -> MAJOR, New features/adapters -> MINOR, Bug fixes -> PATCH.
3. **Artifact Generation:** Update package version, curate release changelog, and generate promotional assets under `dist/promo/`.
4. **Tag & Publish:** Create release branch, commit version bumps, and tag releases.
