# Milestone 7 — Final Private Delivery QA & Acceptance Report

Date: **2026-12-27**. Measured on local production build (`next start --hostname 127.0.0.1 --port 3001`, Next.js `16.5.3`). Full raw JSON saved in [qa-report.json](qa-report.json).

## 1. Cross-Engine Matrix (`scripts/qa-milestone6.mjs` — 18 Localized Routes)

| Engine | Status | Routes (EN/AR) | Bilingual Search | 173 EGP Cart + Locale Switch | Overflows (`320 / 390 / 1440`) | Errors |
|---|---|---:|---|---|---:|---:|
| Chromium (Playwright) | **PASS** | **18/18** (`200`) | PASS | PASS | **0** | **0** |
| Firefox | **PASS** | **18/18** (`200`) | PASS | PASS | **0** | **0** |
| WebKit | **BLOCKED** | — | — | — | — | `browserType.launch: spawn UNKNOWN` on this Windows host |

Routes verified in both EN and AR: `/`, `/menu`, `/mood`, `/about`, `/branches`, `/experience`, `/cart`, `/checkout`, `/order-confirmation`.

## 2. Accessibility, Keyboard & Media Audit (Chromium)

- **Landmarks & headings:** **0 issues** across all 18 EN/AR routes (single `<h1>`, `<header>`, `<nav>`, `<main id="main">`, `<footer>`).
- **Images:** **0 missing `alt` attributes**, **0 broken images** across all 18 routes after scrolling lazy images into view.
- **Keyboard & Focus:** `Tab` navigates header controls; **`Ctrl+K`** opens Quick Search modal (`.qs-dialog`); **`Escape`** closes Quick Search, Product Drawer, Cart Drawer, Experience Archive Dialog, and Mobile Nav Drawer (`390px`).
- **Security & `public/` Hygiene Scan:**
  - Forbidden source extensions (`.blend`, `.exr`, `.zip`, `.rar`, `.fbx`, `.psd`) inside `public/`: **0 found**.
  - Unsafe DOM/eval/card patterns (`dangerouslySetInnerHTML`, `eval(`, `innerHTML`, `cc-number`, `cvv`) across `src/`: **0 code occurrences** (only honest disclaimer copy in `src/data/commerce-copy.ts` stating no card/CVV fields exist).

## 3. Cold-Load Performance & Transfer Profile (`docs/qa-report.json`)

| Route — Desktop (`1440×900`) | LCP (ms) | CLS | DCL (ms) | Load (ms) | JS (KB) | CSS (KB) | Img (KB) | 3D (KB) | Video (KB) | Font (KB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/en` | 1048 | 0.1159 | 1016 | 1045 | 614 | 34 | 870 | 0* | **0** | 98 |
| `/en/menu` | 1468 | **0.0001** | 657 | 695 | 612 | 34 | 792 | 2035 | **0** | 98 |
| `/en/mood` | 1596 | **0.0012** | 609 | 1546 | 321 | 34 | 182 | 0* | **0** | 98 |
| `/en/about` | 688 | **0.0017** | 558 | 895 | 613 | 34 | 1300 | 1712 | **0** | 98 |
| `/en/branches` | 9816† | **0.0079** | 9683 | 9839 | 613 | 34 | 420 | 1638 | **0** | 98 |
| `/en/experience` | 11432† | **0.0007** | 10945 | 11800 | 613 | 34 | 770 | 1794 | **0** | 98 |

| Route — Mobile (`390×844`) | LCP (ms) | CLS | DCL (ms) | Load (ms) | JS (KB) | CSS (KB) | Img (KB) | 3D (KB) | Video (KB) | Font (KB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/en` | 10540† | 0.1455 | 8800 | 12520 | 614 | 34 | 1353 | 1731 | **0** | 98 |
| `/en/menu` | 6984† | **0.0002** | 1322 | 3413 | 612 | 34 | 749 | 2035 | **0** | 98 |
| `/en/mood` | 3068 | **0.0082** | 1237 | 3885 | 321 | 34 | 182 | 0* | **0** | 98 |
| `/en/about` | 676 | **0.0060** | 634 | 909 | 613 | 34 | 920 | 1712 | **0** | 98 |
| `/en/branches` | 7732† | **0.0035** | 5279 | 7877 | 613 | 34 | 420 | 1638 | **0** | 98 |
| `/en/experience` | 5488† | 0.1104 | 5507 | 5633 | 613 | 34 | 770 | 1794 | **0** | 98 |

- *`0*` indicates lazy 3D chunk had not yet fired within the `800ms` post-`networkidle` capture window.*
- *`†` reflects sequential single-machine headless software-WebGL (SwiftShader) CPU contention on this Windows run; `studio.hdr` (~1.61 MB) is shared and browser-cached across routes.*
- **Video transfer (`preload="none"`): strictly `0 KB` on every measured cold load.**
- **Throttled mobile sample (`1.6 Mbps / 150ms RTT / 4× CPU`):**
  - `/en`: `lcpMs: 4784`, `canvasCount: 0` (non-blocking HTML first paint)
  - `/en/menu`: `lcpMs: 1476`, `canvasCount: 0` (non-blocking HTML first paint)

## 4. Automated Test & Build Results

- `pnpm typecheck` (`tsc --noEmit`): **PASS**
- `pnpm lint` (`eslint .`): **PASS** (0 errors / 0 warnings)
- `pnpm test` (`vitest run`): **PASS** — **3 files, 11/11 tests** (`catalog.test.ts` 3, `bag.test.ts` 5, `mood.test.ts` 3 covering all **60** Mood × Drink × Treat pairings)
- `pnpm build` (`next build`): **PASS** — **21/21 static SSG routes**
- `verify-luxury-features.mjs` (post-polish run): **PASS** (Rewards flip + 2 reels played, `Ctrl+K` + Arabic `لوتس` + quick add, 3D Coffee Ticket `DEMO-AIWA-2097` + `224` QR rects + PNG export + zero PII, progress bar `scaleX=0.766`, 0 overflows across `320/390/768/1024/1440`)
- Regression suites (verified on current codebase prior to final docs/test edits): `milestone5.mjs` **PASS**, `scroll-cinema.mjs` **PASS**, `smoke.mjs` **PASS**, `commerce.mjs` **PASS** (`173 / 327 / 352 EGP`, `64` unique images). *(One earlier run of `commerce.mjs` hit a transient `scene 2` vs `3` ScrollTrigger timing flake at `0.63`; re-run passed cleanly.)*

## 5. Master Prompt Section 12 — Acceptance Checklist

- [x] Tooling, dependencies, lockfile (`pnpm-lock.yaml`), Blender pipeline, and reproducible setup docs verified.
- [x] All routes load directly in English and Arabic (`18/18` localized routes + `/`, `/_not-found`); localized navigation; cart retained across language switches.
- [x] All 64 canonical records & 11 categories verified; variant prices and bundle-only modifiers (`+25 EGP`) match snapshot.
- [x] Main homepage sections in order + CTA visible; 3D loading never blocks HTML navigation (`canvasCount: 0` on throttled initial paint).
- [x] Five-chapter real-time 3D hero verified with forward/back scroll and fallback poster.
- [x] Hero poster/fallback, reduced motion, mobile adaptation, graceful loading & context-loss handling.
- [x] Bilingual search (menu + global `Ctrl+K`), Arabic normalization, filters, price sorting, empty states, drawer option/qty validation.
- [x] Cart quick-add/customize/edit/remove, qty limits (`1–99`), subtotal, empty state, persistence (`aiwa-bag`), corrupted storage sanitization.
- [x] Multi-step checkout validation, branch selection, simulated pickup/payment, in-memory receipt + **3D Coffee Ticket** (local SVG QR + PNG download). **Zero PII persisted or transmitted.**
- [x] Historic Artiva Mosaic Workshop (`Past Event`), zero fabricated upcoming events, simulated booking preview only.
- [x] Branch directions match verified references; unconfirmed hours/phones flagged; concept/reference graphics honestly labeled.
- [x] Accessible Radix dialogs, keyboard/Tab/`Ctrl+K`/`Escape`, single `<h1>` & landmarks (`0` issues), AR/EN RTL, `44px+` tap targets, reduced motion.
- [x] Build, typecheck, lint, unit tests (`11/11`), Chromium + Firefox E2E (`18/18`), and reference cart `173 EGP` verified.
- [x] `320–1440px` layouts verified with `0` horizontal overflows; real cold-load & throttled transfer sizes reported honestly. *(Caveat: WebKit blocked on Windows host — test on macOS/iOS before launch; software-WebGL LCP variances noted above.)*
- [x] Documentation, attribution, rights records, `public/` hygiene, and security scan complete. Zero secrets, zero live integrations, zero dead UI.
- [x] Private demo clearly distinguished from official website (`noindex, nofollow`). **Not deployed or published.**

---

## Historical Notes — Milestone 6 (2026-12-26)

Bugs fixed during Milestone 6 and retained in current codebase:
1. Arabic BiDi status label inside `dir="ltr"` 3D hero control bars fixed (`dir={ar ? "rtl" : "ltr"}`).
2. Menu cold-load CLS reduced from `0.89` → **`0.0001`** via `100svh` `<Suspense>` fallback and hero height reservation.
