# AIWA Café demo — progress log

Hand-off file. Update after each completed step. Newest entry first.

## 2026-12-29 — AIWA V2 (Stages 1–6) Complete, Pushed & Live on Cloudflare Pages

Completed all 6 AIWA V2 stages (`STEP-001` → `STEP-025`) with owner approval, committed and pushed **`f1d6f8d`** to `origin/master`, and deployed live to **Cloudflare Pages** (`aiwa-cafe`):

- **Live V2 Cloudflare Pages deployment:** `3573e272-f956-4a8d-a9d9-9e78ab7f153b` (`https://3573e272.aiwa-cafe.pages.dev` → `https://aiwa-cafe.pages.dev`, `status: success`, `335` manifest entries = `313` files / `312` unique hashes / `39.63 MB` + `22` Next.js 16 RSC dot-aliases, `127/127` changed hashes uploaded / `4.02 MB` delta). Verified live (`LIVE_V2_VERIFY_OK`): `/` `302 → /en`, `/en`, `/ar`, `/en/menu`, `/ar/menu`, `/en/builder`, `/ar/builder` `200`, all 5 security headers active, `/product/short.glb` (`model/gltf-binary`), `64` items, Fullscreen & Focus Mode working, `studioHdrRequests: 0`, `failedUrls: []`, `errors: []`, `overflow: false`.
- **What shipped in V2 (`f1d6f8d`):**
  - **64/64 unique live 3D Menu Showroom (`/menu`):** Full-screen damped-scroll showroom covering all 64 products across 11 categories (`27` GLBs, `16` new Stage 3 Blender + Meshopt GLBs, `7` windowed GLBs on cold open), mixed non-grouped discovery order + **Shuffle**, animated dark-glass **Category Picker Popover**, 11 category studio environments, bilingual live search, native **Fullscreen** toggle, and preserved **Quick Menu (`?view=quick`)** / **Classic Hero (`?view=classic`)**.
  - **Stage 5 — Product Focus Mode:** Centered desktop split modal (`1040px`, fixed AR RTL centering) / mobile bottom sheet (fixed `×` spacing) with 360° `OrbitControls`, bounded zoom, reset, azimuth nudge, exploded/detail pose, dual hot→cold swap, single active WebGL canvas (`Showroom` paused while open), store-confirmed `"aiwa:bag-added"` pulse, and focus restoration.
  - **Homepage Hero polish:** Restored large display headline sizing on short laptops (`1280×515`), balanced 3D cup framing, fixed sticky header offset (`65px` desktop / `58px` mobile), and fixed `F5` reload jump/reset to Scene 1 (`scrollY = 0`).
  - **Stage 6 QA & Performance:** `pnpm typecheck`, `pnpm lint` (`0` warnings), `pnpm test` (`10` files / `36/36`), `pnpm build` (`25/25` static paths), `coverage.mjs` (`64/64 verified, 0 pending`), `/en/menu@1440` `3.29 MB` (`-20%` vs V1 `4.10 MB`), CLS `0.0007`, LCP `1284ms` (`520ms` mobile), HTTP 500 GLB failure-injection recovery, `0` **axe-core WCAG 2.2 AA** violations across 4 states, **Chromium & Firefox PASS** (`WebKit` honestly documented `BLOCKED_ENV` `spawn UNKNOWN` on Windows), `24/24` routes HTTP `200`, and all regression suites passing (`COMMERCE_E2E_OK`, `173/327/352 EGP`, `piiLeak: false`).
- **Docs:** [STEP-025](AIWA-V2/checkpoints/STEP-025.md), [HANDOFF](AIWA-V2/HANDOFF.md), [AIWA V2 PROGRESS](AIWA-V2/PROGRESS.md), [AIWA V2 QA](AIWA-V2/QA.md), [ASSET-MANIFEST](AIWA-V2/ASSET-MANIFEST.md).

## 2026-12-28 — Stage 8: Final QA, Optimization & Client Demo Readiness

Completed Stage 8 autonomous QA, critical fixes, performance/a11y optimization, regression verification, documentation synchronization, GitHub push (`b56907b` + tag `stage-8-checkpoint`), and live Cloudflare Pages deployment:

- **Live Stage 8 Cloudflare Pages deployment:** `1296019b-331f-4325-9482-9f9fcd61e403` (`status: success`, `316` manifest entries = `292` files + `24` RSC dot-aliases, `110` changed hashes uploaded / `2.64 MB` delta). Verified live on `https://aiwa-cafe.pages.dev`: `/` `302 → /en`, `/en` & `/ar` `200`, all 5 security headers live (`X-Robots-Tag`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`), `studioHdrRequests: 0`, `heroOpacity: 1` on `/en`, `/ar`, `/en/menu`, `/ar/builder`, `/en/experience`, `failedUrls: []`, `errors: []`, `overflow: false`.

- **Safety checkpoint:** Tagged `stage-8-checkpoint` at `862b9c7` before any Stage 8 edits.
- **Tooling & local preview:** Added `@axe-core/playwright@4.14.1` (`devDependencies`), created [serve-out.mjs](file:///c:/AIWA-Project/scripts/serve-out.mjs) (`pnpm preview`, mirrors Cloudflare clean URLs, `/` → `302 /en`, Next.js 16 RSC dot-aliases, video Range requests, MIME types, and `public/_headers`), and added [stage8-qa.mjs](file:///c:/AIWA-Project/scripts/stage8-qa.mjs) + [stage8-regressions.test.ts](file:///c:/AIWA-Project/tests/stage8-regressions.test.ts).
- **Critical Fix #1 — Hero & Section Visibility (`opacity: 0` trap):** Rewrote [scroll-cinema.tsx](file:///c:/AIWA-Project/src/components/scroll-cinema.tsx) / [scroll-cinema.css](file:///c:/AIWA-Project/src/app/scroll-cinema.css) (immediate hero reveal `0.92 → 1` with `850ms` failsafe, `once: true` section triggers + `IntersectionObserver` watchdog) and updated [choreography.ts](file:///c:/AIWA-Project/src/components/choreography.ts), [menu-choreography.ts](file:///c:/AIWA-Project/src/components/menu-choreography.ts), and [page-3d-choreography.ts](file:///c:/AIWA-Project/src/components/page-3d-choreography.ts) so Scene 1 titles start at `>= 0.85` opacity instead of `0.10–0.12`.
- **Critical Fix #2 — 3D Cup Studio Stability & `-1.57 MB` Procedural Lighting:** Created [webgl.ts](file:///c:/AIWA-Project/src/lib/webgl.ts) (`hasWebGL2()` single probe w/ immediate `loseContext()`), [canvas-3d-guard.tsx](file:///c:/AIWA-Project/src/components/canvas-3d-guard.tsx) (`Canvas3DGuard` error boundary), and [studio-env.tsx](file:///c:/AIWA-Project/src/components/studio-env.tsx) (`<StudioEnvironment>` `0 KB` procedural softboxes replacing `1.57 MB` `/product/studio.hdr` runtime download). Applied across `/builder` and all 6 other 3D stages + added `Retry 3D preview` button in [builder-page.tsx](file:///c:/AIWA-Project/src/components/builder-page.tsx).
- **Fix #3 — Header Hierarchy Polish:** Added subtle desktop divider, compacted `Cup`/`Gifts` icons `<= 1380px`, and hid redundant `Explore menu` CTA `<= 1120px` in [home-complete.css](file:///c:/AIWA-Project/src/app/home-complete.css).
- **Fix #4 — Route- & Footer-Aware Mood Wheel FAB:** Added `shouldShowMoodWheelFab(pathname)` in [mood-wheel.ts](file:///c:/AIWA-Project/src/data/mood-wheel.ts); updated [mood-wheel-modal.tsx](file:///c:/AIWA-Project/src/components/mood-wheel-modal.tsx) & [mood-wheel.css](file:///c:/AIWA-Project/src/app/mood-wheel.css) (hidden on `/cart`, `/checkout`, `/order-confirmation`; hides over `footer.site-footer`; lifts above `.cm-bag-bar`; `z-index: 18`).
- **Fix #5 — Zero-Flash Checkout Transition:** Added `clearedRef` / `markBagCleared` to [demo-order.ts](file:///c:/AIWA-Project/src/stores/demo-order.ts); [checkout-page.tsx](file:///c:/AIWA-Project/src/components/checkout-page.tsx) snapshots `submittedOrder` locally and [confirmation-page.tsx](file:///c:/AIWA-Project/src/components/confirmation-page.tsx) clears `useBag` once on mount (zero `EGP 146 → EGP 0` flash).
- **Fix #6 — Security Headers, A11y Contrast & 320px Wrap:** Upgraded [public/_headers](file:///c:/AIWA-Project/public/_headers) (`X-Robots-Tag`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, static cache rules); fixed `color-contrast` on inactive bundle buttons in [showcase.css](file:///c:/AIWA-Project/src/app/showcase.css); fixed `/ar/mood@320` 36px overflow in [mood.css](file:///c:/AIWA-Project/src/app/mood.css).
- **Verified results:** `pnpm install --frozen-lockfile` PASS, `tsc --noEmit` PASS, `eslint .` PASS (`0` errors, `0` warnings), `vitest run` PASS (**`7` files, `26/26` tests**), `next build` PASS (**`25/25` static paths**, `294` files / `39.11 MB`), `pnpm audit --prod` PASS (`0` vulnerabilities), `smoke.mjs` / `scroll-cinema.mjs` / `milestone5.mjs` / `commerce.mjs` ALL PASS, `0/100` overflows (`320–1920px` × 10 routes), `0` axe-core WCAG 2.2 AA violations (10 routes), **Chromium / Chrome / Edge / Firefox PASS** (WebKit `BLOCKED` on Windows `exitCode=3236495362`), **`studio.hdr: 0 KB` runtime**, **`video: 0 KB` cold**, flat **`43 MB` JS heap** across 7 routes, and `19` verified screenshots in [final-qa-screenshots/](final-qa-screenshots/).
- **Deliverables:** [FINAL-QA-REPORT.md](FINAL-QA-REPORT.md), [CLIENT-DEMO-CHECKLIST.md](CLIENT-DEMO-CHECKLIST.md), [FINAL-QA-RESULTS.json](FINAL-QA-RESULTS.json), and synchronized `README.md`, `IMPLEMENTATION.md`, `QA.md`, `ASSET-MANIFEST.md`, `ASSET-CREDITS.md`.
- **Verdict:** **CONDITIONALLY READY** for private client demo (Stage 8 is live on `https://aiwa-cafe.pages.dev`; macOS/iOS Safari/WebKit testing outside Windows and management rights/data sign-off remain pending before public launch).

## 2026-12-27 — Live Deployment on Cloudflare Pages (`https://aiwa-cafe.pages.dev`)

Configured static export and deployed the full **AIWA Café** interactive 3D demo to **Cloudflare Pages** (free tier, unlimited bandwidth, zero credit card required):

- **Config (`cd16689`):** Enabled `output: "export"` in [next.config.ts](file:///c:/AIWA-Project/next.config.ts), added `out/` to [.gitignore](file:///c:/AIWA-Project/.gitignore), created [public/_redirects](file:///c:/AIWA-Project/public/_redirects) (`/` → `/en` `302`), and created [public/_headers](file:///c:/AIWA-Project/public/_headers) (`X-Robots-Tag: noindex, nofollow`).
- **Build check:** `tsc --noEmit` PASS, `eslint .` PASS (`0` warnings), `vitest run` PASS (**`6` files, `23/23` tests**), `next build` PASS (**`25/25` static routes**, `295` files / `39.12 MB`, max file `7.19 MB`).
- **Cloudflare Pages Direct Upload:** Created project `aiwa-cafe` (account credentials kept out of repo docs), uploaded `292/292` unique assets, finalized production deployment `8a2dbb6a-d176-440e-99d2-b4fb673a08bd` (`status: success`, including `24` zero-byte manifest alias entries fixing Next.js 16 `[[...page]]` dot-vs-slash RSC prefetch paths).
- **Live URL:** `https://aiwa-cafe.pages.dev` (EN `/en`, AR `/ar`, `/ar/menu`, `/ar/mood`, `/ar/builder`, `/ar/gifts`, `/ar/branches`).
- **Workshop Archive video upgrade (`2ebf30b`, deploy `d2aa95d0-2ce4-4223-aeb7-d2ec32851b91`):** Added inline hover-playable `CardMediaPreview` clips (`cafe-hangout.mp4` on Card 1 *No confirmed upcoming events* + `artiva-workshop.mp4` on Card 2 *Mosaic Art Workshop with Artiva*) in [pages-copy.ts](file:///c:/AIWA-Project/src/data/pages-copy.ts), [experience-page.tsx](file:///c:/AIWA-Project/src/components/experience-page.tsx), and [pages.css](file:///c:/AIWA-Project/src/app/pages.css); unified `.pg-events-grid--three` to balanced equal-width columns (`[657, 657, 657]` px aligned height). Verified live on `https://aiwa-cafe.pages.dev/{en,ar}/experience` (`videos: 3`, `errors: []`, `failedUrls: []`, `overflow: false` desktop & `390px` mobile).
- **Verified live:** `/` `302 → /en`, `/en` & `/ar` & key sub-routes `HTTP 200`, `X-Robots-Tag: noindex, nofollow`, `/product/cup.glb` (`model/gltf-binary`), `/reels/cafe-hangout.mp4` (`video/mp4`), and Playwright live check PASS (**`FAILED_URLS: []`, `ERRORS_COUNT: 0`, `overflow: false`** on `/en` and `/ar`).

## 2026-12-27 — Post-M7 Upgrades: 3D Cup Builder (`/builder`), 3D Gift Card Studio (`/gifts`) & Smart Nearest Branch (`/branches`)

Built the 3 chosen interactive frontend upgrades on top of commit `d42cffc` (strictly zero DB, zero auth/login, zero real payments, zero PII persisted in storage, zero location transmitted):

- **1. Build Your Own Cup — 3D Cup Studio (`/[locale]/builder`):**
  - Created [builder-copy.ts](file:///c:/AIWA-Project/src/data/builder-copy.ts), [builder-stage-3d.tsx](file:///c:/AIWA-Project/src/components/builder-stage-3d.tsx), [builder-page.tsx](file:///c:/AIWA-Project/src/components/builder-page.tsx), and [builder.css](file:///c:/AIWA-Project/src/app/builder.css).
  - Demand-rendered R3F `<BuilderStage3D>` dynamically switches `cup.glb` (hot, with kraft/espresso/gold sleeve preview & aroma orbs) ↔ `latte.glb` (iced, with live brew/milk/splash tinting & rim ring), optional tinted `cookie.glb` companion, and extra orbiting beans when `extra-shot` is active.
  - Resolves real `catalog.json` IDs (`15` hot/iced drink bases × `6` cookie options = **`90` verified combinations**), automatically unlocks all **5 official AIWA Bundles** with exact savings + `+25 EGP` `extra-shot` & `extra-flavor` modifiers, displays illustrative Taste Profile bars (`Roast`, `Sweetness`, `Chill`), and adds directly to `useBag`.
- **2. Interactive 3D Gift Card Studio (`/[locale]/gifts`):**
  - Created [gifts-copy.ts](file:///c:/AIWA-Project/src/data/gifts-copy.ts), [gifts-page.tsx](file:///c:/AIWA-Project/src/components/gifts-page.tsx), and [gifts.css](file:///c:/AIWA-Project/src/app/gifts.css).
  - Metallic holographic `180°` flip card with 3 live editions (`Stanley Sunset`, `Night Spot`, `Coffee & Cookies`), illustrative demo values (`150 / 250 / 500 / 750 EGP`), transient recipient/sender/message fields (never persisted), deterministic local `21×21` SVG QR preview, and `960×560` Canvas **Download Gift Card PNG** export.
- **3. Nearest Branch Calculator & Stanley vs Sidi Gaber Comparison (`/[locale]/branches`):**
  - Created [branch-distance.ts](file:///c:/AIWA-Project/src/lib/branch-distance.ts) (pure Haversine km + walk/drive ETA + 4 Alexandria quick-test landmarks) and [branch-locator-compare.tsx](file:///c:/AIWA-Project/src/components/branch-locator-compare.tsx), mounted inside [branches-page.tsx](file:///c:/AIWA-Project/src/components/branches-page.tsx) with styles in [pages.css](file:///c:/AIWA-Project/src/app/pages.css).
  - Click-only local browser Geolocation (`zero` network transmission) + 4 one-click landmarks (*Stanley Bridge*, *Sidi Gaber Station*, *San Stefano Mall*, *Bibliotheca Alexandrina*), **"Nearest Branch"** ranking card wired to `useDemoOrder`, and a 6-row **Stanley vs Sidi Gaber** comparison table.
- **Routing & Navigation (Zero header overflow):** Added `"builder"` and `"gifts"` to `src/app/[locale]/[[...page]]/page.tsx` (**25 static SSG paths**), CSS imports in `layout.tsx`, `routeLabels` in `site-copy.ts`, Quick Search (`Ctrl+K`) chips, Mobile Nav Drawer, Footer links, and cross-links from `/mood` → `/builder` and `/experience` → `/gifts`.
- **Unit tests (`tests/builder-distance.test.ts`):** Added 5 tests covering all 90 builder combinations via `lookup()`, official bundle savings/extras, Espresso Single/Double, and Alexandria landmark ranking.
- **Post-QA visual polish:** Fixed tight English `letter-spacing` on `.bld-card__h` & `.gf-panel h2`, natural Arabic BiDi reading order on `0.48 كم`, and `BuilderStage3D` mobile framing (`camera z: 7.85`).
- **Verified:** `tsc --noEmit` PASS, `eslint .` PASS (0 warnings), `vitest run` PASS (**4 files, 16/16 tests**), `next build` PASS (**25/25 static routes**), `verify-3-upgrades.mjs` PASS (`EGP 179` bundle + extras added to bag, `214` QR rects + PNG download + zero PII, Stanley/Sidi Gaber landmark ranking, `0` overflows across `320/390/768/1024/1440`), `milestone5.mjs` PASS, and `smoke.mjs` PASS.
- **Header icon visibility & Luxury Gift Card redesign (2026-12-27 polish):**
  - Added prominent golden-accented **Cup (`CupSoda` → `/builder`)** and **Gifts (`Gift` → `/gifts`)** icon pills/buttons in [site-header.tsx](file:///c:/AIWA-Project/src/components/site-header.tsx) & [home-complete.css](file:///c:/AIWA-Project/src/app/home-complete.css) (compact `40×40` icons `<= 1340px`, hides duplicate `Explore menu` CTA `<= 960px` so `768px` tablet & `320/390px` mobile stay **0px overflow**).
  - Redesigned `/gifts` ([gifts-page.tsx](file:///c:/AIWA-Project/src/components/gifts-page.tsx), [gifts.css](file:///c:/AIWA-Project/src/app/gifts.css)) into a **Collector's Metal** edition: dark velvet showcase plinth with radial gold spotlight, double-etched hairline inner frame, brushed EMV chip + contactless NFC waves, Obsidian/Champagne-Gold/Mahogany satin finishes, satin magnetic stripe on back, and matching `960×560` Canvas PNG export.
  - Re-verified: `tsc`, `eslint`, `next build` (`25/25`), and `verify-header-gifts.mjs` (`headerIconCount: 2`, `downloadFilename: "aiwa-gift-DEMO-GIFT-9779.png"`, **`overflows: []`** across `320/390/768/1024/1440`, `errors: []`).
- **Flavor Radar & Compare (`ProductDrawer`) + AIWA Ambient Sound Studio (`Web Audio API`) (2026-12-27):**
  - Created [flavor-profile.ts](file:///c:/AIWA-Project/src/lib/flavor-profile.ts) (deterministic `0..100` `roast / sweetness / chill / richness` covering all **64** products + variant/addon shifts + smart compare peer list), [flavor-radar-card.tsx](file:///c:/AIWA-Project/src/components/flavor-radar-card.tsx) (3D tilt card, rotating radar scan ring, animated 4-axis SVG dual-polygon radar, live bars, compare legend, honest studio disclaimer), mounted in [product-drawer.tsx](file:///c:/AIWA-Project/src/components/product-drawer.tsx) & styled in [commerce.css](file:///c:/AIWA-Project/src/app/commerce.css).
  - Created [ambient-audio.ts](file:///c:/AIWA-Project/src/lib/ambient-audio.ts) (100% local **Web Audio API** procedural synthesizer — *Corniche Rain* pink noise, *Café Ambience* brown noise + warm C3/G3 hum, *Espresso Bar* LFO-modulated steam hiss; starts muted, lazy `AudioContext`, smooth gain ramps) and [ambient-sound-studio.tsx](file:///c:/AIWA-Project/src/components/ambient-sound-studio.tsx) (Radix Dialog dark-glass 3D acoustic orbit visualizer, 9 dancing bars, 3 presets, channel mixer, master volume, mute all, header animated equalizer), mounted in [site-header.tsx](file:///c:/AIWA-Project/src/components/site-header.tsx) & styled in [home-complete.css](file:///c:/AIWA-Project/src/app/home-complete.css).
  - Added unit tests [flavor-profile.test.ts](file:///c:/AIWA-Project/tests/flavor-profile.test.ts) (**`5` files, `19/19` tests PASS**).
  - Verified: `tsc --noEmit` PASS, `eslint .` PASS (`0` warnings), `next build` PASS (`25/25` static routes), `verify-radar-sound.mjs` PASS (`radarCompareVerified: true`, `ambientStartedMuted: true`, `ambientPlayingStateVerified: true`, `overflows: []` across `320/390/768/1024/1440`, `errors: []`). Visually inspected EN/AR screenshots.
  - **Warm Café-Beige Radar polish (2026-12-27):** Restyled `.fr-card` to match the warm café-beige latte aesthetic (`#f3e1c3 → #dbb883`, `0 5px 0 #c6a26d` pedestal, deep espresso ink, amber vs deep-teal polygons), added full-width non-truncated Compare selector + 3 one-tap Quick Compare chips + neat 2-column legend + clear pill, and widened SVG `viewBox="-16 0 252 220"` so Arabic `الحلاوة` renders unclipped.
- **Spin the Mood Wheel — 3D Easter Egg (2026-12-27):**
  - Created [mood-wheel.ts](file:///c:/AIWA-Project/src/data/mood-wheel.ts), [mood-wheel-modal.tsx](file:///c:/AIWA-Project/src/components/mood-wheel-modal.tsx), [mood-wheel.css](file:///c:/AIWA-Project/src/app/mood-wheel.css), and [mood-wheel.test.ts](file:///c:/AIWA-Project/tests/mood-wheel.test.ts); mounted globally in [layout.tsx](file:///c:/AIWA-Project/src/app/[locale]/layout.tsx) as a sleek floating golden FAB (`.mw-fab`, compact circular emblem on `<= 640px`, elevated above mobile bag bars so `.site-header` stays uncluttered).
  - Features an 8-wedge 3D-tilted brushed-gold studded wheel (`perspective: 1100px`, `rotateX(12deg)`), ticking 12 o'clock golden pointer, exact deceleration math (`computeLandingRotation`), 68-piece golden `<canvas>` confetti burst (reduced-motion safe), warm café-beige winning showcase card with Blender 3D renders + secondary pairing thumbnail + official bundle savings badge, and one-click `useBag().add(...)` wiring.
  - Verified: `tsc --noEmit` PASS, `eslint .` PASS (`0` warnings), `vitest run` PASS (**`6` files, `23/23` tests**), `next build` PASS (`25/25` static routes), and Playwright QA (`verify-mood-wheel.mjs`) PASS (`ok: true`, `errors: []`, `overflows: []` across `320/390/768/1024/1440` on `/en`, `/ar`, `/en/menu`, `/ar/menu`, verified both single-bundle `aiwa-064` `0 -> 1` and 2-item pairing `aiwa-030 + aiwa-040` `0 -> 2`). Visually polished & re-verified (`div.mw-header` to avoid global `header` CSS leak, compact idle CTA, RTL `letter-spacing: 0` for joined Arabic SVG text, and tighter mobile vertical rhythm).
- Committed locally on top of `d42cffc`.

---

## 2026-12-27 — Milestone 7: Private Review Delivery & Final QA Sign-Off

Completed Milestone 7 handoff & acceptance audit (no commit, no push, no deployment):

- **New unit tests (`tests/mood.test.ts`):** Added 3 tests verifying all **60** `mood × drink × treat` combinations in `matchMoodPairing()` resolve to valid catalog items via `lookup()`, match exact integer piastre totals, and unlock official **AIWA Bundles** on Hot Coffee + Cookie (`11/11` unit tests pass across 3 files).
- **Upgraded QA suite (`scripts/qa-milestone6.mjs` → `docs/qa-report.json`):** Expanded to all **18 localized routes** (`9` × EN/AR incl. `/mood`), added `video` transfer bucket confirming **`0 KB` video bytes loaded on cold paint**, and added `Ctrl+K` Quick Search open/Escape check.
  - **Chromium:** `18/18` PASS (`0` errors, `0` overflows across `320/390/1440`).
  - **Firefox:** `18/18` PASS (`0` errors, `0` overflows across `320/390/1440`).
  - **WebKit:** Honestly recorded `BLOCKED` (`browserType.launch: spawn UNKNOWN` on Windows host).
  - **A11y:** `0` landmark issues, `0` missing `alt`, `0` broken images across all 18 routes; `Ctrl+K` & `Escape` verified.
  - **Security & `public/` hygiene:** `0` forbidden source files (`.blend`, `.exr`, `.zip`, `.rar`, `.fbx`, `.psd`) in `public/`; `0` unsafe DOM/eval/card code patterns in `src/`.
- **Delivery documentation overhauled:**
  - [README.md](../README.md) — complete setup, 21-path route map, test/QA commands, 4-minute private demo walkthrough, private Vercel preview guide, limitations & pending confirmations.
  - [IMPLEMENTATION.md](IMPLEMENTATION.md) — full Milestone 0 → 7 architecture ledger, zero-PII posture, and `public/` asset footprint table.
  - [QA.md](QA.md) — fresh Milestone 7 measured metrics + full Master Prompt Section 12 Acceptance Checklist.
- **Uncommitted** docs/test updates on top of commit `aef32a0`.

---

## 2026-12-27 — Luxury Pre-Milestone-7 Upgrades (Features #3, #4, #5, #6) + 100% User Media Complete

Built all 4 remaining luxury pre-Milestone-7 frontend features (strictly zero DB, zero auth/login/signup, zero real payments/orders/bookings, zero PII persisted in storage) on top of the uncommitted `/mood` + `Find Your AIWA.` work:

- **Feature #3 — AIWA Rewards & Night Spot (3D Holographic Flip Card + 2 Remaining User Reels) on `/[locale]/experience`:**
  - Copied the final 2 user reels from `videos, images/` (originals untouched) to `public/reels/rewards-night.mp4` (`VID_20261226_035219_889.mp4`) and `public/reels/mosaic-guests.mp4` (`VID_20261226_035044_177.mp4`), extracted `450×800` WebP posters via Chromium + `sharp`, visually verified both frames, and updated [ASSET-MANIFEST.md](ASSET-MANIFEST.md) & [ASSET-CREDITS.md](ASSET-CREDITS.md) — **100% of all 30 unique user-supplied media assets are now live.**
  - Created `src/components/rewards-flip-card.tsx` (metallic brushed-gold/espresso 3D holographic flip card with mouse tilt, foil glare, `180°` click/Enter/Space flip, 8 circular illustrative stamps `5/8`, honest `"Concept preview · no live points"` disclosure).
  - Mounted the new **AIWA Rewards & Night Spot** section alongside the real `rewards-night.mp4` reel and added the **Artiva Mosaic Workshop Guests** clip (`mosaic-guests.mp4`) to the 3-column Workshop Archive in `src/components/experience-page.tsx`, copy in `src/data/pages-copy.ts`, styles in `src/app/pages.css`.
- **Feature #4 — Global Quick Search Modal (`Ctrl+K` / `⌘K` + Header Icon):**
  - Created `src/components/quick-search-modal.tsx` (Radix Dialog dark-glass modal accessible from every route via compact header search trigger or `Ctrl+K` / `⌘K`). Arabic normalization (`أ/إ/آ → ا`, `ة → ه`, `ى → ي`), bilingual 64-item search, quick-jump links, `/menu-3d/<id>.webp` thumbnails, direct `+ Add` to `useBag` for simple items (toast confirmation), and `Options` link for variants/bundles.
  - Wired into `src/components/site-header.tsx` (compact `40×40` icon on `<= 1220px`, `Ctrl K` badge only on `> 1220px` so `768px` & `320px` stay zero-overflow), copy in `src/data/site-copy.ts`, styles in `src/app/home-complete.css`.
- **Feature #5 — Interactive 3D Coffee Ticket + Local SVG QR + Download PNG (`/[locale]/order-confirmation`):**
  - Created `src/components/coffee-ticket-3d.tsx` (3D tilt boarding pass with golden sheen, dead-center punch-out notches in LTR & RTL, deterministic pure-JS `21×21` local SVG QR matrix — zero network calls/packages, `"DEMO ORDER ONLY · NOT SENT TO AIWA"` watermark, and offscreen `960×520` Canvas PNG export).
  - Mounted in `src/components/confirmation-page.tsx`, copy in `src/data/commerce-copy.ts`, styles in `src/app/commerce.css`.
- **Feature #6 — Site-Wide Micro-Polish (`src/components/site-polish.tsx`, `src/app/scroll-cinema.css`, `src/app/[locale]/layout.tsx`):**
  - Thin `2px` golden reading progress bar right beneath `.site-header` (`transform-origin` honors RTL), desktop-only soft golden spotlight cursor (`(pointer: fine)` & reduced-motion guarded, stops `rAF` when idle), and subtle `280ms` pathname fade settle on `<main>`.
- **Post-QA visual polish applied:** Circular `44×44` back stamps (was stretched ovals), dead-center ticket notches (`inset-inline-end: 201px` w/o `translateX`), singular `"1 item"` / `"1 صنف"` + RTL `flex-start` alignment, and cleaner Quick Search placeholders without mixed BiDi parens.
- **Verified:** `tsc --noEmit` PASS, `eslint .` PASS (0 warnings), `vitest run` PASS (8/8), `next build` PASS (21/21 static routes), `verify-luxury-features.mjs` PASS (Rewards flip + both reels played, `Ctrl+K` + `"لوتس"` + quick-add, `DEMO-AIWA-2097` + `224` QR rects + PNG download + zero PII in storage, progress bar `scaleX=0.766`, zero overflow across `320/390/768/1024/1440` × 5 routes, 0 console/page errors), `milestone5.mjs` PASS, `scroll-cinema.mjs` PASS, `smoke.mjs` PASS, `commerce.mjs` PASS (`173 / 327 / 352 EGP`, `64` unique images). Visually inspected updated EN/AR desktop & mobile screenshots.
- **Uncommitted** on top of `48ae9ff` (no commit/push/deploy; Milestone 7 not started).

---

## 2026-12-26 — Dedicated `/mood` 3D Pairing Studio + Upgraded Homepage `Find Your AIWA.` (Map-Cup, 3D Pin & Stanley Video)

Built both requested pre-Milestone-7 interactive upgrades (no DB/login/auth) on top of commit `48ae9ff`:

- **Dedicated `/[locale]/mood` Interactive 3D Pairing Studio (`src/data/mood-copy.ts`, `src/components/mood-stage-3d.tsx`, `src/components/mood-page.tsx`, `src/app/mood.css`):**
  - Wired into `src/app/[locale]/[[...page]]/page.tsx` (**21 static SSG routes** total), `layout.tsx`, and header navigation (`Mood` / `مودك`).
  - 3-step interactive 3D tilt card flow (`01 Mood`, `02 Drink`, `03 Treat`) + `Surprise Me` randomizer + `Start Over` reset.
  - Deterministic `matchMoodPairing(mood, drink, treat)` recommends real `catalog.ts` items (unlocking **official AIWA Bundles** with exact savings badge when Hot Coffee + Cookie is chosen, or pairing iced Spanish Latte / Frappe / Fresh / Mojito + Cookie or Butter Croissant).
  - Live demand-rendered R3F `<MoodStage3D>` reusing cached Blender GLBs (`cup.glb`, `latte.glb`, `cookie.glb`, `croissant.glb`, `bean.glb`, `studio.hdr`) with GSAP `invalidate()` transitions and static poster fallback.
  - One-click **Add Pairing to Bag** wired directly into `useBag`, incrementing header bag count live with `sonner` toast + `View Bag` / `Checkout` links.
- **Homepage `Find Your AIWA.` upgrade (`src/components/home-story-sections.tsx`, `src/data/site-copy.ts`, `src/app/home-complete.css`, `src/components/scroll-cinema.tsx`):**
  - Added both branch map-cup visuals (`stanley-map-cup.jpg` & `sidi-gaber-map-cup.webp`), floating golden 3D Blender pins (`badge-pin.webp`), `3D tilt` + golden rim/pedestal cards, and honest concept/reference disclosures.
  - Copied `VID_20261226_042351_602.mp4` → `public/reels/stanley-storefront.mp4` (+ `640×400` WebP poster) for an interactive **Watch storefront / Back to map** video preview inside the Stanley card.
  - Wired **Select for pickup** button directly to `useDemoOrder` with `.is-selected` golden highlight + toast.
  - Fixed two responsive edge cases caught during QA: `/ar/mood @ 320px` CTA button wrap + `768px` header nav spacing (`1024px`/`860px` rules). Adjusted iced `latte.glb` scale & camera distance (`z: 7.25`) in `MoodStage3D`.
- **Docs updated:** [ASSET-MANIFEST.md](ASSET-MANIFEST.md) and [ASSET-CREDITS.md](ASSET-CREDITS.md).
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (21/21 static routes), `verify-mood-branches.mjs` PASS (`4/4` branch imgs, Stanley video playing, `Spanish Latte (Cold) + Lotus Cookie = EGP 183`, bag count `2`, 0 overflow across `320/390/768/1024/1440` EN & AR), `scroll-cinema.mjs` PASS, `milestone5.mjs` PASS, and `smoke.mjs` PASS. Visually inspected EN/AR desktop + mobile screenshots.
- **Uncommitted** on top of `48ae9ff`.

---

## 2026-12-26 — Homepage 3D & Photography Upgrade (`Coffee & Cookies Since 2020.` + `More Than Coffee.`)

Upgraded both requested Homepage sections with real brand photography, floating Blender 3D props, interactive 3D tilt/pedestal cards, orbital motion graphics, and GSAP parallax/count-up:

- **`Coffee & Cookies Since 2020.` (`src/components/home-story-sections.tsx`, `src/data/site-copy.ts`, `src/app/home-complete.css`):**
  - Converted `HomeStorySections` to `"use client"` with GSAP `ScrollTrigger` counter-parallax (`--st-y`) on both cards and once-triggered stat count-up (`2020`, `2`, `64` restoring localized digits cleanly).
  - Layered each `.story-card` stage with real brand photography (`latte-story.webp`, `cookies-latte.webp`), espresso vignette, rotating dashed golden orbital ring, and floating `translateZ(38px)` Blender 3D render (`story-espresso.webp`, `story-cookie-break.webp`).
  - Added floating circular `2020` heritage emblem (`.story-emblem`), pointer-lit golden rim, diagonal sheen, and physical 3D pedestal base. Fixed `.story-visual-note` mobile spacing after visual inspection so parallax never overlaps the note on `390px`.
- **`More Than Coffee.` (`src/components/home-story-sections.tsx`, `src/data/site-copy.ts`, `src/app/home-complete.css`):**
  - Added full-bleed `16/10` real photography to all 3 cards (`focus-laptop.webp`, `dirty-espresso.webp`, `artiva-bedazzling.webp`), floating Blender 3D props popping out of the top-end corner (`badge-focus.webp`, `latte.webp`, `badge-mosaic.webp`), floating golden icon badges, `Past Event` overlay preserved, pointer-lit golden rims, and 3D pedestal lips.
- **`ScrollCinema` (`src/components/scroll-cinema.tsx`):** Added `.story-card` and `.more-card` to the `isTiltCard` selector so scroll reveals compose seamlessly with hover tilt and parallax. Reduced-motion safe.
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), `verify-story-more.mjs` PASS (`10/10` images loaded, 0 overflow across `320/390/768/1024/1440` EN & AR), `scroll-cinema.mjs` PASS, and `smoke.mjs` PASS. Visually inspected EN & AR desktop + mobile screenshots.
- **Uncommitted** on top of `ba37371`.

---

## 2026-12-26 — Editorial 3D Lookbook (`Best Shots from AIWA.`) + Clean Brand Photos on About & Experience

Optimized all 18 unique clean brand photographs from `videos, images/` (originals untouched, duplicate `IMG_20261226_042401_018.jpg` skipped) into `public/gallery/*.webp` (`max 960px`, quality `84`, **1.49 MB total**) and rolled them out across the Homepage, `/about`, and `/experience`:

- **Homepage Fashion-Editorial 3D Lookbook (`src/components/home-lookbook-section.tsx`, `src/data/site-copy.ts`, `src/app/home-complete.css`, `src/components/home-story-sections.tsx`, `src/components/scroll-cinema.tsx`):**
  - Mounted between `Inside AIWA` (dark reels) and `Find Your AIWA` (cream branches) on a warm toasted-beige / latte-linen studio surface with a kinetic editorial ticker (`.look-ticker`).
  - 12-column asymmetrical magazine grid (`5 / 4 / 3` spans, varied portrait/tall/editorial aspect ratios) featuring 12 curated photos, GSAP `ScrollTrigger` counter-parallax (`--lb-y`), mouse 3D tilt, pointer-lit golden border rim, diagonal sheen, and physical 3D pedestal lips.
  - Accessible **Radix Dialog Lightbox** with full-resolution view, EN/AR captions, Previous/Next buttons, and keyboard `ArrowLeft`/`ArrowRight`/`Escape` support.
  - Composed cleanly with `ScrollCinema` (`.lookbook-grid` & `.look-card` registered) and disabled gracefully under `prefers-reduced-motion: reduce`.
- **Upgraded `/about` & `/experience` (`src/data/pages-copy.ts`, `src/components/experience-page.tsx`):**
  - **About:** Coffee Story (`latte-story.webp`), Cookie Story (`cookies-latte.webp`), Alexandria Lifestyle (`good-drinks-vibes.webp` + `focus-laptop.webp`), and **9-card clean brand gallery**.
  - **Experience:** Focus Zone (`focus-laptop.webp`), Coffee on the Go (`dirty-espresso.webp`, `object-fit: cover`), and **6-card archive moments** (incl. `artiva-bedazzling.webp` & `glimpse-morning.webp` with honest historical labels).
- **Docs updated:** [ASSET-MANIFEST.md](ASSET-MANIFEST.md) and [ASSET-CREDITS.md](ASSET-CREDITS.md).
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), `verify-lookbook.mjs` PASS (`12/12` imgs, Lightbox Next & Escape, 0 overflow across `320/390/768/1024/1440` EN & AR), `milestone5.mjs` PASS (`aboutImages: 17`, `branchHandoff` verified, `piiLeak: false`), `scroll-cinema.mjs` PASS, and `smoke.mjs` PASS. Visually inspected EN desktop (`Lookbook`, `Lightbox`, `About` gallery, `Experience` highlights), AR RTL desktop, and mobile (`390×844`).
- **Uncommitted** on top of `ba37371`.

---

## 2026-12-26 — Homepage Interactive 3D Café Reels (`Inside AIWA.` / `أجواء أيوة.`)

Added a new dark-espresso 3D Reels section to the Homepage between **More Than Coffee** (`#fff5e4`) and **Find Your AIWA** (`#fff5e4`) using 8 curated vertical `.mp4` videos copied from the user-supplied `videos, images/` folder (originals untouched):

- **Media & posters (`public/reels/`):** Copied 8 `.mp4` reels (`espresso-craft`, `aiwa-cup-ring`, `lemon-mint-blend`, `focus-roast`, `mojito-share`, `artiva-workshop`, `cafe-hangout`, `table-shoot`) and extracted `450×800` WebP poster frames (`13.7–68.7 KB` each) with Chromium + `sharp`. Uses `preload="none"` so zero video bandwidth is consumed until hovered or tapped. Documented in [ASSET-MANIFEST.md](ASSET-MANIFEST.md) and [ASSET-CREDITS.md](ASSET-CREDITS.md).
- **Single-active 3D choreography (`src/components/home-reels-section.tsx`, `src/data/site-copy.ts`, `src/components/home-story-sections.tsx`, `src/components/scroll-cinema.tsx`, `src/app/home-complete.css`):**
  - Hovering any reel card starts it automatically and **immediately pauses the previous reel**; mobile/touch & keyboard users tap to toggle.
  - 3D pointer tilt (`preserve-3d`), golden pedestal base (`0 8px 0 #261b12` → `0 12px 0 #6e4e00` when playing), glowing `.reel-card__rim` border, radial sheen, animated 3-bar golden `.reel-eq` equalizer, subtle dimming on inactive cards, mute/unmute toggle, and full `prefers-reduced-motion` support.
  - Composed cleanly with `ScrollCinema` (`.reels-grid` added to `GRID_SELECTORS`, `.reel-card` added to tilt selector list).
  - Fixed a `15px` overflow on `/ar @ 320px` (`.reels-hint` wrapping) and CSS cascade order so mobile renders a spacious **2-column Reels grid**.
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), `verify-reels.mjs` PASS (`8/8` posters, hover `#1`→`#2` auto-pause verified, zero overflow at `320/390/768/1024/1440` EN & AR), `scroll-cinema.mjs` PASS, and `smoke.mjs` PASS. Visually inspected EN desktop (`Inside AIWA.`), AR RTL desktop, and mobile (`390×844`).
- **Uncommitted** on top of `ba37371`.

---

## 2026-12-26 — Menu Editorial Command Deck & Exterior 3D Cards Upgrade

Replaced the horizontal scrollbar category strip on `/[locale]/menu` with a dark-espresso editorial Command Deck and upgraded `MenuCard3D` exterior 3D presentation:

- **Command Deck (`src/components/menu.tsx`, `src/app/commerce.css`):**
  - Restyled to a warm mid-tone **café-beige / latte gradient** (`#ead5b3 → #dfc194 → #d4ae7a`, golden ambient highlight, top inner bevel, physical `0 8px 0 #b8915c` 3D pedestal base) with high-contrast espresso ink (`#1a110b`), warm-ivory frosted inputs/tabs, and deep espresso active tab with `#ffc400` badge.
  - Added an interactive pointer-parallax **floating 3D showcase stage** (`.cm-deck-stage`) inside `.cm-deck-head` displaying the active category's Blender 3D render with spring pop-in on switch (`cmDeckPropPop`), gentle float (`cmDeckFloat`), counter-rotating concentric orbital rings, and golden sparkle orbs, plus mouse-tracking sunlight sheen (`.cm-deck-sheen`). Reduced-motion safe.
  - Top header row displays live active category title, golden-on-espresso item count pill (`aria-live="polite"`), and `Reset filters` chip when filtered. Removed redundant duplicate `.cm-results-bar` underneath so 3D cards sit cleanly right under the deck.
  - All 12 category tabs (`All` + 11 catalog categories) feature circular `30×30` 3D renders from `/menu-3d/aiwa-*.webp` (`overflowX: 0`, **2 clean rows on desktop**, hidden-scrollbar touch-snap carousel on mobile).
- **Upgraded exterior 3D cards (`src/components/menu-card-3d.tsx`, `src/app/commerce.css`):**
  - Layered physical bottom pedestal shadows (`0 6px 0 #e2cfb1` → `0 12px 0 #d4af68` on hover), pointer-lit golden exterior rim (`.cm-card-rim` using mask composite), animated dashed concentric orbital ring (`.cm-card-orbit`), deeper `translateZ` floating product pop-out (`44px`), floating text/footer depth, and 4 tonal category backdrops (`coffee`, `fresh`, `sweet`, `bakery`). Reduced-motion safe.
- **Filtered grid reveal fix (`src/components/menu.tsx`, `src/components/scroll-cinema.tsx`):**
  - Dispatches `aiwa:grid-filtered` on category/query/sort change so `ScrollCinema` kills stale `ScrollTrigger` instances on reused DOM cards and smoothly animates all visible filtered cards straight to `opacity: 1` (below-the-fold cards keep scroll-triggered reveal).
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), `verify-menu-deck.mjs` PASS (`overflowX: 0`, `rowCount: 2`, `12/12` thumbs, `EN_FRESH_CHECK` visible ops `[1,1,1,1]`), `commerce.mjs` PASS (`COMMERCE_E2E_OK`), `scroll-cinema.mjs` PASS, and `smoke.mjs` PASS. Visually inspected EN desktop (`All`, `Hover`, `AIWA Fresh`), AR RTL desktop, and mobile (`390×844`).
- **Uncommitted** on top of `ba37371`.

---

## 2026-12-26 — Branch 02 Concept Map-Cup Graphic + Sticky 5-Chapter `AIWA Bundles` 3D Scroll

Completed both requested upgrades without modifying original research inputs or committing:

- **Branch 02 (`Sidi Gaber Railway Station`) concept map-cup graphic (`public/showcase/sidi-gaber-map-cup.webp`, `960×720`, `149.8 KB`):**
  - Generated cohesive overhead editorial illustration matching Branch 01 (`public/reference/stanley-map-cup.jpg`): sunlit Alexandria terracotta paving, clean stylized map card (`AIWA Café · Sidi Gaber`, `Abou Quer St`, `Sidi Gaber Station`), and hand holding warm-cream AIWA cup with kraft sleeve (no watermarks, no third-party logos).
  - Wired into `src/data/pages-copy.ts` (`en` & `ar` `branches.list[1]`) explicitly badged `"Concept map graphic · not an official storefront photo"` / `"جرافيك خريطة توضيحي · مش صورة واجهة رسمية"`.
  - Updated `scripts/milestone5.mjs`, [ASSET-MANIFEST.md](ASSET-MANIFEST.md), and [ASSET-CREDITS.md](ASSET-CREDITS.md).
- **Homepage `AIWA Bundles` 5-chapter sticky scroll-driven 3D choreography (`src/components/pair.tsx`, `src/components/home-showcase.tsx`, `src/app/showcase.css`, `src/components/scroll-cinema.tsx`):**
  - Wrapped `.sets` in sticky `.sets-film` (`360svh` desktop / `280svh` mobile, reduced-motion safe) driven by GSAP `ScrollTrigger` (`scrub: 0.25`) advancing sequentially through all 5 pairings (`01` → `05`).
  - Pulled `Pair` camera closer (`z: 8 → 6.9`) and added smooth GSAP `invalidate()` tweens for cup, cookie, and orbiting beans across 5 distinct poses, cookie/chunk palettes, and sleeve tints.
  - Per-bundle background transitions: `#ffc400` (`01`), `#ffb818` (`02`), `#ffe8be` (`03`), dark espresso `#1a120d` with cream text & `#ffc400` accents (`04`), and `#ffc400` (`05`), plus `.sets-meter` progress bar, `<bdi dir="ltr">` BiDi-safe counter (`04 / 05`), subtle progressive row reveals (`upcoming`/`past`/`active`), and click-to-scroll synchronization.
  - Removed `.sets .setContent` and `.sets .pairBox` from `ScrollCinema` so scroll reveals never conflict with the sticky film.
  - Visually inspected desktop EN (`ch1`, `ch3`, `ch4`), desktop AR RTL (`ch4`), mobile `390×844` (`ch4`), and `/en/branches` side-by-side cards. Applied micro-polish (BiDi `<bdi>` wrapper, Red Velvet bean clearance, softened halo opacity/size).
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), `verify-upgrades.mjs` PASS (`CH_1`..`CH_5` sticky, backgrounds, click sync, AR & mobile), `milestone5.mjs` PASS (both branch images load), `shelf.mjs` PASS (EN & AR), `scroll-cinema.mjs` PASS, `commerce.mjs` PASS (`COMMERCE_E2E_OK`, rerun after transient scene-2 contention), `smoke.mjs` PASS (16 routes, 5 widths).
- **Uncommitted** on top of `249c5f3`. Next step: **Milestone 7** (final delivery handoff).

---

## 2026-12-26 — Visual Polish Pass (No Top Demo Strip, No Reset/Arrow Controls, Enlarged 3D Heroes)

Applied three requested visual refinements across all 5 3D hero pages (`Home`, `Menu`, `About`, `Branches`, `Experience`) without changing disclosures in Footer, Checkout, Confirmation, or Simulated Booking:

- **Removed yellow `.demo` top banner above header:** Removed `<div className="demo">{copy.demoBanner}</div>` in `src/app/[locale]/[[...page]]/page.tsx` and moved `.sc-arrow` up cleanly (`top: 74px` desktop / `66px` mobile) in `src/app/scroll-cinema.css`.
- **Removed `<` `Reset` `>` buttons under all 3D stages:** Removed `.controls`, `.m3d-controls`, and `.p3d-controls` blocks from `src/components/product-view.tsx`, `src/components/menu-3d-hero.tsx`, and `src/components/page-3d-hero.tsx` while keeping pointer drag-to-rotate intact. Updated `scripts/check-product.mjs` to test rotation via pointer drag.
- **Enlarged 3D stages & moved cameras closer:**
  - Home (`product.css`, `choreography.ts`): `.stage` → `min(100%, 84svh)` desktop (`60svh` mobile), base `camera.position.z` `8.65 → 7.55`.
  - Menu (`commerce.css`, `menu-choreography.ts`, `menu-3d-stage.tsx`): `.m3d-hero__grid` → `0.92fr / 1.08fr`, `.m3d-stage` → `min(100%, 680px, 78svh)` (`620px / 74svh` @ `max-height: 780px`), `camera.position.z` `7.15 → 6.25`.
  - About / Branches / Experience (`pages.css`, `page-3d-choreography.ts`, `page-3d-stage.tsx`): `.p3d-hero__grid` → `0.92fr / 1.08fr`, `.p3d-stage` → `min(100%, 660px, 76svh)` (`600px / 72svh` @ `max-height: 780px`), `camera.position.z` `7.25 → 6.3`.
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), and **all 5 Playwright suites PASS**: `scroll-cinema.mjs`, `commerce.mjs`, `milestone5.mjs`, `check-product.mjs` (`16.6ms` median frame), and `smoke.mjs`. Visually verified all 6 updated screenshots (`sc-scrolled-home.png`, `m4-ch1.png`, `m4-ch4.png`, `m5-3d-about-ch1.png`, `m5-3d-branches-ch1.png`, `m5-3d-exp-ch1.png`).
- **Uncommitted** on top of `249c5f3`.

---

## 2026-12-26 — Milestone 6 Cross-Browser QA, A11y Audit, Performance Profiling & Fixes

Committed `ScrollCinema` (`249c5f3`, 11 files) first, then executed full Milestone 6 QA via `scripts/qa-milestone6.mjs` (raw metrics saved to `docs/qa-report.json`, full report in [QA.md](QA.md)):

- **Cross-engine results:** **Chromium PASS** (16/16 routes, bilingual search, `173 EGP` cart + EN→AR switch, 0 overflows, 0 errors), **Firefox 1589 PASS** (same full matrix, visually verified `qa-firefox-en-home.png` & `qa-firefox-ar-menu.png`), **WebKit 2413 BLOCKED** (`browserType.launch: spawn UNKNOWN` on this Windows host — documented honestly).
- **Bugs caught & fixed:**
  - **Arabic BiDi scramble (`معاينة 3D ثابتة`):** Fixed by setting `dir={ar ? "rtl" : "ltr"}` on `.m3d-controls__status` (`menu-3d-hero.tsx`) and `.p3d-controls__status` (`page-3d-hero.tsx`). Re-verified visually in Firefox.
  - **Menu cold-load CLS (`0.89 → 0.0003`):** Added `<Suspense fallback={<div style={{ minHeight: "100svh", background: "#111" }} aria-hidden />}>` on `<Menu />` (`src/app/[locale]/[[...page]]/page.tsx`) and reserved `min-height: 100svh` under `prefers-reduced-motion: no-preference` on `.m3d-film`/`.m3d-hero` and `.p3d-film`/`.p3d-hero` (`commerce.css`, `pages.css`). Dropped About/Branches/Experience CLS to **`0.0036–0.0087`** on desktop.
- **Keyboard & A11y audit (Chromium):** `0` landmark/heading issues across all 16 EN/AR routes, `0` missing `alt` attributes, `0` broken images, `Tab` navigates header, `Escape` closes Product Drawer, Cart Drawer, Experience Archive Dialog, and Mobile Nav Drawer (`390px`).
- **Performance notes:** CSS `20 KB`, Fonts `98 KB`, JS `302–591 KB` (shared R3F/Three/GSAP bundle), shared cached `studio.hdr` ~1.61 MB. Throttled mobile (`1.6 Mbps`, `4×` CPU) LCP: `1412 ms` (`/en/menu`), `4460 ms` (`/en`).
- **Verified:** `pnpm typecheck`, `pnpm lint` (0 warnings), `pnpm test` (8/8), `pnpm build` (19/19), `qa-milestone6.mjs`, `commerce.mjs`, `scroll-cinema.mjs`, `milestone5.mjs`, and `smoke.mjs` **ALL PASS**.
- **Uncommitted** on top of `249c5f3`. Next step: **Milestone 7** (final private delivery handoff: `README.md` refresh, license summary, known issues & demo presentation walkthrough).

---

## 2026-12-26 — Site-Wide Progressive 3D Scroll Reveal System (`ScrollCinema`)

Committed Milestone 5 3D & Motion upgrade (`3b3c4dc`, 21 files) first, then built a unified, zero-conflict 3D scroll-reveal system across **every page** (`Home`, `Menu`, `About`, `Branches`, `Experience`, `Cart`, `Checkout`, `Order Confirmation`, and `SiteFooter`) in EN & AR RTL:

- **New `src/components/scroll-cinema.tsx` + `src/app/scroll-cinema.css`** (mounted in `src/app/[locale]/layout.tsx`):
  - **Header-only opening curtain (`0px → 130px`, only when `maxScroll >= 180`):** At `scrollY = 0` only `.site-header` and a whisper-quiet downward chevron (`.sc-arrow`, no box/card/text, `top: 100px` desktop / `90px` mobile below `.demo` + `.site-header`, `opacity: 0.45 → 0` over `0 → 90px`, high-contrast `.sc-arrow--ink` on light routes) are visible. Scrolling smoothly unfolds the hero's inner children in 3D (`rotateX: 8° → 0°`, `y: 46 → 0`, `scale: 0.94 → 1`, `opacity: 0 → 1`) — never transforming sticky containers.
  - **True sequential section-by-section & row-by-row 3D scroll reveals:** Section headings, splits, banners, and footer blocks animate cleanly over `start: "top 86%"` → `end: "clamp(top 64%)"`. Grid containers (`.cm-products-grid`, `.discoverGrid .four`, `.featured .four`, `.more-grid`, `.branches-grid`, `.pg-branches-grid`, `.pg-discrepancy-grid`, `.pg-highlights-grid`, `.pg-events-grid`, `.pg-gallery`, `.pg-duo-media`, `.site-footer__cols`) group cards by rendered visual row and stagger each column sequentially (`colOffset = min(colIdx, 3) * 4%`, RTL-aware) so Row 1 unfolds one card after another, then Row 2, then Row 3, etc., with a debounced `120ms` `MutationObserver` on `#main`.
  - **Zero-conflict tilt card composition:** Updated `.cm-card--3d` (`commerce.css`) and `.pg-tilt` (`pages.css`) to compose `--sc-y`, `--sc-scale`, `--sc-rx`, `--sc-ry`, `--sc-op` directly with mouse-hover `--rx`/`--ry`, and removed competing reveal tweens from `page-motion.tsx` and `menu.tsx`.
  - **Accessibility & fallbacks:** 100% disabled under `prefers-reduced-motion: reduce` (zero arrow, everything immediately visible); `focusin` auto-scrolls past `165px` if a keyboard user tabs into `#main` while at the opening curtain.
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 errors / 0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), and **all 6 Playwright E2E suites PASS**: `scroll-cinema.mjs` (no `.sc-cue` box, subtle `.sc-arrow` visible & faded, `sequentialRowsVerified: true`, `reducedMotionVerified: true`, 5 widths), `milestone5.mjs`, `commerce.mjs`, `smoke.mjs`, `check-product.mjs`, and `shelf.mjs`. Visually verified `sc-top-home.png`, `sc-ar-top-menu.png`, `sc-scrolled-home.png`, and `sc-scrolled-menu.png` (arrow repositioned to `top: 100px` after noticing slight header overlap in v1).
- **Uncommitted** on top of `3b3c4dc` (waiting for user instruction before committing or starting Milestone 6).

---

## 2026-12-26 — Milestone 5 3D, Motion & Blender Upgrade (About, Branches, Experience)

Committed Milestone 5 baseline (`f20356f`, 23 files) first, then upgraded `/about`, `/branches`, and `/experience` with bespoke Blender 5.3.1 3D assets, interactive 3-chapter scroll-driven 3D Heroes, floating 3D tilt cards, and GSAP motion graphics across EN & AR RTL:

- **Bespoke Blender 5.3.1 3D pipeline (`scripts/pages-3d.py`, `assets/source/pages-3d.blend`):**
  - `public/product/portafilter.glb` (**20.8 KB** Meshopt): brushed steel basket/spout, brass collar, walnut handle, espresso puck.
  - `public/product/pin.glb` (**30.0 KB** Meshopt): beveled golden teardrop pin, espresso core, independent `RingInner` & `RingOuter` halos.
  - `public/product/mosaic.glb` (**36.3 KB** Meshopt via `gltf-transform meshopt` preserving all 5 nodes: `Tray`, `TilesGold`, `TilesCream`, `TilesBrown`, `Shards`). Fixed an initial `optimize --join` merge that skewed gold tiles during shard orbit.
  - 3 transparent `512×512` Cycles WebP floating badges: `badge-pin.webp` (`18.8 KB`), `badge-mosaic.webp` (`19.4 KB`), and `badge-focus.webp` (`13.0 KB`, sleek aluminum laptop with keycap rows + warm glowing screen + mini AIWA cup).
- **Reusable 3D & motion components:**
  - `src/components/page-3d-choreography.ts`, `src/components/page-3d-stage.tsx` (per-variant lazy GLB loading, isolated `spinRef`, WebGL context-loss fallback), `src/components/page-3d-hero.tsx` (sticky 3-chapter `.p3d-film`, `01`–`03` controls, progress meter, Rotate/Reset, Skip link, static poster fallback).
  - `src/components/tilt-card-3d.tsx` (`preserve-3d` mouse tilt, dynamic golden sheen, floating `translateZ` Blender badge prop) and `src/components/page-motion.tsx` (`PageMotion` GSAP `ScrollTrigger` reveals + stat count-up + `PageMarquee`).
- **Upgraded all 3 pages (`about-page.tsx`, `branches-page.tsx`, `experience-page.tsx`, `pages-copy.ts`, `pages.css`):**
  - **About:** `#111` (solo `portafilter`) → `#FFC400` (`cup`) → `#FFF5E4` (`split` cookie + `cup` + `portafilter`, unobstructed position verified), stat count-up visible from frame 1, marquee, tilt cards & floating 3D renders.
  - **Branches:** `#FFC400` (solo golden `pin` w/ orbiting rings) → `#111` (`latte`) → `#FFF5E4` (`cup` + `pin`), active pickup pill in hero, floating 3D pins on both branch cards (honest Sidi Gaber placeholder intact), marquee, tilt cards.
  - **Experience:** `#111` (solo `mosaic` w/ orbiting `Shards`) → `#3B2114` (`cup` + `croissant`) → `#FFF5E4` (`mosaic` + `latte` + `cookie`), floating 3D `badge-focus`, `latte`, and `badge-mosaic` props, **Past Event** badge + Radix Dialog + zero-PII simulated booking intact.
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 errors / 0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), `scripts/milestone5.mjs` PASS (`aboutImages: 14`, `branchHandoff: sidi-gaber -> checkout verified`, `expRef: DEMO-EXP-8786`, `live3dHeroes: [about, branches, experience, ar/experience]`, `piiLeak: false`, `[320,390,768,1024,1440]`), `scripts/commerce.mjs` PASS, `scripts/smoke.mjs` PASS. Visually verified all live 3D chapter screenshots (`m5-3d-about-ch1/ch3`, `m5-3d-branches-ch1/ch2`, `m5-3d-exp-ch1/ch2`, `m5-3d-ar-exp-ch1`) plus full-page `Branches` & `Experience`.
- **Uncommitted** on top of `f20356f` (waiting for user instruction to commit or start Milestone 6).

---

## 2026-12-26 — Milestone 5 Complete About, Branches, and Experience Pages (EN & AR RTL)

Built and verified all three remaining content & interactive routes strictly grounded in `Brand-Research.md` and `AIWA-Complete-Master-Prompt.md` (zero fabricated founders, storefronts, promos, or upcoming events; zero PII persisted or transmitted):

- **10 untouched public reference images (`public/reference/`):** Copied unchanged (watermarks preserved) from `inputs/research/AIWA-Research/assets/`: `espresso-open.jpg`, `espresso-morning.jpg`, `cookies-stack.jpg`, `cookie-crunch.jpg`, `lifestyle-vibes.jpg`, `lifestyle-morning.jpg`, `stanley-map-cup.jpg`, `drinks-mood.jpg`, `mojito-cherry.jpg`, `lemon-mint.jpg`. Documented in [ASSET-MANIFEST.md](ASSET-MANIFEST.md) and [ASSET-CREDITS.md](ASSET-CREDITS.md).
- **Non-PII in-memory branch preference (`src/stores/demo-order.ts`, `src/components/checkout-page.tsx`):** Added `preferredBranch` (`"stanley" | "sidi-gaber"`) and `setPreferredBranch` inside the transient `useDemoOrder` store (no `persist`) plus parameterized `generateDemoReference(prefix)`. Selecting a branch on `/branches` pre-selects it in simulated `/checkout`.
- **Centralized EN/AR Milestone 5 copy (`src/data/pages-copy.ts`):** Honest disclaimers across all three pages (`Since 2020`, `17 Oct 2026` Sidi Gaber menu snapshot, Stanley availability unconfirmed, disputed hours & 3 reference phone candidates, historical promo overlays, archived `22 October 2026` workshop, `"No confirmed upcoming events"`, and simulated booking labels).
- **New pages & styling (`src/app/pages.css`, imported in `src/app/[locale]/layout.tsx`, wired in `src/app/[locale]/[[...page]]/page.tsx`):**
  - **About (`src/components/about-page.tsx`):** Dark cinematic hero (`Since 2020` + 4 stats + Blender 3D concept renders), alternating Coffee/Cookie/Alexandria Lifestyle splits, 6-item public reference gallery, and yellow Menu CTA.
  - **Branches (`src/components/branches-page.tsx`):** Yellow hero showing active pickup branch, Stanley card (public map graphic badged as non-storefront) & Sidi Gaber card (**honest neutral architectural placeholder** with verified coordinates `31.2192797, 29.943078` & `6W9V+P68`), Google Maps links, simulated pickup selection with toast, and dark discrepancy panel (`01112290266`, `01122290266`, `01100333285` + hours variance, `<bdi dir="ltr">` safe).
  - **Experience (`src/components/experience-page.tsx`):** Dark lifestyle hero, Stanley Focus Zone & Coffee on the Go cards, dark Workshop Archive with calm `"No confirmed upcoming events"` card + **Mosaic Art Workshop with Artiva** (`22 October 2026 · 5–9 pm`) strictly badged **Past Event** with accessible **Radix Dialog** archive details, local-state-only **Simulated Booking Preview** (`react-hook-form` + `zod`, `DEMO-EXP-XXXX`, sample fill, duplicate-submit guard, zero storage writes), and 3-card historic moments strip.
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 errors, 0 warnings after removing unused `Locale` import), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), `scripts/milestone5.mjs` PASS (`aboutImages: 13`, `branchHandoff: sidi-gaber -> checkout verified`, `expRef: DEMO-EXP-XXXX`, `piiLeak: false`, `[320,390,768,1024,1440]` EN & AR), `scripts/commerce.mjs` PASS, `scripts/smoke.mjs` PASS. Visually inspected EN desktop (`1440×900`) and AR mobile (`390×844`) screenshots; polished `.pg-gallery__img` (`1:1`), `.pg-media-frame` (`5:4`), and `#demo-booking` scroll margin.
- **Uncommitted** on top of `1251d93`. Next step: **Milestone 6** (cross-browser QA across Chromium/Firefox/WebKit, performance & bundle profiling, keyboard/a11y polish).

---

## 2026-12-25 — Menu 3D Hero 4-Chapter Scroll Choreography (Homepage Style)

Rebuilt the `/en/menu` and `/ar/menu` 3D Hero to match the Homepage's sticky scroll-driven narrative film so the top of the Menu page opens clean and uncluttered on a single hero product, then morphs smoothly across the AIWA website palette as you scroll:

- **New `src/components/menu-choreography.ts`** (mirrors `choreography.ts`): single normalized scroll progress `p ∈ [0,1]` via GSAP Timeline + `ScrollTrigger` on `.m3d-film` (`scrub: 0.28`, `invalidateOnRefresh: true`), driving `--progress`, `--bg-yellow`, `--bg-brown`, `--bg-cream`, `data-scene` (`"1"|"2"|"3"|"4"`), opening dolly-in, dynamic `rim` light intensity, bounded mouse pointer parallax, `disposed` guard, and clean `ctx.revert()` teardown.
  - **Chapter 01 (`0.00–0.25`, Dark `#111`):** Solo `cup` centered in warm spotlight + subtle orbiting `beans`; headline `Signature Coffee.` / `قهوتك المظبوطة.`.
  - **Chapter 02 (`0.25–0.50`, Yellow `#FFC400`):** `cup` glides left, `latte` rises from below beside it; headline `Iced & Fresh.` / `بارد وفريش.`.
  - **Chapter 03 (`0.50–0.75`, Coffee Brown `#3B2114`):** cups glide out; bakery trio (`croissant`, `cookie`, `cake`) rises together with clean spacing; headline `Baked & Sweet.` / `مخبوزات وكوكيز.`.
  - **Chapter 04 (`0.75–1.00`, Warm Cream `#FFF5E4`):** all 5 products reunite seamlessly above `#menu-catalog`; headline `Explore the Menu.` / `اكتشف القائمة.`.
- **Updated `src/data/commerce-copy.ts`, `src/components/menu-3d-stage.tsx`, `src/components/menu-3d-hero.tsx`, `src/app/commerce.css`:**
  - Memoized `croissant`/`cake` GLB clones, semantic node names (`cup`, `latte`, `cookie`, `croissant`, `cake`, `beans`, `rim`), isolated manual drag/button rotation on `spinRef`.
  - Added `.m3d-chapters` (`01`–`04`), `.m3d-meter`, `.m3d-bg--*` palette layers, `Skip to 64 items` / `تخطّي للـ ٦٤ منتج`, scene-aware WCAG contrast, `@media (max-height: 780px)` `1366×768` laptop rules, reduced-motion/no-WebGL static yellow fallback, and mobile `290svh` layout.
  - Polished bean orbit bounds and Chapter 3 bakery spacing after screenshot review (eliminated minor top-edge bean graze in Ch 2 and cookie overlap in Ch 3).
- **Updated `scripts/commerce.mjs` step 9** to test all 4 chapters (`"1" → "2" → "3" → "4" → "1"`), zero horizontal overflow at `1366×768`, `.m3d-skip` anchor jump to `#menu-catalog`, drawer 3D preview, and Arabic RTL Chapter 2.
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (19/19 static routes), `commerce.mjs` PASS (`173 / 327 / 352 EGP`, `uniqueImages: 64`, `hero3dLive: true`, `drawer3dVerified: true`, `piiLeak: false`), `smoke.mjs` PASS, `check-product.mjs` PASS, `shelf.mjs` PASS. Visually verified `m4-ch1.png`–`m4-ch4.png` (polished v2) and `m4-ar-ch2.png`.
- **Uncommitted** on top of `ed5a59f` (waiting for user instruction before committing).

---

## 2026-12-25 — Menu Pro 3D Overhaul (Poly Haven CC0 + 64 Unique Renders + Scroll-Driven 3D Stage)

Major upgrade specifically focused on making `/[locale]/menu` agency-grade with real downloaded CC0 3D models, zero duplicate images, scroll-driven interactive 3D, and 3D motion cards:

- **Downloaded 8 real CC0 Poly Haven 3D models (`scripts/fetch-polyhaven.mjs` → `downloaded-3d/polyhaven/`):** `croissant`, `strawberry_chocolate_cake`, `carrot_cake`, `tea_set_01`, `food_lime_01`, `lemon`, `food_pomegranate_01`, `wooden_cutting_board` (~15.34 MB, `manifest.json` saved).
- **2 new optimized real-time GLBs (`scripts/menu-glbs.py` → `public/product/`):** `croissant.glb` (**107.1 KB**, 1,990 tris) and `cake.glb` (**273.9 KB**, 13,998 tris) with embedded 512px WebP PBR textures + Meshopt compression.
- **64 completely unique Blender 5.3.1 Cycles renders (`scripts/menu-64-unique.py` → `public/menu-3d/aiwa-001.webp..aiwa-064.webp`):** **493 KB total** (~7.7 KB/item). Zero duplicate images across all 64 menu items! Visual 8×8 contact sheet review caught submerged coffee liquid tops + edge-on cookies; fixed both plus Turkish cezve handle framing and re-rendered those 23 IDs. Verified v2 contact sheet.
- **Interactive scroll-driven 3D Menu Hero Stage (`menu-3d-hero.tsx`, `menu-3d-stage.tsx`):** Demand-rendered R3F scene loading `cup`, `latte`, `cookie`, `bean`, `croissant`, and `cake` GLBs with **GSAP ScrollTrigger**, drag rotation, mouse parallax, accessible Rotate/Reset controls, and **live category spotlight tweening** (e.g. clicking `Light Bites` flies the real Poly Haven croissant into center spotlight).
- **3D floating tilt product cards (`menu-card-3d.tsx`):** Every card visibly pops out in `preserve-3d` with smooth pointer-driven `rotateX`/`rotateY` tilt, dynamic radial specular sheen, grounded reactive shadow, subtle ambient float, and GSAP staggered entrance animation — no click required to see 3D motion.
- **Expanded `ProductDrawer` 3D viewer (`drawer-3d-preview.tsx`, `product-drawer.tsx`):** Added `pastry` (`croissant.glb`) and `cake` (`cake.glb`) modes (6 modes total) and auto-enabled live 3D on WebGL2 non-reduced-motion devices.
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (16 SSG routes), `scripts/commerce.mjs` PASS (`uniqueImages: 64`, `hero3dLive: true`, `drawer3dVerified: true`, `173 / 327 / 352 EGP`, zero PII leak, all 5 widths), `smoke.mjs` PASS, `check-product.mjs` PASS, `shelf.mjs` PASS. Visually inspected `m4-en-menu-3d-hero.png`, `m4-en-menu-3d-croissant.png`, `m4-ar-menu-3d-hero.png`, `m4-en-menu-cookies.png`, and `menu-64-sheet-v2.webp`.
- Updated [ASSET-CREDITS.md](ASSET-CREDITS.md) and [ASSET-MANIFEST.md](ASSET-MANIFEST.md).

---

## 2026-12-25 — Milestone 4 Blender 3D Upgrade (All 64 Visuals + Interactive Drawer 3D)

Committed Milestone 4 baseline (`128854e`, 17 files) first, then added full Blender 5.3.1 3D coverage across Milestone 4:

- **8 new Blender 5.3.1 Cycles renders (`scripts/menu-3d.py`, `assets/source/menu-3d.blend`):** `tea-herbs.webp`, `mojito.webp`, `frappe-shake.webp`, `soda-water.webp`, `waffle.webp`, `dessert-cake.webp`, `sandwich.webp`, `croafel.webp` (`512×512`, `24 samples` + OIDN, AgX, CC0 HDRI). Fixed bottle pivot tilt (`soda-water`), deeper waffle pockets + continuous drizzle (`waffle`), cream scoop offset (`dessert-cake`), and flush caramel pool (`croafel`) after visual inspection.
- **All 64 menu items now show Blender 3D concept visuals** (zero `.cm-media-placeholder` elements remain), honestly badged `3D Concept` / `مجسم 3D توضيحي`.
- **Interactive 3D Viewer inside `ProductDrawer` (`src/components/drawer-3d-preview.tsx`):** Demand-rendered R3F `<Canvas>` dynamically loaded on click (`"Interactive 3D"` / `"عرض 3D تفاعلي"`), reusing cached Blender GLBs (`cup.glb`, `latte.glb`, `cookie.glb`, `split.glb`, `bean.glb`, `studio.hdr`) across 4 modes (`hot`, `iced`, `cookie`, `bundle`). Spanish Latte switches dynamically between hot sleeve cup and iced tumbler. Disabled gracefully under `prefers-reduced-motion` / context loss.
- **Order Confirmation 3D enhancement:** Added floating top-corner Blender 3D renders (`story-espresso.webp` & `story-cookie-break.webp`) in the celebration hero (repositioned cleanly to top corners after spotting overlap in screenshot review; hidden on small mobile, static under reduced motion).
- **Verified:** `pnpm typecheck` PASS, `pnpm lint` PASS (0 warnings), `pnpm test` PASS (8/8), `pnpm build` PASS (16 SSG routes), `scripts/commerce.mjs` PASS (`all64Visuals: true`, `drawer3dVerified: true`, `173 / 327 / 352 EGP`, zero PII leak, all 5 widths), `smoke.mjs` PASS, `shelf.mjs` PASS. Visually verified `m4-en-menu-lower.png`, `m4-drawer-3d.png`, and `m4-en-confirm.png`.

---

## 2026-12-25 — Milestone 4 Complete Commerce Flow (Menu, Cart, Checkout, Confirmation)

Committed Stage 3.5 + Blender 5.3.1 3D upgrade checkpoint (`cf07b88`, 56 files) first, then built and verified Milestone 4 across English and Arabic.

### What was added / upgraded
1. **Shared cart store (`src/components/home-bag.ts`, `aiwa-bag` v2):**
   - Added `CartLine` with `addons: string[]`, `BUNDLE_ADDONS` (`extra-shot` +25 EGP, `extra-flavor:caramel|hazelnut|vanilla` +25 EGP — allowed strictly on `AIWA Bundles`, max 1 flavor per line), `normalizeAddons`, `lineKey`, `lookup` (returns `unitPrice` in integer piastres), `sanitizeLines`, `add`, `updateQty`, `replaceLine` (merges identical lines), `remove`, `clear`, and automatic v1 → v2 migration.
   - Persists `{ lines }` only; zero PII written to `localStorage`.
2. **In-memory demo order store (`src/stores/demo-order.ts`):** Transient Zustand store (no `persist`) holding the simulated `DEMO-AIWA-XXXX` receipt so confirmation clears cleanly on refresh and PII never touches browser storage.
3. **Centralized commerce copy & honest visual map (`src/data/commerce-copy.ts`):** Full EN/AR copy plus `getProductVisual` mapping only coffee/cookie/fresh/croissant/bundle items to `/showcase/*.webp` concept visuals (`null` → neutral `"Photo not supplied"` placeholder for unphotographed items).
4. **Menu, Drawers & Pages:**
   - `src/components/product-drawer.tsx`: Accessible Radix Dialog (side drawer on desktop mirroring RTL, bottom sheet on mobile) supporting required variants, optional bundle additions, quantity 1–99, live subtotal, and edit mode.
   - `src/components/cart-drawer.tsx`: Reusable slide-out cart drawer with edit/remove/quantity controls, subtotal, and `/cart` + `/checkout` links.
   - `src/components/menu.tsx`: Yellow Menu hero, bilingual search (`role="textbox"`), sticky 11-category pill rail + `"All"` counts, price sorting, responsive 4/3/2-col cards, quick-add vs customize, Sonner toasts (`src/components/toast-provider.tsx`), and floating sticky bag bar.
   - `src/components/cart-page.tsx` (`/[locale]/cart`): 2-column desktop + sticky summary, edit options, remove, clear, empty state, reload & locale-switch persistence.
   - `src/components/checkout-page.tsx` (`/[locale]/checkout`): 4-step `react-hook-form` + `zod` v4 flow (branch & simulated pickup window, fictitious contact details + one-click sample fill, simulated payment preference with zero card inputs, review & duplicate-submit guard).
   - `src/components/confirmation-page.tsx` (`/[locale]/order-confirmation`): Celebratory burst animation (reduced-motion safe), prominent **"Demo order — not sent to AIWA"** badge, `DEMO-AIWA-XXXX` reference, branch + Google Maps link, itemized summary, and graceful missing-order fallback on direct reload.
   - `src/app/commerce.css`: Full responsive styling with CSS logical properties, WCAG contrast, `44px+` tap targets, and RTL arrow mirroring.
   - Updated `src/components/home-showcase.tsx` with addons display and `/cart` + `/checkout` links inside the homepage bag tray.

### Bugs found & fixed during verification
- **Vitest `@/` alias:** switched `home-bag.ts` import to `../data/catalog` so Vitest runs cleanly with zero extra config.
- **ESLint warnings:** removed unused `Locale` import in `commerce-copy.ts` and replaced `watch()` with `useWatch({ control })` in `checkout-page.tsx`.
- **Checkout Step 2→3 auto-submit:** React reused the DOM `<button>` when switching `type="button"` → `type="submit"`. Fixed with distinct `key` props and `step !== 3` guard in `onSubmit`.
- **320px overflow on `/en/order-confirmation`:** lowered `.content .page-title` minimum font size to `34px` with `overflow-wrap: break-word` (eliminated 12px overflow).

### Verification results
- `pnpm typecheck`: **PASS** (0 errors)
- `pnpm lint`: **PASS** (0 errors, 0 warnings)
- `pnpm test`: **PASS** (2 files, **8/8** tests: `tests/catalog.test.ts` + new `tests/bag.test.ts`)
- `pnpm build`: **PASS** (`/`, `/_not-found`, 16 localized SSG routes)
- `scripts/commerce.mjs` (Playwright): **PASS** (`COMMERCE_E2E_OK` — `173 / 327 / 352 EGP`, `DEMO-AIWA-XXXX`, zero PII in `localStorage`/`sessionStorage`, corrupted storage sanitized, EN/AR reload & locale switch persisted, zero overflow at `320/390/768/1024/1440` across all 4 commerce routes)
- `scripts/smoke.mjs`: **PASS** (rerun after transient Windows file handle lock)
- Earlier in cycle: `check-product.mjs`, `film.mjs`, `shelf.mjs`, and `verify-stage35.mjs` all **PASS**
- Visual screenshots inspected via `read_file`: EN/AR Menu desktop & mobile (`390px`), EN/AR Cart, Checkout, and Confirmation (minor cosmetic note: search placeholder text trims slightly on 390px input).

### Live preview
Production server running locally on `http://127.0.0.1:3000/en` and `/ar` (including `/menu`, `/cart`, `/checkout`, `/order-confirmation`).

### Next proposed step
**Milestone 5:** Complete **About**, **Branches**, and **Experience** pages using verified research copy and imagery (with explicit placeholder/reference labels, past 22 Oct 2026 Mosaic Art Workshop archive, no fabricated upcoming events, and simulated booking preview).

---

## 2026-12-25 — Blender 5.3.1 3D Upgrade Pass (real-time GLBs + Cycles showcase)

Upgraded both the real-time Three.js/R3F hero models and all Blender Cycles editorial renders using Blender 5.3.1 headless:

### Real-time GLBs (`scripts/product.py`, `scripts/chapters.py`, `public/product/`)
- `cup.glb` (46.1 KB Meshopt): refined lid silhouette + new corrugated kraft **`Sleeve`** mesh.
- `latte.glb` (55.6 KB Meshopt): organically melted beveled `Ice` + sculpted **`CoffeeSplash`** and **`MilkSplash`** crowns with satellite teardrop droplets (replacing procedural `TorusGeometry` hoops).
- `split.glb` (143.6 KB Meshopt): subdivided craggy 3D fracture seam + irregular beveled **`Chunk`** node (replacing `dodecahedronGeometry` chips).
- `cookie.glb` (74.5 KB) & `bean.glb` (10.6 KB) re-exported & compressed. Total hero runtime GLBs: **255.9 KB**.
- `studio.tsx`, `pair.tsx`, `effects.tsx` updated with kraft sleeve material, lifted decal cylinder (zero Z-fighting), `meshPhysicalMaterial` chunks & splashes (`clearcoat`, `ior: 1.31` ice), and organic 3D fracture crumb cloud.
- `public/product/poster.webp` regenerated from the upgraded live 3D scene via `node scripts/review.mjs --poster`.

### Cycles showcase & Story renders (`scripts/showcase.py`, `public/showcase/`)
- Upgraded from 7 samples @ 480px grey world to **32 samples + OpenImageDenoise @ 640×640 AgX** lit by CC0 `studio_small_09_4k.exr` HDRI.
- Upgraded all 7 existing WebP renders (`flat`, `cookie`, `velvet`, `cocoa`, `pastry`, `fresh`, `latte`) and added 2 bespoke Story macro shots: `story-espresso.webp` and `story-cookie-break.webp` (wired into Section 6 Story).
- Added `--only=<names>` filter to `scripts/showcase.py` for fast targeted re-renders; fixed handle placement on `flat`, glass IOR (`1.04`) on `latte`/`fresh`, deeper croissant bake on `pastry`, and removed stray reference `Chunk` node in `story-cookie-break`.

### Verification results
- `pnpm typecheck` PASS · `pnpm lint` PASS · `pnpm test` PASS (3/3) · `pnpm build` PASS (16 SSG routes).
- `review.mjs --poster` PASS (13 draw calls) · `smoke.mjs` PASS · `check-product.mjs` PASS · `film.mjs` PASS · `shelf.mjs` PASS · `verify-stage35.mjs` PASS.
- Visual review completed for updated `en-film.png`, `en-scene-1/3/4.png`, `story-espresso.webp`, `story-cookie-break.webp`, `flat.webp`, `pastry.webp`, `fresh.webp`, `latte.webp`, and `stage35-en-story.png`.
- See updated [ASSET-MANIFEST.md](ASSET-MANIFEST.md).

### Live preview
Production server running locally on `http://127.0.0.1:3000/en` and `http://127.0.0.1:3000/ar`.

### Next proposed step
Milestone 4 (Full Menu + Product Drawer + Cart + simulated Checkout + Order Confirmation), plus optional replacement of procedural croissant/ceramic cup if the user downloads higher-detail CC0/CC BY models into `downloaded-3d/`.

---

## 2026-12-25 — Stage 3.5 Complete Homepage + structural fixes

Baseline committed (`c1e31b3`, 103 files). Leftover servers on ports 3000 and 3001 stopped. `pnpm@11.25.0` installed globally and verified.

### What was fixed / added

1. **Multiple root layouts for real `<html lang>` & `<html dir>`:**
   - Replaced `src/app/layout.tsx`, `src/app/page.tsx`, and `src/app/not-found.tsx` with `src/app/(root)/{layout,page,not-found}.tsx` and `src/app/[locale]/{layout,not-found}.tsx`.
   - `/en/*` renders `<html lang="en" dir="ltr">`; `/ar/*` renders `<html lang="ar" dir="rtl">` with localized `generateMetadata`.
2. **Centralized bilingual copy:** `src/data/site-copy.ts` holds typed `en`/`ar` copy for demo banner, nav/mobile menu, Homepage Sections 6–10, branch metadata, historical Mosaic Art Workshop (22 Oct 2026, marked past), social links, reference phone candidates (unconfirmed), and 3D credits (CC BY 4.0 + CC0).
3. **Sticky compact header + mobile drawer + live bag count:** `src/components/site-header.tsx` renders unchanged `/branding/logo.png`, desktop nav with `aria-current`, route-preserving locale toggle, live `ShoppingBag` count from `useBag`, Explore Menu CTA, and accessible Radix Dialog mobile drawer (`<= 760px`) with Escape close. Fixed `.shade`/`.tray` z-index (`30`/`31`) above `.site-header` (`20`) and offset `.film[data-scene] .chapters` below the sticky header.
4. **Homepage Sections 6–9:** `src/components/home-story-sections.tsx`
   - Section 6: **Coffee & Cookies Story** (dark `#111`, since-2020 statement, 3 verified stats, concept 3D renders, About link).
   - Section 7: **More Than Coffee** (Stanley Focus Zone, Coffee on the Go, past Mosaic Art Workshop with Artiva on 22 Oct 2026 — no upcoming events fabricated).
   - Section 8: **Find Your AIWA** (Stanley & Sidi Gaber Railway Station cards with hours confirmation disclaimer, Google Maps links, plus codes, and Branches link).
   - Section 9: **Final CTA** (yellow `#ffc400`, "Ready for a Good Mood?", Explore Menu & Find a branch pills).
5. **Section 10 — Premium Footer:** `src/components/site-footer.tsx` (shared on all routes, fully bilingual & RTL-safe, 4-column grid with nav, branches, social + unconfirmed reference phones, demo notice, and `#credits` bar covering Fervinas, texturecan, and Poly Haven HDRI).
6. **Styling & BiDi/RTL fixes:** `src/app/home-complete.css` using CSS logical properties, WCAG-compliant contrast, responsive breakpoints down to `320px`, and `prefers-reduced-motion` support. Wrapped plus codes, time ranges, and phone numbers in `<bdi dir="ltr">` so Arabic aligns natively right with accurate LTR digit ranges.

### Verification results

- `pnpm typecheck` PASS · `pnpm lint` PASS · `pnpm test` PASS (3/3 catalog tests) · `pnpm build` PASS (`/`, `/_not-found`, 16 SSG locale routes).
- Legacy browser scripts on `http://127.0.0.1:3001` (production server): `smoke.mjs`, `check-product.mjs`, `film.mjs`, `shelf.mjs` all PASS (legacy `docs/` snapshots restored from backup afterwards).
- Stage 3.5 Playwright check (`1440×900`, `390×844`, `320×800`, EN & AR): PASS — `<html lang>`/`<html dir>` verified, zero horizontal or header overflow, all 10 sections present in order, `#credits` present, all 13 external links use `target="_blank"`, mobile drawer opens with 6 links and closes with Escape, header bag count synced live (`0` → `1`), `.tray` z-index (`31`) > `.site-header` z-index (`20`).
- Visual screenshot review completed for EN & AR desktop/mobile plus dedicated Story, More, Branches, and Footer captures. BiDi alignment fixes verified in a second capture pass.
- Local server stopped after QA.

### Stage ↔ milestone map

| Stage | Master prompt milestone | Status |
|---|---|---|
| Stage 0 preflight | M0 | Done |
| Stage 1 foundation | M1 | Done (`<html lang/dir>`, header, footer, centralized Stage 3.5 copy fixed; `next-intl` still optional/unused) |
| Stage 2 product view | M2 | Done |
| Stage 3 five-chapter hero | M3 part 1 | Done (prototype/concept 3D quality) |
| Homepage collections | M3 part 2 (sections 2–5) | Done |
| **Stage 3.5 Complete Homepage** | **M3 part 3 (sections 6–10)** | **Done & verified** |
| Next: M4 or Blender 3D pass | M4 / M2–M3 upgrade | Pending approval |

### Next proposed step

Either:
- **Milestone 4 (Recommended next):** Full Menu experience (images/concept visuals, product customization drawer, add-to-bag across all 64 items & 11 categories), dedicated Cart page, multi-step simulated Checkout, and Order Confirmation — reusing the existing `useBag` (`aiwa-bag` v1) store.
- **OR Blender 3D Upgrade Pass:** Upgrade the procedural cups, cookie fracture seam, splash meshes, ice, and 200px cup logo texture using Blender 5.3.1 headless before moving to M4.

---

## 2026-12-25 — Takeover audit (no feature code changed)

New session took over from the previous model. Read-only audit plus verification runs (`tsc`, `eslint`, `vitest`, `next build`, `smoke`, `check-product`, `film`, `shelf`, Blender 5.3.1 check). Saved as baseline commit `c1e31b3`.
