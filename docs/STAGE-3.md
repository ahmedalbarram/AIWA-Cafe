# Five-chapter hero review

The homepage at /en or /ar uses one demand-rendered R3F canvas. ScrollTrigger maps native scroll through a sticky section onto one GSAP timeline. The short opening dolly and bounded desktop pointer offset are additive. Rotation controls operate on a separate parent. Chapter buttons and Skip intro work independently of dragging. Reduced motion, context loss and failed model loading preserve the Stage 2 poster and menu link.

| Progress | Chapter | Action |
| --- | --- | --- |
| 0–15% | Good Coffee | Hot cup, steam shader and orbit |
| 15–35% | Hello, Yellow | Gold stage, bean orbit and product grouping |
| 35–60% | Iced Latte | Separate tumbler, milk, coffee, ice and lid with shaped liquid ribbons |
| 60–80% | Good Cookies | Two matching halves open around a jagged seam and instanced crumbs |
| 80–100% | Good Mood | Group portrait, menu link and marquee |

The liquid ribbons are animated geometry. The ice uses an original bevelled cube. The new concept packaging is illustrative. See ASSET-CREDITS.md for the licensed texturecan cookie, fervinas beans and Poly Haven lighting. The cookie was further bisected, capped and deformed for the fracture. The same two aligned halves appear before and after the break.

## Rebuild

Run after the Stage 2 source export. The raw cookie GLB in assets/source supplies the original UV coordinates. The script writes latte.blend and split.blend in that directory.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/chapters.py
foreach ($model in 'latte','split') {
  & node_modules/.bin/gltf-transform.cmd meshopt "assets/source/$model.glb" "public/product/$model.glb"
}
```

latte.glb shrank from 156.84 KB to 36.78 KB and split.glb from 456.97 KB to 105.4 KB. The latter replaces cookie.glb in the runtime load list.

Run node scripts/film.mjs against port 3001 to capture and test the five chapter positions, reverse scroll and skip link. Set AIWA_BASE for another loopback port. The review sheets are [English](en-film.png) and [Arabic](ar-film.png). Viewport tests run in Edge on desktop hardware. Physical device profiling and other browser engines remain separate checks.
