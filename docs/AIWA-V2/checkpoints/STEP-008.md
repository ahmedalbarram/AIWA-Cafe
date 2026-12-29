# STEP-008 — Revised Stage 2
- 2026-12-29 UTC+02 • Codex, Edge, PowerShell • VERIFIED for this slice. Prior STEP-007.
- Scope and acceptance: Owner-directed full viewport menu-only entry, side typography and larger framing. Verify first/last frames, Quick and commerce.
- Completed: Direct immersive /en/menu and /ar/menu, no shell or grid surrounding the three scenes. Responsive text and closer camera, corrected liquid radius, internal bag target. Local http://127.0.0.1:3017/en/menu.
- Paths: src/app/[locale]/[[...page]]/page.tsx, src/components/{menu.tsx,showroom.tsx,showroom.css,showroom-motion.ts}, scripts/commerce.mjs, docs/AIWA-V2/focus.mjs. Updated docs/AIWA-V2/{HANDOFF,PROGRESS,IMPLEMENTATION-PLAN,QA,ASSET-MANIFEST,checkpoints/STEP-008}.md and evidence/step-8/ in that directory.
- Dependencies unchanged. Existing fonts and geometry. No asset or dependency changes. Evidence {en1152,en1440,ar390,ar320}-{start,end}.png.
- Verification: Next build 25 paths, Vitest 26, targeted ESLint, node docs/AIWA-V2/focus.mjs and AIWA_BASE=http://127.0.0.1:3017 node scripts/commerce.mjs exited 0. Production Edge EN 1152x496 and 1440x900, AR 390x844 and reduced 320x620 matched viewport at start and end. Confirmed bag, search, category, Quick 64, classic Hero and checkout 173/327/352 EGP. Emulated sizes only, browser chrome intentionally unchanged. Stage 2 limitations in STEP-007 remain.
- Working tree master 1accd96 uncommitted. See HANDOFF.md for servers and risks. No deployment. Remaining visual approval pending.
- Resume with git status --short and read HANDOFF.md. Stop for owner approval. No Stage 3 until approved.
