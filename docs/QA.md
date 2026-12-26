# Milestone 6 — Cross-Browser, Accessibility & Performance QA Report

Date: 2026-12-26. Measured on local production build (`next start --hostname 127.0.0.1 --port 3001`, Next.js 16.5.3). Full raw JSON saved in [qa-report.json](qa-report.json).

## Cross-Engine Matrix (`scripts/qa-milestone6.mjs`)

| Engine | Result | Routes (EN/AR) | Bilingual Search | 173 EGP Cart + Locale Switch | Overflows (`320 / 390 / 1440`) | Errors |
|---|---|---|---|---|---|---|
| Chromium (Playwright) | **PASS** | 16/16 (`200`) | PASS | PASS | 0 | 0 |
| Firefox 1589 | **PASS** | 16/16 (`200`) | PASS | PASS | 0 | 0 |
| WebKit 2413 | **BLOCKED** | — | — | — | — | `browserType.launch: spawn UNKNOWN` on this Windows host |

## Bugs Caught & Fixed During Milestone 6

1. **Arabic BiDi scramble under 3D heroes (`qa-firefox-ar-menu.png`):** `معاينة 3D ثابتة` rendered scrambled as `ثابتة Dمعاينة 3` inside the `dir="ltr"` rotation controls bar. Fixed by adding `dir={ar ? "rtl" : "ltr"}` on `.m3d-controls__status` (`src/components/menu-3d-hero.tsx`) and `.p3d-controls__status` (`src/components/page-3d-hero.tsx`). Re-verified visually in Firefox.
2. **Menu cold-load CLS (`0.89 → 0.0003`):** `<Suspense>` wrapping `<Menu />` had no fallback, causing SSR to render `site-footer` at the top before pushing it down on hydration. Added a `100svh` `#111` fallback in `src/app/[locale]/[[...page]]/page.tsx` and reserved `min-height: 100svh` under `prefers-reduced-motion: no-preference` on `.m3d-film`/`.m3d-hero` (`src/app/commerce.css`) and `.p3d-film`/`.p3d-hero` (`src/app/pages.css`).

## Keyboard & Accessibility Audit (Chromium)

- **Landmarks & headings:** 0 issues across all 16 EN/AR routes (single `<h1>`, `<header>`, `<nav>`, `<main id="main">`, `<footer>`).
- **Images:** 0 missing `alt` attributes, 0 broken images after scrolling lazy images into view across all 16 routes.
- **Keyboard & Escape:** `Tab` navigates header controls; `Escape` closes Product Drawer, Cart Drawer, Experience Archive Dialog, and Mobile Nav Drawer (`390px`).

## Performance & Transfer Measurements (cold load, local loopback)

| Route (Desktop `1440×900`) | LCP (ms) | CLS | DCL (ms) | Load (ms) | JS (KB) | CSS (KB) | Img (KB) | 3D GLB/HDR (KB) | Font (KB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/en` | 304 | 0.1013 | 51 | 315 | 591 | 20 | 783 | 1731 | 98 |
| `/en/menu` | 0* | **0.0003** | 520 | 1326 | 590 | 20 | 275 | 0* | 98 |
| `/en/about` | 256 | **0.0087** | 197 | 307 | 591 | 20 | 1113 | 1712 | 98 |
| `/en/branches` | 0* | **0.0036** | 1953 | 2016 | 350 | 20 | 223 | 0* | 98 |
| `/en/experience` | 260 | **0.0037** | 219 | 279 | 591 | 20 | 572 | 1794 | 98 |

| Route (Mobile `390×844`) | LCP (ms) | CLS | DCL (ms) | Load (ms) | JS (KB) | CSS (KB) | Img (KB) | 3D GLB/HDR (KB) | Font (KB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/en` | 0* | 0.0790 | 2284 | 2413 | 303 | 20 | 251 | 0* | 98 |
| `/en/menu` | 540 | **0.0003** | 188 | 236 | 590 | 20 | 644 | 2035 | 98 |
| `/en/about` | 1168 | **0.0055** | 718 | 736 | 591 | 20 | 822 | 1712 | 98 |
| `/en/branches` | 1248 | **0.0040** | 1527 | 2108 | 302 | 20 | 223 | 0* | 98 |
| `/en/experience` | 224 | 0.1079 | 211 | 301 | 591 | 20 | 572 | 1794 | 98 |

*\*`0` indicates `model3d` lazy chunk or LCP entry had not yet fired inside the 800ms post-networkidle window under headless CPU load. Note: `studio.hdr` alone accounts for ~1.61 MB of the 3D transfer (shared & browser-cached across routes); throttled mobile (`1.6 Mbps`, `150ms` RTT, `4×` CPU) LCP measured `4460 ms` on `/en` and `1412 ms` on `/en/menu` with `0` blocking `<canvas>` during initial paint.*

## Regression Suite

- `pnpm typecheck`: **PASS**
- `pnpm lint`: **PASS** (0 errors / 0 warnings)
- `pnpm test`: **PASS** (2 files, 8/8 tests)
- `pnpm build`: **PASS** (19/19 static routes)
- `scripts/commerce.mjs`, `scripts/scroll-cinema.mjs`, `scripts/milestone5.mjs`, `scripts/smoke.mjs`: **ALL PASS**

---

## Homepage collection review

Edge tested the English and Arabic collections on localhost port 3001. The shelf script exercises pause, hot/cold validation, the cold Spanish Latte selection, bundle selection, WebGL preview readiness, adding a pairing, closing the bag with Escape and checking two lines after reload. It checks horizontal overflow at 320, 390, 768, 1024 and 1440px in both motion modes. The rerun passed with no page errors after protecting the hero timeline against detached scene nodes. These are desktop viewport tests. The bag stores catalog identifiers, options and quantities locally. Checkout is outside this checkpoint.

Screenshots under docs use the en- and ar- prefixes with discover, featured and bundles. The Blender recipe and assets are listed in ASSET-CREDITS.md.

## Stage 2 review

Production build including TypeScript passed. ESLint and three catalog tests passed. Edge loaded 16 routes and checked English home and Arabic menu overflow at five widths under reduced motion. The WebGL review captured desktop and Arabic mobile, rotated the cup, reset it, exercised scroll in both directions, simulated context loss, confirmed fallback and checked the Coffee link returns 18 results. See product-profile.json for browser resource sizes and short frame sample. Browser inventory includes Firefox and WebKit. Cross-engine visual QA is pending. Earlier results below are historical.

# Verification — initial foundation

- Production build: PASS, Next.js 16.5.3; all 16 localized route variants generated. TypeScript: PASS.
- Vitest: PASS, 3 catalog tests (64 bilingual records / 11 categories, 173 EGP reference combination, espresso variant prices).
- ESLint: PASS, zero errors/warnings after configuration cleanup.
- Dependency peers: PASS after pinning TypeScript 5.9.3 and ESLint 9.39.2 to supported plugin ranges. ESLint 9 is flagged deprecated by the registry; replacing it requires the Next plugin ecosystem to support ESLint 10.
- Local production server: loopback 127.0.0.1:3000. Dev-server smoke: HTTP 200 at 127.0.0.1:3001/en.
- Installed Edge browser smoke: PASS, 16 route responses, Arabic search, no page errors. No horizontal overflow on English home / Arabic menu at 320, 390, 768, 1024, 1440 pixels. This is a foundation check, not complete page QA.
- Screenshots reviewed: foundation-desktop.png and foundation-ar-mobile.png. Identity foundation only; no finished 3D visuals. Arabic uses a temporary system face and some secondary copy remains English.
- Blender background imports: PASS for four assets. See geometry-audit.json. User extension-cache write denied but report produced.
- Native SWC transitive binding: Windows Application Control blocks the downloaded native module. Package is installed but cannot execute under current OS policy. Next build and catalog tests passed independently. No policy changes attempted.
- Browser provisioning: official Chromium downloaded. Firefox / WebKit provisioning in progress at this checkpoint; no Firefox/WebKit claims yet.

Not implemented/tested: real-time WebGL slice, GLB runtime decoding, five-scene timeline, hero poster, cart, product options, checkout, booking, full localization/accessibility, GPU profiling, Core Web Vitals and final responsive visual polish. No frame-rate/performance claims.
