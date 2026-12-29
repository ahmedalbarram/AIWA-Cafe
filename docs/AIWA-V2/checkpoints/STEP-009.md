# STEP-009 — Stage 3 • Typed registry, exact ID and poster validation, production coverage ledger
- 2026-12-29 UTC+02, Codex Windows. VERIFIED. Prerequisite STEP-008 and Stage 2 approval.
- Typed registry and verified poster mapping. Existing three-story baseline retained. 0/64 Stage 3 previews verified. 64 pending. All 64 have existing Blender posters at public/menu-3d/{ID}.webp. Paths in models column are planned until tested.
- Files: src/data/product-visuals.ts, tests/visuals.test.ts, docs/AIWA-V2/coverage.mjs plus docs/AIWA-V2/{HANDOFF,PROGRESS,QA,IMPLEMENTATION-PLAN,ASSET-MANIFEST,COVERAGE,checkpoints/STEP-009}.md.
- 64 IDs, 11 categories. Per-item assignments, exact poster bytes and staged GLB paths in COVERAGE.md. Live status only after browser samples. No installs.
- Tests and evidence: node node_modules/vitest/vitest.mjs run tests/visuals.test.ts passed, node docs/AIWA-V2/coverage.mjs exited 0. Node TS module detection warning, no runtime package change. Live preview validation pending.
- Working tree master 1accd96, uncommitted. No deployment. Local ports 3020 dev / 3017 export. Recover with git status --short and read HANDOFF.md. No remaining slice work. Next: 01 • Hot beverages 001–021, reusable review player and Blender ceramics
