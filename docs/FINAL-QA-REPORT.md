# AIWA Café — Stage 8 Final QA Report

**Date:** 2026-12-28  
**Project:** AIWA Café — Unofficial Private Interactive 3D Web Demo  
**Safety Checkpoint:** Git tag `stage-8-checkpoint` (`862b9c7`)  
**Local Production Export Audited:** `out/` via `node scripts/serve-out.mjs --port 3001` (**25 static paths**, `294` files, `39.11 MB`)  
**Live Stage 8 Production Deployment:** `https://aiwa-cafe.pages.dev` (deployment `1296019b-331f-4325-9482-9f9fcd61e403`, `status: success`, commit `b56907b`)  
**Previous Pre-Stage-8 Baseline:** `d2aa95d0-2ce4-4223-aeb7-d2ec32851b91` (`862b9c7`)  
**Machine-Readable Results:** [FINAL-QA-RESULTS.json](FINAL-QA-RESULTS.json)  
**Verified Screenshots (`19` PNGs):** [final-qa-screenshots/](final-qa-screenshots/)  
**Demo Playbook:** [CLIENT-DEMO-CHECKLIST.md](CLIENT-DEMO-CHECKLIST.md)

---

## 1. Executive Summary & Readiness Verdict

**Verdict: CONDITIONALLY READY** *(for private client demo)*

All critical runtime, visibility, 3D stability, checkout transition, floating-button overlap, responsive, and accessibility defects discovered during the independent review and Stage 8 audit have been **fixed and verified locally** against the production static export (`out/`).

- **Why ready for a private demo:** `0` console/page errors, `0` stuck blank sections, `0` crashes in `/en/builder` & `/ar/builder` under rapid stress toggling, `0` `EGP 0` checkout flashes, `0/100` horizontal overflows (`320–1920px` × 10 routes), `0` WCAG 2.2 AA `axe-core` violations across 10 EN/AR routes, **`0` production dependency vulnerabilities**, and **`-1.57 MB`** runtime HDR download eliminated via procedural `<StudioEnvironment>`.
- **Conditions before calling it fully live/public-ready:**
  1. **Test Safari / WebKit on Apple hardware** — Playwright WebKit crashes on launch on this Windows host (`exitCode=3236495362` / `0xC0E90002`); physical iOS/Android devices were not available here.
  2. **Management sign-off & publication-rights clearance** — required for AIWA logo, reference/gallery/reel media, branch hours, phone assignments, and live menu pricing prior to any public release.
  3. **Access control if confidentiality is required** — `X-Robots-Tag: noindex, nofollow` does not make `https://aiwa-cafe.pages.dev` private; enable Cloudflare Access if restricting external access.

---

## 2. Issues Discovered, Root Causes & Implemented Fixes

| # | Severity | Issue | Root Cause | Implemented Fix | Files Changed |
|---|---|---|---|---|---|
| 1 | **Critical** | Blank homepage / dimmed hero (`opacity: 0`) on initial load (`https://aiwa-cafe.pages.dev` baseline showed `heroOpacityBeforeStage8: 0` on `/en`, `/ar`, `/en/menu`, `/en/experience`) | `ScrollCinema.bindHero()` hid hero children at `opacity: 0` until scrolling `130px`, and `choreography.ts`, `menu-choreography.ts`, `page-3d-choreography.ts` started Scene 1 titles at `opacity: 0.10–0.12`. | Rewrote `ScrollCinema` so heroes animate immediately on mount (`opacity: 0.92 → 1`) with an `850ms` failsafe; switched below-the-fold reveals to `once: true` + `IntersectionObserver` watchdog; raised Scene 1 title floors to `0.85/0.88`. | `src/components/scroll-cinema.tsx`, `src/app/scroll-cinema.css`, `src/components/choreography.ts`, `src/components/menu-choreography.ts`, `src/components/page-3d-choreography.ts`, `scripts/scroll-cinema.mjs` |
| 2 | **Critical** | `/ar/builder` temporary crash (`This page couldn't load`) & GPU context leaks across route hops | `BuilderPage` lacked a React ErrorBoundary and WebGL2/reduced-motion gating; 6 other 3D components created throwaway `webgl2` probe contexts without calling `loseContext()`. | Created `hasWebGL2()` (single cached probe + immediate `WEBGL_lose_context.loseContext()`), `<Canvas3DGuard resetKey={...}>` error boundary, and `Retry 3D preview` recovery button; guarded all GLTF node lookups across all 7 3D stages. | `src/lib/webgl.ts`, `src/components/canvas-3d-guard.tsx`, `src/components/builder-page.tsx`, `src/components/builder-stage-3d.tsx`, `src/components/product-view.tsx`, `src/components/studio.tsx`, `src/components/pair.tsx`, `src/components/menu-3d-hero.tsx`, `src/components/menu-3d-stage.tsx`, `src/components/page-3d-hero.tsx`, `src/components/page-3d-stage.tsx`, `src/components/mood-page.tsx`, `src/components/mood-stage-3d.tsx`, `src/components/home-showcase.tsx`, `src/components/product-drawer.tsx`, `src/components/drawer-3d-preview.tsx` |
| 3 | **High** | Checkout bag total flashed `EGP 146 → EGP 0` while transitioning to confirmation | `CheckoutPage` called `useBag.getState().clear()` synchronously before `router.push(...)` completed. | Snapshotted `submittedOrder` in local React state during navigation and deferred bag clearing to a single guarded `useEffect` on `ConfirmationPage` mount via `clearedRef`. | `src/stores/demo-order.ts`, `src/components/checkout-page.tsx`, `src/components/confirmation-page.tsx` |
| 4 | **High** | Floating **Pick My Coffee** Mood Wheel FAB overlapped footer links, checkout/cart controls, and mobile bag bars | FAB rendered on every route at `z-index: 25` without footer or sticky-bar awareness. | Added `shouldShowMoodWheelFab(pathname)` (hidden on `/cart`, `/checkout`, `/order-confirmation`), `IntersectionObserver` hiding over `footer.site-footer`, `.mw-fab--lifted` above `.cm-bag-bar` (safe-area aware), and lowered `z-index` to `18`. | `src/data/mood-wheel.ts`, `src/components/mood-wheel-modal.tsx`, `src/app/mood-wheel.css` |
| 5 | **High** | `1.57 MB` external `/product/studio.hdr` requested on every 3D route | All 7 R3F stages used `<Environment files="/product/studio.hdr" />`. | Replaced with `<StudioEnvironment>` using procedural Drei `<Environment resolution={128} frames={1}>` + warm `<Lightformer>` softboxes (**`0 KB` network transfer**); kept `studio.hdr` archived for offline Blender reference. | `src/components/studio-env.tsx` + all 7 3D stage files |
| 6 | **Medium** | Crowded header spacing at mid/narrow desktop widths | Utility icons (`Cup`, `Gifts`, Sound, Search) sat tight next to nav links with duplicated `Explore menu` CTA. | Added subtle vertical divider on desktop, compacted `Cup`/`Gifts` icons at `<= 1380px`, and hid redundant `Explore menu` CTA at `<= 1120px` while keeping every feature accessible. | `src/app/home-complete.css` |
| 7 | **Medium** | WCAG 2.2 AA `color-contrast` violations (`serious`) on `/en` and `/ar` | Inactive upcoming bundle buttons used `opacity: 0.35` on `#FFC400` yellow. | Raised `upcoming` opacity to `0.78` and `past` to `0.88`. Re-verified `0` violations across all 10 routes. | `src/app/showcase.css` |
| 8 | **Medium** | `/ar/mood@320` horizontal overflow (`356px > 320px`) | Long Arabic CTA pill `.mood-link-outline` had `white-space: nowrap`. | Added `max-width: 100%; white-space: normal; text-align: center; line-height: 1.35; padding-block: 10px;`. Re-verified `320px <= 320px`. | `src/app/mood.css` |
| 9 | **Low** | Static export missing security/cache headers in `public/_headers` | Initial Cloudflare deploy only set `X-Robots-Tag: noindex, nofollow`. | Added `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), payment=(), usb=()`, and `Cache-Control` rules for static assets. | `public/_headers`, `scripts/serve-out.mjs`, `package.json` |

---

## 3. Before-and-After Comparison

| Metric | Live Pre-Stage-8 Baseline (`aiwa-cafe.pages.dev`) | Stage 8 Local Production Export (`out/`) |
|---|---|---|
| Initial hero copy opacity (`scrollY = 0`) on `/en`, `/ar`, `/en/menu`, `/en/experience` | **`0`** (blank until scrolled) | **`1`** (immediately visible + `850ms` failsafe) |
| Stuck `.sc-item` elements after scroll | Possible on filtered/fast scroll | **`0`** |
| `/ar/builder` 3D error boundary + WebGL2 leak fix | Unprotected; probe contexts leaked | **`Canvas3DGuard` + `hasWebGL2()` + Retry button (`errors: []` on 10× stress toggle)** |
| `studio.hdr` network request | Requested (`~1.57 MB` external HDR) | **`0 KB`** (procedural `<StudioEnvironment>`) |
| Cold video transfer (`preload="none"`) | `0 KB` | **`0 KB`** |
| Checkout `EGP 0` flash during transition | Observed (`EGP 146 → EGP 0`) | **`0` flashes** (`zeroFlashes: []`) |
| Mood Wheel FAB overlap on cart/checkout/footer/menu bar | Overlapped | **Hidden on cart/checkout/confirm & footer; lifted above `.cm-bag-bar`** |
| Responsive matrix (`10` widths × `10` routes) | Not fully audited | **`0/100` overflows** |
| WCAG 2.2 AA (`axe-core`) violations (10 routes) | `2` serious (`color-contrast`, caught on initial Stage 8 run) | **`0` violations** |
| Production dependency vulnerabilities (`pnpm audit --prod`) | Unaudited in M7 | **`0` vulnerabilities** |

---

## 4. Performance Metrics (`docs/FINAL-QA-RESULTS.json`)

Measured via Playwright on local production export (`127.0.0.1:3001`, headless Chromium SwiftShader software WebGL — real GPU devices render significantly faster).

| Route | Cold FCP / LCP (ms) | Cold CLS | Warm LCP (ms) | Cold JS / CSS / Img / GLB (KB) | `studio.hdr` / Video (KB) |
|---|---:|---:|---:|---:|---:|
| `/en` | `436 / 436` | `0.1916` | `400` | `2226 / 222 / 1353 / 256` | **`0 / 0`** |
| `/en/menu` | `188 / 752` | `0.0288` | `324` | `2223 / 222 / 1054 / 568` | **`0 / 0`** |
| `/en/mood` | `508 / 508` | `0.0016` | `244` | `1154 / 222 / 182 / 0` | **`0 / 0`** |
| `/ar/builder` | `436 / 436` | `0.1311` | `416` | `2236 / 222 / 627 / 187` | **`0 / 0`** |
| `/en/about` | `376 / 376` | `0.0301` | `308` | `2227 / 222 / 1300 / 221` | **`0 / 0`** |
| `/en/branches` | `280 / 280` | `0.0368` | `144` | `2227 / 222 / 420 / 142` | **`0 / 0`** |
| `/en/experience` | `368 / 368` | `0.0290` | `504` | `2227 / 222 / 963 / 329` | **`0 / 0`** |

- **Note on JS/CSS sizes:** Values above report **uncompressed resource bytes** (vs gzipped transfer sizes reported in earlier M7 `qa-report.json`).
- **Note on cold TBT:** Software WebGL (SwiftShader) shader compilation on headless CPU produces high synthetic TBT (`~5.7–7.1s`) on 3D routes, whereas `/en/mood` cold TBT is `41 ms` (`0 ms` warm). Real GPU laptops/phones compile shaders substantially faster.
- **Throttled Mobile (`4× CPU / 1.6 Mbps`):**
  - `/en`: LCP `5340 ms`, CLS `0.0707`, `canvasCount: 0` (non-blocking HTML paint), `video: 0 KB`, `hdr: 0 KB`.
  - `/en/menu`: LCP `1340 ms`, CLS `0.0106`, `canvasCount: 0`, `video: 0 KB`, `hdr: 0 KB`.
- **Memory stability:** JS Heap across 7 consecutive route visits (`/en → /en/menu → /en/builder → /en/mood → /en/branches → /en/experience → /en`) remained **flat at `43 MB`** on every sample (`0 MB` growth).

---

## 5. Cross-Browser Compatibility Matrix

| Browser / Engine | Version | `/en` | `/ar/builder` | Console Errors | Status |
|---|---|---|---|---:|---|
| Chromium (Playwright) | `161.0.8219.4` | PASS | PASS | `0` | **PASS** |
| Google Chrome | `159.0.8154.113` | PASS | PASS | `0` | **PASS** |
| Microsoft Edge | `159.0.4402.78` | PASS | PASS | `0` | **PASS** |
| Firefox | `162.0.1` | PASS | PASS | `0` | **PASS** |
| WebKit (Playwright) | `2413` | — | — | Exit `0xC0E90002` (`3236495362`) | **BLOCKED** (Windows Playwright launch crash) |
| Physical iOS Safari / Android Chrome | — | — | — | — | **Not tested** (no physical device in this environment) |

---

## 6. Responsive Testing Matrix (`10` Widths × `10` Routes = `100` Checks)

- **Widths tested:** `320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920 px`.
- **Result:** **`0/100` horizontal overflows** *(initial `/ar/mood@320` overflow `356 > 320` fixed in `src/app/mood.css` and re-verified `320 <= 320`)*.

---

## 7. Accessibility Audit (`@axe-core/playwright` 4.14.1, WCAG 2.2 AA)

- **Routes audited:** `/en`, `/ar`, `/en/menu`, `/ar/menu`, `/en/mood`, `/ar/builder`, `/ar/gifts`, `/en/branches`, `/en/experience`, `/en/cart`.
- **Result:** **`0` violations** across all 10 routes (`0` critical/serious). Initial 2 `color-contrast` violations on inactive yellow bundle buttons (`/en`, `/ar`) were fixed in `src/app/showcase.css` and re-verified `0/0`.
- **Additional checks:** Keyboard navigation, `Ctrl+K` / `Escape`, single `<h1>` landmarks, reduced motion, muted-by-default Web Audio, and non-WebGL fallbacks verified.

---

## 8. Automated Build & Feature Regression Results

| Suite | Result | Details |
|---|---|---|
| `pnpm install --frozen-lockfile` | **PASS** | Reproducible lockfile (`Already up to date`, `pnpm v11.25.0`) |
| `pnpm typecheck` | **PASS** | `tsc --noEmit` (`0` errors) |
| `pnpm lint` | **PASS** | `eslint .` (`0` errors, `0` warnings) |
| `pnpm test` | **PASS** | **7 files, 26/26 tests** (`catalog`, `bag`, `mood`, `builder-distance`, `flavor-profile`, `mood-wheel`, `stage8-regressions`) |
| `pnpm build` | **PASS** | **25/25 static paths** exported to `out/` (`294` files, `39.11 MB`) |
| `pnpm audit --prod --audit-level=moderate` | **PASS** | `No known vulnerabilities found` |
| `scripts/smoke.mjs` | **PASS** | `SMOKE=0` — 16 routes, Arabic search, 5 widths |
| `scripts/scroll-cinema.mjs` | **PASS** | `SCROLL_CINEMA=0` — immediate hero visibility, 0 stuck items, reduced motion |
| `scripts/milestone5.mjs` | **PASS** | `M5=0` — About/Branches/Experience, branch handoff, `DEMO-EXP-1694`, `piiLeak: false` |
| `scripts/commerce.mjs` | **PASS** | `COMMERCE_E2E_OK` — `173 / 327 / 352 EGP`, `64` unique images, `DEMO-AIWA-8288`, `piiLeak: false` |
| `scripts/stage8-qa.mjs` | **PASS** | Visibility, `/en` & `/ar/builder` 10× stress, checkout zero-flash, FAB overlap, 100 responsive checks, 5-browser matrix, axe-core WCAG 2.2 AA, perf & heap |

---

## 9. Security, Privacy & Publication Rights Findings

- **No backend / no live transmission:** Zero real orders, zero payment gateways, zero card/CVV inputs, zero auth/login, zero database.
- **Zero PII persistence:** `localStorage` holds only `aiwa-bag` (product/option/addon IDs & integer qty). Checkout form, gift card text, and booking preview exist solely in React/Zustand memory. Geolocation on `/branches` is strictly click-only and calculated locally (Haversine).
- **Static asset hygiene:** Raw `.blend`, `.exr`, `inputs/`, `downloaded-3d/`, and `videos, images/` stay outside `public/` and outside `out/`.
- **Account identifier hygiene:** Removed the Cloudflare account email reference previously logged in `docs/PROGRESS.md`.
- **Security headers (`public/_headers`):** `X-Robots-Tag: noindex, nofollow`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), payment=(), usb=()`.
- **Important privacy warning (`noindex != private`):** `X-Robots-Tag: noindex, nofollow` prevents search-engine indexing, **not** direct URL access. Before sharing broadly, add **Cloudflare Access** (Zero Trust) or restrict to private preview sessions.
- **Publication rights clearance required:** AIWA's raster logo (`200px` reference PNG), `public/reference/` watermarked directory images, `public/gallery/` and `public/reels/` user-supplied photos/videos (including customer/workshop participants), and the AI-generated `sidi-gaber-map-cup.webp` concept graphic require official brand approval, participant consent, and high-resolution replacements before any public launch.

---

## 10. Cloudflare Pages Deployment Verification

- **Static export compatibility:** `output: "export"` builds cleanly to `out/` (`294` files, `39.11 MB`, max file `cafe-hangout.mp4` `7.19 MB` — well under Cloudflare Pages' `25 MB` per-file cap).
- **Redirects & headers:** `public/_redirects` handles `/` → `/en` (`302`); `public/_headers` enforces security & cache headers.
- **Next.js 16 RSC dot-alias parity:** Verified via `scripts/serve-out.mjs` locally; live Cloudflare Pages direct upload requires the 24 manifest dot-aliases so optional catch-all RSC prefetches return `200` with zero 404s.
- **Deployment status:** Stage 8 commit `b56907b` has been **deployed and verified live** on `https://aiwa-cafe.pages.dev` (deployment `1296019b-331f-4325-9482-9f9fcd61e403`, `status: success`, `316` manifest entries including `24` RSC dot-aliases). Live verification confirmed `/` → `302 /en`, `/en` & `/ar` → `200`, all 5 security headers active, `studioHdrRequests: 0`, `heroOpacity: 1` across `/en`, `/ar`, `/en/menu`, `/ar/builder`, and `/en/experience`, `failedUrls: []`, `errors: []`, and `overflow: false`.

---

## 11. Remaining Limitations

1. **WebKit Playwright on Windows:** Crashes at launch (`exitCode=3236495362`); test Safari on macOS/iOS hardware.
2. **Physical mobile devices:** Not tested on real iOS/Android hardware inside this environment.
3. **Cold headless software-WebGL TBT:** High synthetic CPU TBT under SwiftShader; verify perceived smoothness on client presentation laptop before demo.
4. **Live URL parity:** `https://aiwa-cafe.pages.dev` awaits approval to receive the Stage 8 build.
5. **Brand & operational confirmations:** Vector logo, official storefront photography, confirmed branch hours, phone assignments, Stanley menu pricing/availability, and publication rights remain pending AIWA management approval.
6. **Public repo / URL notice:** Confirm GitHub repo stays private and consider Cloudflare Access if sharing `*.pages.dev` externally.
