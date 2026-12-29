# V2 visual inventory
[Audit](PROJECT-CONTEXT-REPORT.md#3d-asset-and-runtime-inventory) and [credits](../ASSET-CREDITS.md) apply. 64 posters, 54 shared drawer mappings, 10 static. No V2 production yet.
## STEP-002 • illustrative reuse only
No new binary files or new downloads. GLB JSON mesh counts before instancing and actual byte lengths under public/product. The same paths are used by the Hero. Existing [rights and adaptations](../ASSET-CREDITS.md) and footer credit remain in force.

ID | Geometry | bytes / meshes | adaptation
---|---|---|---
aiwa-007 | cup.glb | 47192 / 4 | original concept paper, sleeve, lid and wrapped mark
aiwa-036 | latte.glb | 56976 / 7 | original tumbler, Milk, Brew, Cover, Glass and reused Ice, no splash. Procedural foam and straw, illustrative only
aiwa-040 | cookie.glb | 76268 / 1 | texturecan CC BY 4.0, cocoa tint, albedo and normal
decor | bean.glb | 10804 / 1 | fervinas CC BY 4.0, two instances on wide hot view

mark.png 48288 bytes (supplied branding, private demo), cookie-color.webp 73736, cookie-normal.webp 310732, bean-color.webp 3200. Use existing public/menu-3d/aiwa-{007,036,040}.webp fallbacks. Runtime StudioEnvironment and Drei Shadow. Three live, three matching poster alternatives. Remaining 61 outside prototype. No Blender run needed. pnpm build reproduces runtime from existing files. For offline source history see [V1 manifest](../ASSET-MANIFEST.md) and scripts/product.py, chapters.py, menu-64-unique.py. Do not regenerate over existing assets.
STEP-003 Blender 5.3.1 confirmed. No binary changes.
STEP-004 Original Blender 5.3.1 --background --factory-startup --python-exit-code 1 --python scripts/film-pour.py exported public/product/film-pour.glb (59460 bytes, 2 meshes Ribbon/Crown, exit 0). Scrubbed transforms, no baked clips. Existing credits unchanged.
STEP-005 Reused public/product/split.glb (147072 bytes, Left/Right/Chunk, scripts/chapters.py), texturecan CC BY 4.0 via docs/ASSET-CREDITS.md, tinted and fractured, original chocolate chunk.
STEP-006 No binary changes. Poster reused for bag flight.
STEP-007 No new runtime art. Silent review video 1120×700 VP9 33.36s 6497020 bytes and QA PNGs outside public.
STEP-008 Existing fonts and geometry. No asset or dependency changes. Evidence {en1152,en1440,ar390,ar320}-{start,end}.png.
## STEP-009
64 IDs, 11 categories. Per-item assignments, exact poster bytes and staged GLB paths in COVERAGE.md. Live status only after browser samples. [Item and binary manifest](COVERAGE.md).
## STEP-010
Original Blender 5.3.1 via .\scripts\film-build.ps1 -Batch 1 (exit 0). Raw bytes mug 84616, short 84700, tall 44348, tea 84676. Meshopt medium via installed glTF Transform 4.5.1. Optimized sizes in COVERAGE.md. [Item and binary manifest](COVERAGE.md).
## STEP-011
Original Blender 5.3.1 via .\scripts\film-build.ps1 -Batch 2 (exit 0). Raw bytes bottle 115472, can 71228, cooler 36328, juice 36332, shake 36332. Meshopt medium via installed glTF Transform 4.5.1. Optimized sizes in COVERAGE.md. [Item and binary manifest](COVERAGE.md).
## STEP-012
Original Blender 5.3.1 via .\scripts\film-build.ps1 -Batch 3 (exit 0). Raw → Meshopt medium bytes (glTF Transform 4.5.1): waffle 66816 → 26456, molten 33040 → 13080, slice 28872 → 12952, scoop 141484 → 37916. Reused split.glb (147072, texturecan CC BY 4.0) for cookies 040–044. [Item and binary manifest](COVERAGE.md).
## STEP-013
Original Blender 5.3.1 via .\scripts\film-build.ps1 -Batch 4 (exit 0). Raw → Meshopt medium bytes (glTF Transform 4.5.1): filling 29272 → 14592, sandwich 36564 → 17548, croafel 88308 → 35072. Reused croissant.glb (109688, Poly Haven CC0) for 052–054. [Item and binary manifest](COVERAGE.md).
## STEP-014
No new binaries. Duet PairStudy reuses mug.glb (27736), film-pour.glb (59460), and split.glb (147072, texturecan CC BY 4.0) plus cookie-color.webp/cookie-normal.webp for 060–064. [Item and binary manifest](COVERAGE.md).
## STEP-015 — Stage 3 Totals
All 27 GLBs in `public/product/` total `1,226,720 bytes` (`1,198 KB`). The 16 new Stage 3 GLBs (`short`, `mug`, `tea`, `tall`, `juice`, `cooler`, `shake`, `bottle`, `can`, `waffle`, `molten`, `slice`, `scoop`, `filling`, `sandwich`, `croafel`) total `351,736 bytes` (`343.5 KB`). Every GLB verified for magic header, byte length, and `meshes.length > 0` by `tests/visuals.test.ts` and `coverage.mjs`. All 64 posters verified as valid WebP files under `public/menu-3d/{ID}.webp`.
## STEP-016–018 — Stage 4
No new binary assets. Reused existing Blender WebP posters in `public/menu-3d/` for category rail miniatures and adjacent peek chips (`0` extra WebGL canvases). Windowed `useGLTF.preload` (`±1` neighboring items only) keeps runtime memory bounded across all 64 products.
## STEP-019–025 — Stages 5 & 6 Final Totals
No new binary assets added in Stages 5 or 6. Total `public/product/`: **27 GLBs (`1,226,720 bytes` / `1,198 KB`)**, **16 Stage 3 GLBs (`351,736 bytes` / `343.5 KB`)**, **64/64 unique Blender WebP posters** (`public/menu-3d/{ID}.webp`). Runtime `studio.hdr` requests: **`0`** (procedural `<StudioEnvironment>` across all scenes). Cold-open `/en/menu` downloads **7 windowed GLBs (`379 KB`)** out of 27. All 64 catalog products verified live 3D with static poster fallback (`64/64 verified, 0 pending`).
