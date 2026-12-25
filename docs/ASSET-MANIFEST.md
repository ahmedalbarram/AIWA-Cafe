# Product 3D asset manifest (upgraded via Blender 5.3.1)

Review [hero film (EN)](en-film.png), [Scene 1 — sleeve cup](en-scene-1.png), [Scene 3 — iced latte splashes](en-scene-3.png), [Scene 4 — fractured cookie](en-scene-4.png), [desktop](product.png), [turned cup](turned.png), and [Arabic mobile](product-ar.png).

## Real-time GLB assets (`public/product/`)

| Runtime GLB | Source / Blender upgrade | Raw → Meshopt KB | Nodes / key features |
|---|---|---:|---|
| `cup.glb` | Original Blender lathe (`scripts/product.py`) | 232.2 → 46.1 KB | `Paper`, `Lip`, refined `Lid`, new corrugated kraft `Sleeve` (fluted grip) |
| `cookie.glb` | texturecan (CC BY 4.0), 14,048 imported tris | 324.8 → 74.5 KB | Normalized UVs, 1024² color/normal/roughness |
| `bean.glb` | fervinas (CC BY 4.0), 1,200 imported tris | 28.4 → 10.6 KB | Normalized UVs, 512² color/normal/roughness, reused across scenes |
| `latte.glb` | Original Blender (`scripts/chapters.py`) | 227.9 → 55.6 KB | `Glass`, `Milk`, `Brew`, `Cover`, melted organic `Ice`, sculpted `CoffeeSplash` & `MilkSplash` crowns with satellite droplets |
| `split.glb` | texturecan bisected (`scripts/chapters.py`) | 564.1 → 143.6 KB | `Left`/`Right` with subdivided craggy 3D fracture seam + irregular beveled `Chunk` node |

Total runtime hero GLBs (`cup`, `split`, `bean`, `latte`): **255.9 KB** compressed (all 5 GLBs: **330.4 KB**).
`studio.hdr` (CC0 Poly Haven `studio_small_09`, downsized 4K EXR → 1024×512 HDR) accounts for ~1.61 MB. On-demand R3F renderer caps DPR at `1.65` (`13` draw calls on initial frame). `public/product/poster.webp` regenerated from the upgraded live 3D scene via `node scripts/review.mjs --poster`.

## Blender Cycles renders (`public/showcase/`)

All 9 concept visuals rendered with Blender 5.3.1 Cycles CPU (**32 samples**, **OpenImageDenoise**, adaptive sampling, `640×640` transparent WebP quality 90, AgX color management, lit by the CC0 `studio_small_09_4k.exr` HDRI + warm key/rim/fill area lights):

- `flat.webp` (13.8 KB): porcelain mug with outer-wall joined handle, crema bump, microfoam rosetta latte art
- `cookie.webp` (37.0 KB), `velvet.webp` (37.9 KB), `cocoa.webp` (37.1 KB): real `cookie.glb` + PBR maps + subsurface + irregular sculpted chocolate/white-chocolate chunks
- `pastry.webp` (20.0 KB): curved laminated croissant with deeper baked color ramp & procedural flaky crust bump
- `latte.webp` (16.4 KB) & `fresh.webp` (16.9 KB): thin-wall clear tumbler (`IOR 1.04`), layered liquids, melted ice, condensation droplets, mint leaves on `fresh`
- `story-espresso.webp` (24.3 KB): bespoke macro shot of upgraded `cup.glb` (corrugated sleeve + `mark.png`) + orbiting PBR roasted beans (Section 6 Story)
- `story-cookie-break.webp` (18.7 KB): bespoke macro shot of upgraded `split.glb` broken cookie halves + floating crumbs (Section 6 Story)

See [credits](ASSET-CREDITS.md). Meshopt decoding uses the local Three loader via Drei.

## Rebuild from the project root

```powershell
$b = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
& $b --background --factory-startup --python-exit-code 1 --python scripts/product.py
& $b --background --factory-startup --python-exit-code 1 --python scripts/chapters.py
foreach ($model in 'cup','cookie','bean','latte','split') {
  & node_modules/.bin/gltf-transform.cmd meshopt "assets/source/$model.glb" "public/product/$model.glb"
}
& $b --background --factory-startup --python-exit-code 1 --python scripts/showcase.py
# Or re-render specific images: -- --only=flat,pastry,fresh,latte,story-cookie-break
node scripts/maps.mjs
```

Browser verification (`node scripts/review.mjs --poster`, `smoke.mjs`, `check-product.mjs`, `film.mjs`, `shelf.mjs`) passed on `127.0.0.1:3001`. The reference logo is 200px and remains the main macro sharpness limit until a vector master is supplied. No asset publication or external deployment.
