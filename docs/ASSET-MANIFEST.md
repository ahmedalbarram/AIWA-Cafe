# Stage 2 product view

Review [desktop](product.png), [turned cup](turned.png) and [Arabic mobile](product-ar.png). This checkpoint covers one hot cup with cookie and beans. The iced drink, split cookie, liquid choreography and five chapters await product approval.

| Runtime geometry | Source | GLB before → after Meshopt | Surface |
|---|---|---|---|
| cup.glb | Original Blender lathe | 154.2 → 31.3 KB | Paper, Lip and Lid nodes, procedural curved mark and drinking slot |
| cookie.glb | texturecan, 14,048 imported triangles | 332.5 → 76.3 KB | 1024² color, normal and roughness, added chocolate pieces |
| bean.glb | fervinas, 1,200 imported triangles | 29.0 → 10.8 KB | 512² color, normal and roughness, reused geometry |

See [credits](ASSET-CREDITS.md). Runtime files live in public/product. Meshopt decoding uses the local Three loader via Drei. The HDR accounts for 1.61 MB of the roughly 2.2 MB product payload. The on-demand renderer caps DPR at 1.65. The stage uses 19 draw calls. A 24-frame requestAnimationFrame sample during rotation at 390×844 with a 592² buffer on Intel HD 620 gave 16.6 ms median and 20.6 ms p95. This measures browser scheduling on desktop, not physical phone GPU timings. See [measurements](product-profile.json).

## Rebuild from the project root

Use the private extracted paths in scripts/product.py. Blender writes assets/source/concept.blend and raw GLBs. Back up any hand edits to generated files first.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/product.py
foreach ($model in 'cup','cookie','bean') {
  & node_modules/.bin/gltf-transform.cmd meshopt "assets/source/$model.glb" "public/product/$model.glb"
}
node scripts/maps.mjs
pnpm dev --port 3001
```

In a second terminal run each script separately with the server on 3001. The review uses Edge and captures a transparent WebP from the actual scene.

```powershell
node scripts/review.mjs --poster
node scripts/check-product.mjs
node scripts/smoke.mjs
```

The app serves a still while loading, on context loss, and for reduced motion. R3F uses demand rendering. ScrollTrigger rotates the outer group. Drag and accessible buttons rotate the inner cup independently. The reference logo is 200px and limits macro sharpness. No asset publication or external deployment.
