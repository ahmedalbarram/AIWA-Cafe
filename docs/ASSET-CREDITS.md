# Asset provenance and rights

Brand raster logo copied unchanged from supplied research: inputs/research/AIWA-Research/assets/logo-06578d20.png. Source URLs and collection context are preserved in the supplied Brand-Research.md. All 15 references are third-party directory/social copies, some watermarked; no publication/commercial rights established. Used only in local private concept. Obtain authorized originals and vector logo before publication. Palette is proposed creative direction, not an official brand guide.

## Stage 2

Sketchfab API metadata saved as docs/<model-id>.json. All four listings explicitly give [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Author, geometry count and title were compared with the supplied references and imports. The archives did not include signed hashes or separate licenses.

- [Coffee bean by fervinas](https://sketchfab.com/3d-models/coffee-bean-pbr-ac5f051f20fa4912bfe100d6ae98ef82) — normalized, recompressed and retextured for this study.
- [Cookie with Chocolate Chips by texturecan](https://sketchfab.com/3d-models/cookie-with-chocolate-chips-e1d57f68aa7941889cc4afdb3f24a5d8) — normalized, recompressed and retextured for this study.
- [Chocolate chip cookie by vnouk](https://sketchfab.com/3d-models/chocolate-chip-cookie-3ae99c97ea2a42f68c735c13d5a3b34c) — archived, unused.
- [Ice Cube by dabori](https://sketchfab.com/3d-models/ice-cube-9843aff0343c45ad9aa2ba671b8feda6) — archived, unused.
- [Studio Small 09 by Sergej Majboroda](https://polyhaven.com/a/studio_small_09) under [CC0](https://polyhaven.com/license), reduced from the supplied 4K EXR to a 1024×512 Radiance map.
- Original concept cup with a curved decal using the supplied raster with circular alpha mask. The header uses the unchanged reference. No official packaging claimed.
- Fontsource variable Bricolage Grotesque, Plus Jakarta Sans and Alexandria are locally bundled under OFL. See installed package licenses.

## Homepage collection

Blender 5.3.1 Cycles renders in public/showcase are private concept illustrations. The mug, foam, cold drinks and pastry are procedural models from scripts/showcase.py. The cookie variants use the texturecan model credited above, with new tints and modeled chunks. The interactive bundle view uses the original concept cup, texturecan cookie, fervinas beans and Poly Haven environment with the same credits linked in the footer.

Rebuild with Blender in background mode using scripts/showcase.py after producing the source cookie GLB and maps. This regenerates the WebP images and assets/source/showcase.blend. The seven 480px WebP files total 127,420 bytes. The WebGL pair is loaded on approach, shares cached assets and uses on-demand rendering. Reduced motion uses the still illustrations.
