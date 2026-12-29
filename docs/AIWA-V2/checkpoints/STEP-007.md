# STEP-007 — Revised Stage 2
- 2026-12-29 UTC+02 • Codex, Edge, PowerShell • VERIFIED for this slice. Prior STEP-006.
- Scope and acceptance: Production regression, motion recording, responsive evidence and review gate.
- Completed: Production Stage 2 review ready on http://127.0.0.1:3017/en/menu and /ar/menu. Use original skip then scroll. Empty liquid planes hidden. See docs/AIWA-V2/evidence/step-7/AIWA-film.webm.
- Paths: src/components/{showroom.tsx,showroom-motion.ts,showroom-scene.tsx}, docs/AIWA-V2/{review,record}.mjs. Updated docs/AIWA-V2/{HANDOFF,PROGRESS,IMPLEMENTATION-PLAN,QA,ASSET-MANIFEST,checkpoints/STEP-007}.md and evidence/step-7/ in that directory.
- Dependencies unchanged. No new runtime art. Silent review video 1120×700 VP9 33.36s 6497020 bytes and QA PNGs outside public.
- Verification: Next build 25 paths, Vitest 26/26, Edge film.mjs 7 en 1440 and 7 ar 390, review.mjs, scripts/commerce.mjs and record.mjs all passed. Initial ESLint flagged draw, renamed local binding drawRef then ESLint and tsc --noEmit exited 0. Export predates binding-only rename. See QA.md for measurements, limitations and commands.
- Working tree master 1accd96 uncommitted. See HANDOFF.md for servers and risks. No deployment. Remaining visual approval pending.
- Resume with git status --short and read HANDOFF.md. Stop for owner approval. No Stage 3 until approved.
