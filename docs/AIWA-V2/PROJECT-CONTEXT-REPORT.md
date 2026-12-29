# AIWA Café · Project context report

**Current checkpoint is Stage 8 V1. V2 showroom development has not started.** This audit covers the existing Next.js source, local art and export, original brief, V2 brief and prior QA. The project is an unofficial bilingual frontend demo. Checkout, gifts and booking are simulated. The audit served the existing output locally and did not rebuild, install, edit app code or deploy.

## Repository and documentation recovery

- Workspace C:\AIWA-Project. Branch master at 1accd96826ca1c0f7b6fcc71b9edb3944541ae49, equal to the local origin/master reference. No fetch was performed. Head is the deployment documentation commit. No staged or modified tracked files at audit entry. The untracked [V2 Master Prompt](../../AIWA-V2-Immersive-3D-Menu-Master-Prompt.md) is the supplied upgrade brief. Preserve it and the report.
- History proceeds from c1e31b3 foundation through cf07b88 complete homepage, 128854e commerce, 1251d93 Menu Pro, f20356f content pages, 3b3c4dc content page 3D, 249c5f3 ScrollCinema, 48ae9ff Command Deck/Reels/Lookbook, aef32a0 Mood/Search, 1aabd37 Builder/Gifts/Sound/Wheel. cd16689 enables export, 2ebf30b adds Workshop Archive video. Tag stage-8-checkpoint points to 862b9c7. Commit b56907b contains Stage 8 runtime fixes and QA.
- [Original Master Prompt](../../AIWA-Complete-Master-Prompt.md) defines the design, pricing sources, offline commerce and original delivery milestones. [Progress](../PROGRESS.md), [implementation notes](../IMPLEMENTATION.md), [Stage 3](../STAGE-3.md), [QA](../QA.md) and media record earlier snapshots. No PROJECT-HANDOFF.md or pre-existing V2 checkpoint files were found. Earlier reports that stop at homepage work, show 16 or 18 localized routes, or use file-backed runtime HDR are historical. Source now exposes 22 localized content routes. The reported 25 static export paths include non-content output.
- [Stage 8 QA report](../FINAL-QA-REPORT.md) records successful Pages deployment of b56907b at aiwa-cafe.pages.dev, deployment 1296019b-331f-4325-9482-9f9fcd61e403. A trailing note in the same report still says deployment awaits approval. Latest Git documentation supports the successful deployment record. Live parity and access control were not checked in this audit. Noindex is not access control.

## Architecture and feature inventory

src/app/(root) owns the default English redirect and root fallback. src/app/[locale]/layout.tsx sets native document lang/dir, metadata, hosted-local fonts, shared CSS and global ScrollCinema, Mood Wheel, toast and site polish. src/app/[locale]/[[...page]]/page.tsx validates locale/routes, renders static params, shared SiteHeader/SiteFooter and per-route component dispatch. src/components contains route UI and client animation/renderers. src/data supplies catalog, commerce mappings and bilingual copy. src/lib holds WebGL detection, flavor profile, Haversine ranking and Web Audio. src/stores/demo-order.ts holds temporary order/branch/receipt state. No active next-intl message/routing layer. Styling is Tailwind 4 plus shared and route CSS. Site Header includes locale switch, mobile drawer, bag, Ambient Sound and quick search. Footer includes links, branches, reference contacts and asset credits.

| Localized route | Current source functionality |
|---|---|
| / | ProductView/Studio five-scene real-time hero, marquee, discover, featured, bundle Pair viewer, Coffee & Cookies Story, More Than Coffee, branch cards and final CTA. HomeStorySections, Reels and Lookbook add editorial media. |
| /menu | Menu3DHero and Menu3DStage provide a separate four-chapter real-time scroll hero and catalog jump. Menu renders the Command Deck, category thumbnails, search, sort, counts, 64 product cards, sticky bag and customization. MenuCard3D tilts static concept posters. ProductDrawer adds contextual live preview for supported families, variants/addons, quantity and FlavorRadarCard/compare. |
| /mood | MoodPage, mood-copy and MoodStage3D offer four moods, three beverage styles, five treats, preview/pairing, Surprise Me, reset and bag. Site-wide MoodWheelModal is a separate SVG/CSS wheel with animated wedge alignment, suggestions and cart actions. FAB avoids checkout and footer overlap. |
| /builder | BuilderPage / builder-copy / BuilderStage3D handle hot/iced vessel, catalog base, eligible variants and bundle extras, cookie, sleeve design, randomize/reset, WebGL fallback/retry and bag. Visual sleeve settings do not establish new products. |
| /gifts | GiftsPage / gifts-copy handle three themes, 150/250/500/750 EGP demo values, local customization, card flip, sample data, PNG export and decorative pseudo-QR. No stored value or redemption. |
| /about | AboutPage and shared Page3DHero/Stage show since-2020 positioning, product stories and gallery. |
| /branches | BranchesPage, BranchLocatorCompare and branch-distance provide Stanley/Sidi Gaber, listed hours/references, maps, simulated branch selection, optional geolocation and landmark comparison. Straight-line distance and estimated times are indicative. |
| /experience | ExperiencePage includes archive videos, Focus Zone/Coffee on the Go, RewardsFlipCard / Night Spot, historical Artiva event and simulated booking. No venue submission. |
| /cart | CartPage, CartDrawer and ProductDrawer show persistent lines, quantities, edit/merge/remove, subtotal and checkout link. |
| /checkout | CheckoutPage validates frontend demo input, branch/timing/payment choices and review. No gateway or external order submission. |
| /order-confirmation | ConfirmationPage and CoffeeTicket3D render an in-memory demo receipt/reference and ticket, with missing-receipt fallback. Confirmation clears the cart once. Reload does not restore a receipt. |

QuickSearchModal uses Ctrl/Cmd+K and normalizes Arabic diacritics and letter variants. The inline Menu uses trimmed lowercase bilingual name/category matching without those extra normalizations. AmbientSoundStudio uses lib/ambient-audio.ts to synthesize rain, café and espresso sound with gain/presets/mute, starts from a gesture and disposes on unmount. No external audio files for this feature. User video is a separate subsystem. The old original-prompt audio default does not describe current optional user-initiated ambience.

## Catalog and commerce

Read-only inventory found 64 distinct IDs aiwa-001 through aiwa-064. All expected poster paths exist. Category counts are Hot Coffee 18, Herbs 3, AIWA Fresh 8, Mojito 4, Other Cold Drinks 6, Cookies & Desserts 5, Waffle 4, Extras 3, Light Bites 6, Croafel 2 and AIWA Bundles 5. All is an extra filter control, not a category. src/data/catalog.json is canonical, with prices in integer piastres and the October 17, 2026 Aklmsr snapshot disclosure. Keep source wording, supported options and references. Do not imply official recipes, allergens, current availability or prices. Do not merge legacy snapshot pricing.

menu.tsx initializes category from the canonical English category query param, with invalid values falling back to All. Query, category and base-price sort combine; results trigger the aiwa:grid-filtered event for scroll reveals. Simple items can quick-add; variant and bundle items open the drawer. Check in-place URL updates, browser back/forward, query preservation on switching locale and unified Arabic normalization before adding new navigation state. Current category initialization is mount-based.

home-bag.ts uses Zustand persist, key aiwa-bag v2, schema sanitization and v1 migration. Line identity combines product ID, option and normalized addons. Lookup reprices using the catalog and supports eligible +25 EGP bundle modifiers. Keep variant/quantity/cap, merge and edit semantics intact. demo-order is memory-only, and no checkout contact details should enter persistence, analytics or a network payload. Flavor radar is a heuristic and should not become a product truth source.

## 3D asset and runtime inventory

The current Menu catalog has **64 Blender-rendered WebPs**, 571,638 bytes total. These are concept images, not independent live 3D models. commerce-copy.ts maps all poster paths by ID. Its getProduct3DMode maps **54 products to live drawer families** at default selection (hot 16, iced 16, cookie 5, bundle 5, pastry 5, cake 7). Ten are poster-only: aiwa-017–021 tea/herbs, aiwa-038–039 water/soda and aiwa-055–057 chicken/sandwiches. Spanish Latte varies hot/iced. Family classification is code-derived, and the audit did not individually render every family for every ID. Croafel/croissant and waffle/cake sharing are visual approximations. Current Menu Hero is live but independent of catalog product viewing.

| Runtime folder / source | Assets observed |
|---|---|
| public/product | cup 47,192 bytes (paper, rim, lid, sleeve); latte 56,976 (glass, liquids, ice, splash nodes); bean 10,804; cookie 76,268; split 147,072 (fracture and chunk); croissant 109,688; cake 280,460; portafilter 20,796; pin 30,016; mosaic 36,252. These GLBs use Meshopt + quantization. Croissant and cake require EXT_texture_webp as well. |
| public/product textures | Cookie and bean albedo/normal/roughness, masked logo mark, hero poster and archived studio.hdr. Keep node names, UVs, color space and quantization transforms. |
| public/showcase, gallery, reference, reels | 21 showcase renders (~515 KB), 18 gallery WebPs (~1.53 MB), 10 directory reference images (~765 KB), 11 video/poster pairs (~29.89 MB). Videos dominate the exported file size. |
| assets/source | concept.blend, latte.blend, split.blend, showcase.blend, menu-3d.blend, pages-3d.blend and extracted/raw authoring assets. |
| downloads and input | downloaded-3d has original Sketchfab packages, Studio Small 09 EXR and Poly Haven scans. inputs/research and AIWA-Brand-Research.zip keep research and original reference images. videos, images contains owner-supplied media. Preserve original and ignored files in any workspace transfer. |

Offline scripts: product.py and chapters.py create/export base products and fracture. showcase.py, menu-3d.py and menu-64-unique.py render commerce/editorial imagery. pages-3d.py builds content props. menu-glbs.py, maps.mjs and glTF Transform optimize outputs. inspect-assets.py audits originals. fetch-polyhaven.mjs is an optional acquisition script and should not be needed to reuse existing assets. Favor new output paths for prototypes so current asset contracts stay intact.

Home choreography.ts drives five scroll chapters with GSAP/ScrollTrigger, plus bounded pointer/rotation controls. Menu uses menu-choreography.ts for four chapters (Signature Coffee, Iced & Fresh, Baked & Sweet, Explore the Menu). Content heroes use page-3d-choreography.ts for three chapters. effects.tsx includes instanced condensation/crumbs, shaped splash meshes, transparent ice/glass and steam GLSL. R3F/Drei handle GLB loading, material/scene reuse and interaction. studio-env uses a procedural one-frame 128px Lightformer environment after Stage 8, replacing the prior file HDR request. Canvas3DGuard and cached/released WebGL2 probe help preserve fallback and navigation. ScrollCinema handles immediate hero visibility, reveal/failsafe and filter events. Preserve returned cleanup, event lifetimes and independent camera ownership. Distinguish CSS card depth from live WebGL.

Credits cover CC BY 4.0 texturecan cookie and fervinas bean, unused vnouk/dabori candidates and CC0 Poly Haven Studio Small 09 and scans. Retain visible attribution and adaptation notes. Brand/participant media has separate publication rights, even given the earlier recorded deployment. Use approved originals or clearly labeled concept art. Full paths/recipes and older measurements are in the [asset manifest](../ASSET-MANIFEST.md), [credits](../ASSET-CREDITS.md), [geometry audit](../geometry-audit.json) and listing metadata.

## Toolchain, deployment and local replay

Windows x64, observed Node v26.13.1, pnpm pinned 11.25.0, installed Blender executable at C:\Program Files\Blender Foundation\Blender 5.3\blender.exe (prior Blender 5.3.1). Next 16.5.3, React 19.3.1, strict TypeScript 5.9.3, Tailwind/PostCSS 4.3.5, Three 0.188.0, Fiber 9.8.2, Drei 10.7.9, GSAP 3.15.1, Meshopt 1.3.0, Zustand 5.1.1, Radix Dialog 1.3.6, React Hook Form 7.94.0, Zod 4.6.7 and Sonner 2.0.8. Locally bundled Bricolage Grotesque, Plus Jakarta Sans and Alexandria. GLTF Transform 4.5.1, Sharp 0.35.6, ESLint 9.39.2, Prettier 3.10.3, Vitest 5.1.2, Playwright 1.66.1 and axe-playwright ^4.14.1. Exact resolutions in package.json/pnpm-lock.yaml. pnpm workspace allows reviewed native builds. Historical optional SWC restrictions and platform-specific Windows dependency warrant review only if moving hosts. Consult local Next docs as directed by AGENTS.md before editing.

next.config.ts uses static export to out. Use the loopback static server for an existing export, and Next dev for source when implementation is authorized. The legacy Next start script is inappropriate for the static output. public/_headers provides crawler/security/cache headers and public/_redirects sends / to /en. scripts/serve-out.mjs handles local HTML, RSC prefetch aliases, headers and video ranges. Cloudflare Pages configuration is documented in README and Stage 8 QA. No backend or new deployment is required.

~~~powershell
node scripts/serve-out.mjs --port 3017
# In a second PowerShell, using the existing dependencies and export
node node_modules/vitest/vitest.mjs run
$env:AIWA_BASE = 'http://127.0.0.1:3017'
node scripts/commerce.mjs
~~~

For later source verification use pnpm dev, pnpm typecheck, pnpm lint, pnpm test and pnpm build. Use pnpm install --frozen-lockfile only when dependencies are missing on a transferred workspace. Some browser scripts overwrite evidence. stage8-qa.mjs also visits the live baseline, so keep any local-only rerun separate. Read scripts/ before execution.

## Verification and known limitations

| Evidence from this audit | Outcome |
|---|---|
| Installed Vitest | 7 files and 26 tests passed. Covers catalog, bag/migration, Mood, Builder/distance, flavor, Wheel and Stage 8 regressions. |
| Edge on existing export | All 22 localized routes returned HTTP 200 and correct LTR/RTL. At 390×844 with reduced motion each document measured 390px-wide, with no page exceptions in the sweep. |
| Existing commerce.mjs | PASS. 64 unique images, search/filter/sort, totals 173/327/352 EGP, persistent bag, demo confirmation DEMO-AIWA-6121 and no reported PII leak. Live Menu Hero and live drawer verified. Script checks 320/390/768/1024/1440 widths. |
| Direct link | AIWA Fresh filter opened with eight results. An immediate unfiltered count before hydration was unreliable; the readiness-based suite verified 64. |
| Additional interactions | Builder randomize/reset and enabled add control verified. Mood surprise/add wrote two demo lines in browser storage. Gift sample and flip actions worked, and a demo PNG download was emitted (`aiwa-gift-DEMO-GIFT-9779.png`). Ambient preset updated playing state. Acoustic quality was not assessed. |

Stage 8 historically addressed invisible hero copy at load, stale reveal opacity, WebGL probe leaks, Builder errors, checkout zero-total flash, floating wheel overlaps, Arabic overflow, contrast and mid-width header crowding. Those fixes exist in source. [Final QA results](../FINAL-QA-RESULTS.json) record prior build/typecheck/lint, 100 responsive samples, zero reported axe issues across 10 sampled routes and Chromium/Chrome/Edge/Firefox checks. WebKit on Windows failed to launch (0xC0E90002). Physical iOS/Android remained untested. This audit did not rerun build, full a11y, permissions, booking, every historical clip, wheel animation, recovery matrix or live deployment.

The historical /en/menu lab baseline reported cold FCP/LCP 188/752 ms, warm LCP 324 ms, CLS .0288 and uncompressed JS/CSS/image/GLB bytes of approximately 2223/222/1054/568 KB. HDR/video transfer were zero in that sample. The 4× CPU and 1.6 Mbps case reported LCP 1340 ms. Software WebGL shader compilation produced high synthetic blocking on some routes. Prior home and Builder cold CLS exceeded .1. No new transfer or frame trace was collected here. Remeasure both locales and document device, renderer, cache, throttling, assets and actual canvas activity. Treat early Stage 2/3 profiles as superseded for the current runtime.

## Recommendations before the Immersive 3D Menu upgrade

1. Finish V2 Stage 1 documentation after owner review. Add HANDOFF, IMPLEMENTATION-PLAN, PROGRESS, QA, ASSET-MANIFEST and STEP-001 as prescribed in the V2 brief. Capture new desktop/mobile Menu Hero and catalog baselines in both locales, filter/restore cases, budget and model inventory. This report is the sole V2 audit artifact from this task.
2. Prototype one hot drink, one cold drink and one cookie **below the existing Menu Hero**. Preserve its scene, typography, controls and catalog jump. Use the existing brand palette, fonts and lighting direction. Present rendered desktop and mobile proof for the brief's required owner review before scaling.
3. Build the 64-ID visual registry separately from pricing and copy. Use appropriate silhouettes/materials for tea, juice, soda, coffee, bakery, waffle, sandwich and dessert rather than generic vessel recolors. Record family, variant, framing, quality tier, fallback, provenance and live coverage. Reuse existing posters, approved assets and Blender recipes.
4. Integrate one lazy shared catalog renderer for active and adjacent products only. Give it explicit camera modes and cancellation, bounded DPR, nearby preloads, demand/visibility gating and context recovery. Retain separate existing Hero renderer and controller. Preserve instant filter semantics and stable state while assets load.
5. Build accessible focus, next/previous, touch and keyboard controls and localized Immersive/Quick modes. Both should share filters, links, selected ID, pricing and bag. Reuse existing ProductDrawer/cart contracts. Cover reduced motion, no WebGL, failed lazy assets, focus restoration, browser navigation, mobile scrolling and rapid changes.
6. Regress the protected hero, home, Mood/Wheel, Cup Studio, gifts, sound, content routes and demo checkout. Add registry, mode/filter, selection and animation cleanup tests. Measure real improvement against baseline and verify visual results in Chromium/Firefox/WebKit where available. Keep the demo local for the upgrade unless separately authorized.

**Stop point:** audit/report only. The next proposed work is completing V2 Stage 1 baseline documentation after review, then the three-product prototype. No V2 implementation or deployment was performed.

