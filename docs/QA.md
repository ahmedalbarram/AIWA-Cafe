# QA History & Latest Stage 8 Verification Summary

> **Latest authoritative Stage 8 QA report:** See [FINAL-QA-REPORT.md](FINAL-QA-REPORT.md), [CLIENT-DEMO-CHECKLIST.md](CLIENT-DEMO-CHECKLIST.md), machine-readable [FINAL-QA-RESULTS.json](FINAL-QA-RESULTS.json), and `19` verified screenshots in [final-qa-screenshots/](final-qa-screenshots/).

---

## Stage 8 — Final QA & Optimization (2026-12-28)

Verified against local Cloudflare-mirror production export (`node scripts/serve-out.mjs --port 3001`, serving `out/`, **25 static paths**, `294` files, `39.11 MB`).

### 1. Automated Builds & Regression Suites

| Check | Result |
|---|---|
| `pnpm install --frozen-lockfile` | **PASS** (`Already up to date`, `pnpm v11.25.0`) |
| `pnpm typecheck` (`tsc --noEmit`) | **PASS** (`0` errors) |
| `pnpm lint` (`eslint .`) | **PASS** (`0` errors, `0` warnings) |
| `pnpm test` (`vitest run`) | **PASS** — **7 files, 26/26 tests** (incl. `tests/stage8-regressions.test.ts`) |
| `pnpm build` (`next build`) | **PASS** — **25/25 static export paths** (`22` localized routes + `/` + `/_not-found` + `404`) |
| `pnpm audit --prod --audit-level=moderate` | **PASS** (`0` known vulnerabilities) |
| `scripts/smoke.mjs` | **PASS** (`SMOKE=0`, 16 routes, bilingual search, 5 widths) |
| `scripts/scroll-cinema.mjs` | **PASS** (`SCROLL_CINEMA=0`, immediate hero visibility `opacity >= 0.95`, `0` stuck items, reduced motion) |
| `scripts/milestone5.mjs` | **PASS** (`M5=0`, About/Branches/Experience, branch handoff, `DEMO-EXP-1694`, `piiLeak: false`) |
| `scripts/commerce.mjs` | **PASS** (`COMMERCE_E2E_OK`, `173 / 327 / 352 EGP`, `64` unique images, `DEMO-AIWA-8288`, `piiLeak: false`) |
| `scripts/stage8-qa.mjs` (+ post-fix re-checks) | **PASS** (see breakdown below) |

### 2. Cross-Browser Matrix (`scripts/stage8-qa.mjs`)

| Engine | Version | `/en` | `/ar/builder` | Console / Page Errors | Status |
|---|---|---|---|---:|---|
| Chromium (Playwright) | `161.0.8219.4` | OK | OK | `0` | **PASS** |
| Google Chrome | `159.0.8154.113` | OK | OK | `0` | **PASS** |
| Microsoft Edge | `159.0.4402.78` | OK | OK | `0` | **PASS** |
| Firefox | `162.0.1` | OK | OK | `0` | **PASS** |
| WebKit | `2413` | — | — | Exit `0xC0E90002` (`3236495362`) | **BLOCKED** (Windows Playwright launch crash) |

### 3. Responsive, Accessibility & Key Stage 8 Audits

- **Visibility:** `enHome.copyOpacity = 1`, `arHome.copyOpacity = 1`, `enMenu.heroOpacity = 1`, `enHomeStuckItems = 0` *(vs live pre-Stage-8 baseline: `heroOpacityBeforeStage8 = 0` on `/en`, `/ar`, `/en/menu`, `/en/experience`)*.
- **3D Cup Studio stress (`/en/builder` & `/ar/builder`):** 10 rapid hot↔iced toggles + Surprise Me + Reset → **`errors: []`**, bundle unlocked on reset (`EGP 129` / `١٢٩ ج.م.`).
- **Checkout transition:** `zeroFlashes: []`, confirmation total `EGP 173`, bag cleared once on mount, `hasPii: false`.
- **Mood Wheel FAB overlap:** `homeFooterHidden: true`, `menuFabLifted: true`, `cartFabHidden: true`, `checkoutFabHidden: true`, `confirmFabHidden: true`.
- **Responsive matrix (10 widths × 10 routes = 100 checks):** `320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920` → **`0/100` overflows** *(initial `/ar/mood@320` 36px overflow fixed in `src/app/mood.css` and re-verified `320 <= 320`)*.
- **WCAG 2.2 AA (`@axe-core/playwright` 4.14.1 across 10 EN/AR routes):** **`0` violations** *(initial 2 `color-contrast` violations on inactive bundle buttons on `/en` & `/ar` fixed in `src/app/showcase.css` and re-verified `0/0`)*.
- **Performance highlights (`FINAL-QA-RESULTS.json`):**
  - `studio.hdr`: **`0 KB`** runtime transfer on all routes *(eliminated `1.57 MB` external HDR download vs `studioHdrRequested: true` on live baseline)*.
  - `video`: **`0 KB`** on cold paint across all routes (`preload="none"`).
  - Cold LCP (desktop headless): `/en` `436 ms`, `/en/menu` `752 ms`, `/en/mood` `508 ms`, `/ar/builder` `436 ms`, `/en/about` `376 ms`, `/en/branches` `280 ms`, `/en/experience` `368 ms`.
  - Warm LCP: `/en` `400 ms`, `/en/menu` `324 ms`, `/en/mood` `244 ms`, `/ar/builder` `416 ms`, `/en/about` `308 ms`, `/en/branches` `144 ms`, `/en/experience` `504 ms`.
  - Throttled mobile (`4× CPU / 1.6 Mbps`): `/en` LCP `5340 ms` / CLS `0.0707` / `canvasCount: 0`; `/en/menu` LCP `1340 ms` / CLS `0.0106` / `canvasCount: 0`.
  - JS Heap across 7 consecutive route hops: flat **`43 MB`**.

---

## Historical Snapshot — Milestone 7 (2026-12-27, Pre-Stage-8)

Previous 18-route Milestone 7 results are preserved in [qa-report.json](qa-report.json) for historical comparison (`21` static paths, `11/11` unit tests, `studio.hdr` `1.61 MB` shared download, Chromium + Firefox `18/18` PASS, WebKit blocked on Windows).

Key historical fixes retained in Stage 8:
1. Arabic BiDi status label inside `dir="ltr"` 3D hero bars (`dir={ar ? "rtl" : "ltr"}`).
2. Menu cold-load CLS reduction (`0.89` → `0.0001` via `100svh` `<Suspense>` fallback).
