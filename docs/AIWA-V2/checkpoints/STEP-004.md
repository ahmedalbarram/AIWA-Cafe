# STEP-004 — Revised Stage 2
- 2026-12-29 UTC+02 • Codex, Edge, PowerShell • VERIFIED for this slice. Prior STEP-003.
- Scope and acceptance: Latte and frappe preparation with Blender geometry, camera, beans, steam, ice and layering. Inspect both rendered preparations.
- Completed: Scroll-driven drink shots, coffee/milk shader, open cup wall, beans, steam, cold fill, droplets and falling ice. GSAP easing sampled by native sticky progress.
- Paths: src/components/{showroom.tsx,showroom-scene.tsx,showroom-motion.ts}, scripts/film-pour.py, public/product/film-pour.glb. Updated docs/AIWA-V2/{HANDOFF,PROGRESS,IMPLEMENTATION-PLAN,QA,ASSET-MANIFEST,checkpoints/STEP-004}.md and evidence/step-4/ in that directory.
- Dependencies unchanged. Original Blender 5.3.1 --background --factory-startup --python-exit-code 1 --python scripts/film-pour.py exported public/product/film-pour.glb (59460 bytes, 2 meshes Ribbon/Crown, exit 0). Scrubbed transforms, no baked clips. Existing credits unchanged.
- Verification: node docs/AIWA-V2/film.mjs 4 and 4 en 1024 exited 0 on dev 3020. EN 1440 exposed the original closed cap, corrected in 1024 run. Checked macro swirl and cold assembly. Dev hydration warning remains. Liquid is illustrative, no fluid simulation.
- Working tree master 1accd96 uncommitted. See HANDOFF.md for servers and risks. No deployment. Remaining visual approval pending.
- Resume with git status --short and read HANDOFF.md. Cookie fracture, chunks, crumbs and macro. Verify split and reunion.
