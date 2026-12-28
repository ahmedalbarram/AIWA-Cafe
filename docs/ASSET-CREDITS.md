# Asset provenance and rights

Brand raster logo copied unchanged from supplied research: inputs/research/AIWA-Research/assets/logo-06578d20.png. Source URLs and collection context are preserved in the supplied Brand-Research.md. All 15 references are third-party directory/social copies, some watermarked; no publication/commercial rights established. Used only in local private concept. Obtain authorized originals and vector logo before publication. Palette is proposed creative direction, not an official brand guide.

## Stage 2

Sketchfab API metadata saved as docs/<model-id>.json. All four listings explicitly give [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Author, geometry count and title were compared with the supplied references and imports. The archives did not include signed hashes or separate licenses.

- [Coffee bean by fervinas](https://sketchfab.com/3d-models/coffee-bean-pbr-ac5f051f20fa4912bfe100d6ae98ef82) — normalized, recompressed and retextured for this study.
- [Cookie with Chocolate Chips by texturecan](https://sketchfab.com/3d-models/cookie-with-chocolate-chips-e1d57f68aa7941889cc4afdb3f24a5d8) — normalized, recompressed and retextured for this study.
- [Chocolate chip cookie by vnouk](https://sketchfab.com/3d-models/chocolate-chip-cookie-3ae99c97ea2a42f68c735c13d5a3b34c) — archived, unused.
- [Ice Cube by dabori](https://sketchfab.com/3d-models/ice-cube-9843aff0343c45ad9aa2ba671b8feda6) — archived, unused.
- [Studio Small 09 by Sergej Majboroda](https://polyhaven.com/a/studio_small_09) under [CC0](https://polyhaven.com/license), reduced from the supplied 4K EXR to a 1024×512 Radiance map (`public/product/studio.hdr`). Used for offline Blender Cycles renders and archived as a reference; runtime WebGL stages switched in Stage 8 to procedural `<StudioEnvironment>` softboxes (`0 KB` runtime transfer).
- Original concept cup with a curved decal using the supplied raster with circular alpha mask. The header uses the unchanged reference. No official packaging claimed.
- Fontsource variable Bricolage Grotesque, Plus Jakarta Sans and Alexandria are locally bundled under OFL. See installed package licenses.

## Homepage collection

Blender 5.3.1 Cycles renders in public/showcase are private concept illustrations. The mug, foam, cold drinks and pastry are procedural models from scripts/showcase.py. The cookie variants use the texturecan model credited above, with new tints and modeled chunks. The interactive bundle view uses the original concept cup, texturecan cookie, fervinas beans and Poly Haven environment with the same credits linked in the footer.

Rebuild with Blender in background mode using scripts/showcase.py after producing the source cookie GLB and maps. This regenerates the WebP images and assets/source/showcase.blend.

## Poly Haven CC0 3D models (Menu 3D Stage & 64 unique renders)

All 8 photoscanned 3D models downloaded from [Poly Haven](https://polyhaven.com/) via `scripts/fetch-polyhaven.mjs` into `downloaded-3d/polyhaven/` (manifest saved alongside) under [CC0 (Public Domain)](https://polyhaven.com/license):

- [Croissant](https://polyhaven.com/a/croissant) — optimized into runtime `public/product/croissant.glb` (107.1 KB Meshopt + 512px WebP PBR) and used in `Light Bites` / `Croafel` renders
- [Strawberry Chocolate Cake](https://polyhaven.com/a/strawberry_chocolate_cake) — optimized into runtime `public/product/cake.glb` (273.9 KB Meshopt + 512px WebP PBR) and used in `Molten Cake` render
- [Carrot Cake](https://polyhaven.com/a/carrot_cake) — used in `Cheesecake` render
- [Tea Set 01](https://polyhaven.com/a/tea_set_01) — archived locally in `downloaded-3d/polyhaven/`
- [Food Lime 01](https://polyhaven.com/a/food_lime_01) — used in `Lemon Mint` and `Mojito Classic` renders
- [Lemon](https://polyhaven.com/a/lemon) — used in `Mix Herbs`, `Strawberry Lemonade`, and `Lemon` renders
- [Food Pomegranate 01](https://polyhaven.com/a/food_pomegranate_01) — used in `Mojito Pomegranate` render
- [Wooden Cutting Board](https://polyhaven.com/a/wooden_cutting_board) — used in `Turkey & Cheese Croissant` and all 3 sandwich renders

The 64 unique per-product Blender 5.3.1 Cycles renders live in `public/menu-3d/aiwa-001.webp` through `aiwa-064.webp` (493 KB total, rebuilt via `scripts/menu-64-unique.py`). All are concept illustrations, not photographs of actual AIWA branch inventory.

## Milestone 5 Public Reference Copies (`public/reference/`)

Ten untouched reference JPEGs (`espresso-open.jpg`, `espresso-morning.jpg`, `cookies-stack.jpg`, `cookie-crunch.jpg`, `lifestyle-vibes.jpg`, `lifestyle-morning.jpg`, `stanley-map-cup.jpg`, `drinks-mood.jpg`, `mojito-cherry.jpg`, `lemon-mint.jpg`) were copied directly from `inputs/research/AIWA-Research/assets/` (public Aklmsr directory copies, original watermarks preserved) solely for the local private demo pages (`/about`, `/branches`, `/experience`). Official brand permission and clean high-resolution originals are required before any public or commercial release.

## Milestone 5 Bespoke Blender 5.3.1 3D Assets (`scripts/pages-3d.py`)

`portafilter.glb`, `pin.glb`, `mosaic.glb`, `badge-pin.webp`, `badge-mosaic.webp`, and `badge-focus.webp` are original procedural models created in Blender 5.3.1 for this private demo and lit by the CC0 `studio_small_09_4k.exr` HDRI (Sergej Majboroda / Poly Haven). All are concept illustrations, not official packaging or venue photographs.

## Branch 02 Concept Map-Cup Illustration (`public/showcase/sidi-gaber-map-cup.webp`)

AI-generated overhead editorial concept graphic pairing visually with `public/reference/stanley-map-cup.jpg`, depicting a stylized street map of Sidi Gaber Railway Station / Abou Quer Street and a warm-cream AIWA cup with kraft sleeve. Strictly labeled `"Concept map graphic · not an official storefront photo"` — not an official storefront photograph or verified brand artwork. Replace with official branch photography before any public launch.

## User-Supplied Brand Reels (`public/reels/`)

Eight vertical `.mp4` reels (`espresso-craft`, `aiwa-cup-ring`, `lemon-mint-blend`, `focus-roast`, `mojito-share`, `artiva-workshop`, `cafe-hangout`, `table-shoot`) and their derived `450×800` WebP poster frames were supplied directly by the user inside `videos, images/` for this private interactive demo. Obtain explicit publication rights and customer/participant consent before any public or commercial deployment.

`stanley-storefront.mp4` (`VID_20261226_042351_602.mp4`) and its derived `640×400` WebP poster (`stanley-storefront.webp`) are likewise user-supplied from `videos, images/` for the Homepage Stanley branch preview toggle; archived promo text visible inside the clip is not an active offer.

`rewards-night.mp4` (`VID_20261226_035219_889.mp4`, poster `rewards-night.webp`) and `mosaic-guests.mp4` (`VID_20261226_035044_177.mp4`, poster `mosaic-guests.webp`) complete 100% of all 30 unique user-supplied media assets from `videos, images/` for `/experience` (AIWA Rewards & Night Spot concept section and Workshop Archive clip). Obtain publication rights and participant consent before any public launch.

## User-Supplied Brand Photography (`public/gallery/`)

Eighteen unique brand photographs converted to WebP (`max 960px`, quality `84`, duplicate `IMG_20261226_042401_018.jpg` skipped) from the user-supplied `videos, images/` folder for the Homepage Lookbook, `/about`, and `/experience`. Strictly for private interactive concept review; obtain publication permissions before any public launch.
