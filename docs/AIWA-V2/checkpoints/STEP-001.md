# STEP-001 — protected baseline
- 2026-12-29 UTC+02 • Codex / PowerShell / Edge • Stage 1 VERIFIED
- Prerequisite PROJECT-CONTEXT-REPORT.md. Reused inventory, filters, persistence, 22 routes, checkout and 26 tests. Objective met with EN/AR 1440×900 and 390×844 live Hero, 64 cards and functional skip in each case.
- Added docs/AIWA-V2/{HANDOFF,IMPLEMENTATION-PLAN,PROGRESS,QA,ASSET-MANIFEST,checkpoints/STEP-001}.md, docs/AIWA-V2/baseline.mjs and docs/AIWA-V2/evidence/before/{en,ar}{1440,390}-{hero,catalog}.png. No dependency, art or application changes.
- git status --short and git log -1 --oneline returned 0. master 1accd96 with untracked brief and V2 docs. Existing export http://127.0.0.1:3017/en/menu HTTP 200. node docs/AIWA-V2/baseline.mjs before initially denied dependency access, authorized retry exited 0. QA.md holds measurements. Installed Next app/guides/lazy-loading.md read with permission.
- No remaining Stage 1 work. Simulated devices only, no new build or full browser matrix. Sticky header overlaps deck top on mobile after V1 jump. Keep anchor intact.
- Resume STEP-002 by reading HANDOFF.md and src/components/menu.tsx, verify git status and isolate the prototype below the deck. Preserve before evidence.
