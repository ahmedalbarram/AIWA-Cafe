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
> **Stage 8 lighting update:** At runtime, all 7 interactive 3D stages now use the **0 KB procedural `<StudioEnvironment>`** (`src/components/studio-env.tsx`, Drei `<Environment resolution={128} frames={1}>` + warm `<Lightformer>` softboxes), eliminating the `1.57 MB` external `/product/studio.hdr` download across every route. `public/product/studio.hdr` (CC0 Poly Haven `studio_small_09`, 1024×512 HDR) is retained strictly as an offline/Blender reference file (`0 KB` runtime transfer verified). On-demand R3F renderer caps DPR at `1.65`. `public/product/poster.webp` regenerated from the upgraded live 3D scene via `node scripts/review.mjs --poster`.

## Blender Cycles renders (`public/showcase/`)

All 9 concept visuals rendered with Blender 5.3.1 Cycles CPU (**32 samples**, **OpenImageDenoise**, adaptive sampling, `640×640` transparent WebP quality 90, AgX color management, lit by the CC0 `studio_small_09_4k.exr` HDRI + warm key/rim/fill area lights):

- `flat.webp` (13.8 KB): porcelain mug with outer-wall joined handle, crema bump, microfoam rosetta latte art
- `cookie.webp` (37.0 KB), `velvet.webp` (37.9 KB), `cocoa.webp` (37.1 KB): real `cookie.glb` + PBR maps + subsurface + irregular sculpted chocolate/white-chocolate chunks
- `pastry.webp` (20.0 KB): curved laminated croissant with deeper baked color ramp & procedural flaky crust bump
- `latte.webp` (16.4 KB) & `fresh.webp` (16.9 KB): thin-wall clear tumbler (`IOR 1.04`), layered liquids, melted ice, condensation droplets, mint leaves on `fresh`
- `story-espresso.webp` (24.3 KB): bespoke macro shot of upgraded `cup.glb` (corrugated sleeve + `mark.png`) + orbiting PBR roasted beans (Section 6 Story)
- `story-cookie-break.webp` (25.1 KB): bespoke macro shot of upgraded `split.glb` broken cookie halves + floating crumbs (Section 6 Story & Order Confirmation)

## Milestone 4 Menu Blender Cycles renders (`public/showcase/` via `scripts/menu-3d.py`)

All 8 remaining menu categories rendered with Blender 5.3.1 Cycles CPU (**24 samples**, **OpenImageDenoise**, `512×512` transparent WebP quality 90, AgX, CC0 `studio_small_09_4k.exr` HDRI, saved in `assets/source/menu-3d.blend`):

- `tea-herbs.webp` (11.6 KB): thin-wall glass mug, saucer, amber tea infusion, cinnamon stick & mint (`Tea`, `Milk Tea`, `Herbs`)
- `mojito.webp` (11.0 KB): tall iced glass, lime-mint emerald layers, ice, lime wedge, mint, straw & condensation (`Mojito`)
- `frappe-shake.webp` (8.6 KB): dome-lid iced cup, mocha-caramel blend, whipped cream swirl & straw (`Smoothie`, `Milkshake`, `Frappe`)
- `soda-water.webp` (8.5 KB): chilled sparkling bottle with pivoted metallic cap, minimal yellow label & condensation (`Water`, `V7 Soda`)
- `waffle.webp` (11.7 KB): bmesh pocketed Belgian waffle, continuous chocolate/caramel drizzle ribbons & cream scoop (`Waffle`)
- `dessert-cake.webp` (12.4 KB): dark molten lava chocolate cake on plate with drips & cream scoop (`Molten Cake`, `Cheesecake`, `Ice Cream`)
- `sandwich.webp` (10.6 KB): toasted panini with grill marks, cheese, greens & chicken on wood board (`Grilled Chicken`, `Sandwiches`)
- `croafel.webp` (12.0 KB): flattened pressed caramelized croafel with waffle dimples & cream dollop (`Croafel`)

Combined with the 7 showcase renders above, **all 64 menu items** now display a category-appropriate Blender 5.3.1 3D concept render clearly badged `3D Concept` / `مجسم 3D توضيحي` (zero generic placeholders).

## Real-time GLBs for Menu 3D Stage & ProductDrawer (`public/product/`)

Added 2 real photoscanned [Poly Haven CC0](https://polyhaven.com/license) GLBs exported via `scripts/menu-glbs.py` and compressed with `gltf-transform optimize --compress meshopt --texture-compress webp --texture-size 512`:

| Runtime GLB | Source | Raw → Optimized KB | Triangles |
|---|---|---:|---:|
| `croissant.glb` | Poly Haven `croissant` (CC0) | 2,215.0 → 107.1 KB | 1,990 |
| `cake.glb` | Poly Haven `strawberry_chocolate_cake` (CC0) | 2,962.8 → 273.9 KB | 13,998 |

## 64 Unique Per-Product Blender Cycles Renders (`public/menu-3d/`)

Generated via `scripts/menu-64-unique.py` (`400×400`, `14 samples` + OIDN, adaptive sampling `0.03`, `AgX`, CC0 `studio_small_09_4k.exr` HDRI). Every single catalog item (`aiwa-001.webp` .. `aiwa-064.webp`) has its own unique render recipe combining Poly Haven CC0 scans (`croissant`, `strawberry_chocolate_cake`, `carrot_cake`, `food_lime_01`, `lemon`, `food_pomegranate_01`, `wooden_cutting_board`), `cookie.glb`, `cup.glb`, `bean.glb`, and custom sculpted vessels/garnishes. Total size: **493 KB** (~7.7 KB average).

## Interactive 3D inside Menu Hero & `ProductDrawer`

- **Menu 3D Hero Stage (`src/components/menu-3d-hero.tsx`, `src/components/menu-3d-stage.tsx`):** Single demand-rendered R3F `<Canvas>` combining `cup.glb`, `latte.glb`, `cookie.glb`, `bean.glb`, `croissant.glb`, and `cake.glb`. Driven by **GSAP ScrollTrigger** + drag rotation + pointer parallax + smooth **category spotlight tweening** (`Hot Coffee` → cup, `Light Bites` → real croissant, `Extras`/`Waffle` → real cake, `Cookies` → cookie, `Cold`/`Fresh`/`Mojito` → iced tumbler, `Bundles` → cup + cookie).
- **3D Floating Menu Cards (`src/components/menu-card-3d.tsx`):** Pointer-driven `perspective` / `preserve-3d` tilt, `translateZ` floating product pop-out, dynamic radial sheen, reactive grounded shadow, subtle ambient float, and GSAP staggered card reveal.
- **`ProductDrawer` 6-mode 3D (`src/components/drawer-3d-preview.tsx`):** Supports `hot`, `iced`, `cookie`, `bundle`, `pastry` (`croissant.glb`), and `cake` (`cake.glb`); auto-enables live 3D on WebGL2 non-reduced-motion devices with instant unique `/menu-3d/<id>.webp` backdrop.

## Public Reference Images (`public/reference/`, Milestone 5)

Copied untouched (watermarks preserved) from `inputs/research/AIWA-Research/assets/` strictly for private demo review on `/about`, `/branches`, and `/experience`:

| Runtime file | Source file in research pack | Size (bytes) | Usage |
|---|---|---:|---|
| `espresso-open.jpg` | `gallery-61dff467.jpg` | 50,624 | About reference gallery (historical opening-hours promo) |
| `espresso-morning.jpg` | `gallery-cc55fc06.jpg` | 50,059 | About Coffee Story |
| `cookies-stack.jpg` | `gallery-352a0675.jpg` | 51,423 | About Cookie Story |
| `cookie-crunch.jpg` | `gallery-c79b09a9.jpg` | 90,233 | About reference gallery |
| `lifestyle-vibes.jpg` | `gallery-b99304e6.jpg` | 154,336 | About Lifestyle & Experience hero |
| `lifestyle-morning.jpg` | `gallery-911dc895.jpg` | 51,629 | About Lifestyle & Experience Focus Zone (historical Oct promo) |
| `stanley-map-cup.jpg` | `gallery-b6284803.jpg` | 159,929 | Branches Stanley card (public graphic, not storefront photo) |
| `drinks-mood.jpg` | `gallery-bc701df3.jpg` | 77,226 | About & Experience reference gallery |
| `mojito-cherry.jpg` | `gallery-524b46ad.jpg` | 38,512 | About & Experience reference gallery |
| `lemon-mint.jpg` | `gallery-f7a340bf.jpg` | 41,320 | About & Experience reference gallery |

No official storefront photo was supplied for Sidi Gaber Railway Station. `/branches` displays a clearly labeled **concept map-cup illustration** (`public/showcase/sidi-gaber-map-cup.webp`, width `960px` WebP) designed to pair visually with Branch 01 (`stanley-map-cup.jpg`) and explicitly badged `"Concept map graphic · not an official storefront photo"`. Verified coordinates (`31.2192797, 29.943078`, `6W9V+P68`) remain unchanged.

## Milestone 5 Bespoke Blender 5.3.1 3D Upgrade (`scripts/pages-3d.py`, `assets/source/pages-3d.blend`)

Added 3 custom real-time Meshopt GLBs (`public/product/`, **87.1 KB total**) and 3 transparent `512×512` Cycles WebP floating card badges (`public/showcase/`, `24 samples` + OIDN, `AgX`, CC0 `studio_small_09_4k.exr` HDRI):

| Asset | Size | Nodes / purpose |
|---|---:|---|
| `public/product/portafilter.glb` | 20.8 KB | `Basket` (incl. twin spout), `CoffeePuck`, `Collar`, `Handle` — About 3-chapter hero |
| `public/product/pin.glb` | 30.0 KB | `PinBody`, `PinCore`, `RingInner`, `RingOuter` — Branches 3-chapter hero |
| `public/product/mosaic.glb` | 36.3 KB | `Tray`, `TilesGold`, `TilesCream`, `TilesBrown`, `Shards` (`gltf-transform meshopt`, all 5 nodes preserved) — Experience 3-chapter hero |
| `public/showcase/badge-pin.webp` | 18.8 KB | Floating 3D prop on Branches cards & hero fallback |
| `public/showcase/badge-mosaic.webp` | 19.4 KB | Floating 3D prop on Experience archived workshop card & hero fallback |
| `public/showcase/badge-focus.webp` | 13.0 KB | Floating 3D prop (minimalist laptop w/ keycaps + mini AIWA cup) on Stanley Focus Zone card |

See [credits](ASSET-CREDITS.md). Meshopt decoding uses the local Three loader via Drei.

## Homepage Interactive 3D Café Reels (`public/reels/`, user-supplied)

Copied unchanged (never deleted from `videos, images/`) with `450×800` WebP poster frames extracted via Chromium + `sharp` (`preload="none"` so zero video bytes load until hover or tap):

| Runtime MP4 | Source in `videos, images/` | Size | Poster WebP |
|---|---|---:|---|
| `espresso-craft.mp4` | `VID_20261226_042326_101.mp4` | 493 KB | `espresso-craft.webp` (13.7 KB) |
| `aiwa-cup-ring.mp4` | `VID_20261226_042342_024.mp4` | 3.84 MB | `aiwa-cup-ring.webp` (36.6 KB) |
| `lemon-mint-blend.mp4` | `VID_20261226_042329_157.mp4` | 698 KB | `lemon-mint-blend.webp` (16.1 KB) |
| `focus-roast.mp4` | `VID_20261226_035409_742.mp4` | 3.78 MB | `focus-roast.webp` (49.1 KB) |
| `mojito-share.mp4` | `VID_20261226_035237_436.mp4` | 1.40 MB | `mojito-share.webp` (31.1 KB) |
| `artiva-workshop.mp4` | `VID_20261226_035118_411.mp4` | 2.28 MB | `artiva-workshop.webp` (68.7 KB) |
| `cafe-hangout.mp4` | `VID_20261226_035333_376.mp4` | 7.37 MB | `cafe-hangout.webp` (32.8 KB) |
| `table-shoot.mp4` | `VID_20261226_042340_349.mp4` | 999 KB | `table-shoot.webp` (18.7 KB) |
| `stanley-storefront.mp4` | `VID_20261226_042351_602.mp4` | 3.80 MB | `stanley-storefront.webp` (21.9 KB, archived promo overlay inside clip — used on Homepage Stanley branch card video toggle) |
| `rewards-night.mp4` | `VID_20261226_035219_889.mp4` | 796 KB | `rewards-night.webp` (22.5 KB, yellow AIWA rewards card + tabletop games reel — used on `/experience` Rewards & Night Spot section) |
| `mosaic-guests.mp4` | `VID_20261226_035044_177.mp4` | 3.30 MB | `mosaic-guests.webp` (52.0 KB, Artiva Mosaic Workshop guests displaying finished piece — used on `/experience` Workshop Archive section) |

## Clean Brand Photography (`public/gallery/`, 18 unique WebP files, 1.49 MB total)

Optimized from `videos, images/` (originals untouched, duplicate `IMG_20261226_042401_018.jpg` skipped) at max width `960px` WebP quality `84` for the Homepage fashion-editorial **Best Shots from AIWA** Lookbook (`12` featured + Lightbox), **`/about`** (story splits + `9`-card gallery), and **`/experience`** (highlights + `6`-card archive moments):

`dirty-espresso.webp`, `artiva-bedazzling.webp`, `espresso-pull.webp`, `latte-pour.webp`, `cookies-latte.webp`, `focus-laptop.webp`, `mocha-frappe.webp`, `latte-story.webp`, `croissant-layers.webp`, `lemon-mint-glass.webp`, `refresh-mind.webp`, `mojito-cherry.webp`, `mojito-classic.webp`, `lemon-mint-table.webp`, `morning-routine.webp`, `coffee-day-wall.webp`, `glimpse-morning.webp`, `good-drinks-vibes.webp`.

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
