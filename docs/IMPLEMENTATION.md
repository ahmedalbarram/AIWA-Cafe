# Implementation Ledger — Stage 0 → Stage 8

Private, unofficial interactive frontend demo following `AIWA-Complete-Master-Prompt.md` v1.1. Zero backend, zero auth/login, zero real payments, zero PII persistence, zero Stage 8 deployment without approval.

## Completed Stages / Milestones

| Stage / Milestone | Scope | Status | Key Commits / Artifacts |
|---|---|---|---|
| **0 — Preflight & Audit** | Tooling check (Node `v26.13.1`, pnpm `11.25.0`, Git `2.54.0`, Blender `5.3.1`), research pack review, 3D model audit | **Done** | `docs/geometry-audit.json`, `docs/reference-contact-sheet.jpg` |
| **1 — Foundation** | Next.js 16.5.3 App Router, React 19, TypeScript strict, EN/AR RTL routing, design tokens, Fontsource local fonts, canonical 64-item catalog (`11` categories, integer piastres) | **Done** | `src/data/catalog.json`, `src/data/catalog.ts`, `scripts/catalog.mjs` |
| **2 — 3D Asset Pipeline** | Blender 5.3.1 concept cup, corrugated sleeve, iced latte splashes, fractured cookie, bean normalization, CC0 HDRI reference, Meshopt GLBs | **Done** | `public/product/*.glb`, `scripts/product.py`, `scripts/chapters.py` |
| **3 — 5-Scene Hero & Homepage** | Single-canvas R3F + GSAP `ScrollTrigger` 5-chapter hero, marquee, featured shelf, sticky 3D AIWA Bundles, Story, More Than Coffee, Find Your AIWA, Final CTA, Footer | **Done** | `c1e31b3`, `cf07b88`, `ba37371` |
| **4 — Menu, Cart & Simulated Checkout** | 64 unique Blender Cycles renders (`public/menu-3d/`), 4-chapter 3D Menu Hero, interactive Product Drawer 3D viewer, `aiwa-bag` v2 store, bundle modifiers (`+25 EGP`), 4-step checkout, in-memory confirmation | **Done** | `128854e`, `ed5a59f`, `1251d93` |
| **5 — About, Branches & Experience** | Bespoke Blender 3D heroes (`portafilter.glb`, `pin.glb`, `mosaic.glb`), authentic reference photography, past Artiva Mosaic Workshop archive, simulated booking preview (React memory only) | **Done** | `f20356f`, `3b3c4dc`, `249c5f3` |
| **6 — Cross-Engine QA & Visual Polish** | Café-beige Menu Command Deck, `Inside AIWA` 3D Reels, `Best Shots` 3D Lookbook, upgraded Story/More sections, Firefox BiDi fix, Menu CLS fix, Chromium + Firefox verification | **Done** | `48ae9ff`, `docs/QA.md` |
| **Pre-M7 Luxury Upgrades** | Dedicated `/mood` 3D Pairing Studio (60 combos), Stanley storefront video & Sidi Gaber map-cup, **AIWA Rewards 3D Holographic Flip Card** + last 2 user reels (100% of 30 media assets live), **`Ctrl+K` Quick Search**, **3D Coffee Ticket** (local SVG QR + PNG export), `SitePolish` | **Done** | `aef32a0` |
| **7 — Private Review Delivery** | `tests/mood.test.ts`, 18-route QA audit, initial handoff docs | **Done** | `d42cffc` |
| **Post-M7 Interactive Upgrades** | **3D Cup Builder (`/builder`)**, **Collector Gift Card Studio (`/gifts`)**, **Nearest Branch Finder & Comparison (`/branches`)**, café-beige **Flavor Radar & Compare**, **Web Audio Ambient Sound Studio**, **3D Mood Wheel FAB**, Workshop Archive video previews | **Done** | `1aabd37`, `cd16689`, `da03ce9`, `2ebf30b`, `862b9c7` |
| **8 — Final QA, Optimization & Demo Readiness** | Fixed blank hero opacity trap (`ScrollCinema` + 3 choreography files), hardened `/builder` + all 7 3D stages (`Canvas3DGuard` + `hasWebGL2()` probe disposal), replaced `1.57 MB` `studio.hdr` runtime load with **0 KB procedural `<StudioEnvironment>`**, header hierarchy polish, route- & footer-aware Mood Wheel FAB, zero-flash checkout transition, `public/_headers` security + caching, `/ar/mood@320` wrap fix, axe-core WCAG 2.2 AA contrast fix, `scripts/serve-out.mjs`, 10-width × 10-route & 5-browser QA | **Done (Local — Pending Deploy Approval)** | `stage-8-checkpoint` (`862b9c7`) + Stage 8 commit; `docs/FINAL-QA-REPORT.md` |

## Key Technical & Architecture Decisions

- **Static export (`output: "export"`):** `generateStaticParams` emits **22 localized routes** (`11` pages × EN/AR). Combined with `/`, `/_not-found`, and `404`, Next.js `16.5.3` exports **25 static paths** (`294` files, `39.11 MB`, max file `7.19 MB`) to `out/`.
- **Local Cloudflare-mirror preview (`scripts/serve-out.mjs`):** Serves `out/` on `127.0.0.1` (`pnpm preview`) with `/` → `302 /en`, clean URLs, Next.js 16 RSC dot-to-slash manifest aliasing, Range requests for `.mp4`, accurate MIME types (`.glb`, `.hdr`, `.mp4`), and `public/_headers` rules.
- **Resilient 3D lighting & lifecycle (Stage 8):**
  - `src/components/studio-env.tsx`: `<StudioEnvironment>` uses Drei `<Environment resolution={128} frames={1}>` + warm `<Lightformer>` softboxes — **0 KB** network transfer across all 7 3D stages (eliminates `1.57 MB` `/product/studio.hdr` runtime download).
  - `src/lib/webgl.ts`: `hasWebGL2()` probes once per session and immediately calls `WEBGL_lose_context.loseContext()`, preventing WebGL context leaks during route transitions.
  - `src/components/canvas-3d-guard.tsx`: `<Canvas3DGuard resetKey={...}>` React ErrorBoundary isolates Three.js/R3F/GLTF failures so ordering controls and page content never crash.
- **Non-blocking `ScrollCinema` (Stage 8):** Hero selectors animate gently from `opacity: 0.92 → 1` on mount with an `850ms` failsafe; below-the-fold sections use `once: true` triggers + an `IntersectionObserver` watchdog so no element can remain trapped at `opacity: 0`.
- **Zero-flash checkout (Stage 8):** `CheckoutPage` snapshots `submittedOrder` in local React state during navigation; `ConfirmationPage` clears `useBag` once on mount using `clearedRef` in `src/stores/demo-order.ts`.
- **Route- & footer-aware floating FAB (Stage 8):** `shouldShowMoodWheelFab(pathname)` hides the Mood Wheel FAB on `/cart`, `/checkout`, and `/order-confirmation`; `IntersectionObserver` hides it when `footer.site-footer` enters view; `.mw-fab--lifted` elevates it above `.cm-bag-bar` on `/menu`.
- **Zero-PII & Security Posture:**
  - `localStorage` stores only `aiwa-bag` (catalog IDs, option IDs, addon IDs, integer quantities).
  - Simulated checkout (`useDemoOrder`), gift card text, and booking preview live strictly in transient memory.
  - `public/_headers` adds `X-Robots-Tag: noindex, nofollow`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), payment=(), usb=()`, and `Cache-Control` rules for static assets.
  - `pnpm audit --prod --audit-level=moderate`: **`0` vulnerabilities**.
  - **Caveat:** `noindex` does *not* make a public `*.pages.dev` URL private; use Cloudflare Access for true access restriction.

## Asset Folder Footprint (`public/`)

| Folder | Files | Total Size |
|---|---:|---:|
| `public/` (root config) | 2 | 0.5 KB *(`_headers`, `_redirects`)* |
| `public/branding/` | 1 | 47.8 KB |
| `public/gallery/` | 18 | 1,492.2 KB |
| `public/menu-3d/` | 64 | 558.2 KB |
| `public/product/` | 19 | 2,881.8 KB *(`studio.hdr` retained as offline/reference asset; `0 KB` runtime transfer)* |
| `public/reels/` | 22 | 29,186.6 KB *(11 MP4 + 11 WebP posters; `0 KB` loaded until hover/tap)* |
| `public/reference/` | 10 | 747.4 KB |
| `public/showcase/` | 21 | 503.0 KB |

## Next Steps (Post-Approval Only)

1. Approve deployment of the verified Stage 8 build (`out/`) to `https://aiwa-cafe.pages.dev` (plus optional Cloudflare Access gating if private URL access is needed).
2. Verify Safari / iOS WebKit on Apple hardware (blocked on Windows Playwright).
3. Obtain management sign-off on brand identity (vector logo), publication rights for photos/reels/references, opening hours, phone assignments, and live menu pricing.
4. Optional backend roadmap (DB, Auth, live ordering, payments, loyalty points) only after client commercial approval.
