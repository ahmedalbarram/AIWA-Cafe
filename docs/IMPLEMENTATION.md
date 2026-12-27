# Implementation Ledger — Milestone 0 → Milestone 7

Private, unofficial interactive frontend demo following `AIWA-Complete-Master-Prompt.md` v1.1. Zero backend, zero auth/login, zero real payments, zero PII persistence, zero public deployment.

## Completed Milestones

| Milestone | Scope | Status | Key Commits / Artifacts |
|---|---|---|---|
| **0 — Preflight & Audit** | Tooling check (Node `v26.13.1`, pnpm `11.25.0`, Git `2.54.0`, Blender `5.3.1`), research pack review, 3D model audit | **Done** | `docs/geometry-audit.json`, `docs/reference-contact-sheet.jpg` |
| **1 — Foundation** | Next.js 16.5.3 App Router, React 19, TypeScript strict, EN/AR RTL routing, design tokens, Fontsource local fonts, canonical 64-item catalog (`11` categories, integer piastres) | **Done** | `src/data/catalog.json`, `src/data/catalog.ts`, `scripts/catalog.mjs` |
| **2 — 3D Asset Pipeline** | Blender 5.3.1 concept cup, corrugated sleeve, iced latte splashes, fractured cookie, bean normalization, CC0 HDRI compression, Meshopt GLBs | **Done** | `public/product/*.glb`, `scripts/product.py`, `scripts/chapters.py` |
| **3 — 5-Scene Hero & Homepage** | Single-canvas R3F + GSAP `ScrollTrigger` 5-chapter hero, marquee, featured shelf, sticky 3D AIWA Bundles, Story, More Than Coffee, Find Your AIWA, Final CTA, Footer | **Done** | `c1e31b3`, `cf07b88`, `ba37371` |
| **4 — Menu, Cart & Simulated Checkout** | 64 unique Blender Cycles renders (`public/menu-3d/`), 4-chapter 3D Menu Hero, interactive Product Drawer 3D viewer, `aiwa-bag` v2 store, bundle modifiers (`+25 EGP`), 4-step checkout, in-memory confirmation | **Done** | `128854e`, `ed5a59f`, `1251d93` |
| **5 — About, Branches & Experience** | Bespoke Blender 3D heroes (`portafilter.glb`, `pin.glb`, `mosaic.glb`), authentic reference photography, past Artiva Mosaic Workshop archive, simulated booking preview (React memory only) | **Done** | `f20356f`, `3b3c4dc`, `249c5f3` |
| **6 — Cross-Engine QA & Visual Polish** | Café-beige Menu Command Deck, `Inside AIWA` 3D Reels, `Best Shots` 3D Lookbook, upgraded Story/More sections, Firefox BiDi fix, Menu CLS fix (`0.89 → 0.0001`), Chromium + Firefox verification | **Done** | `48ae9ff`, `docs/QA.md` |
| **Pre-M7 Luxury Upgrades** | Dedicated `/mood` 3D Pairing Studio (60 combos), Stanley storefront video & Sidi Gaber map-cup, **AIWA Rewards 3D Holographic Flip Card** + last 2 user reels (100% of 30 media assets live), **`Ctrl+K` Quick Search Modal**, **3D Coffee Ticket** (local SVG QR + PNG export), `SitePolish` (2px golden bar, desktop cursor, fade) | **Done** | `aef32a0` |
| **7 — Private Review Delivery & Final Audit** | `tests/mood.test.ts` (60/60 pairings), 18-route EN/AR QA audit (`qa-milestone6.mjs` → `docs/qa-report.json`), `public/` hygiene & security scan, full `README.md` + `docs/QA.md` + `docs/IMPLEMENTATION.md` + `docs/PROGRESS.md` handoff | **Done** | Uncommitted docs/tests update on top of `aef32a0` |

## Key Technical & Architecture Decisions

- **Static SSG shell:** `generateStaticParams` emits **21 static paths** (`/`, `/_not-found`, `9` routes × `2` locales). Heavy R3F `<Canvas>` stages are dynamically imported strictly on client boundaries with static WebP posters and reduced-motion fallbacks.
- **On-demand rendering & zero initial video bytes:** R3F scenes cap DPR and render cleanly without blocking initial HTML paint (`canvasCount: 0` on initial throttled mobile load). All 11 `.mp4` reels use `preload="none"`, confirmed at **`0 KB` video transfer** on initial cold load across every measured route.
- **Single source of truth pricing:** `src/data/catalog.json` stores integer piastres; `lookup()` in `src/components/home-bag.ts` strictly validates product IDs, required variants, bundle-only modifiers (`extra-shot`, single `extra-flavor:*`), and quantities (`1–99`). Corrupted storage lines are sanitized cleanly.
- **Zero-PII & Security Posture:**
  - `localStorage` stores only `aiwa-bag` (catalog IDs, option IDs, addon IDs, integer quantities).
  - Simulated checkout (`useDemoOrder`) and booking preview (React state) live strictly in transient memory and vanish on reload.
  - Static source scan confirmed **zero** `dangerouslySetInnerHTML`, `eval()`, `innerHTML`, card number fields, or CVV inputs (only explicit disclaimer copy stating no card/CVV fields exist).
  - `public/` contains zero `.blend`, `.exr`, `.zip`, `.rar`, `.fbx`, or `.psd` source files.
- **All 30 user-supplied media files active:** 18 unique WebP photos (`public/gallery/`, `1.49 MB`) + 11 MP4 reels with WebP posters (`public/reels/`, `preload="none"`) — originals in `videos, images/` remain untouched and git-ignored.

## Asset Folder Footprint (`public/`)

| Folder | Files | Total Size |
|---|---:|---:|
| `public/branding/` | 1 | 47.8 KB |
| `public/gallery/` | 18 | 1,492.2 KB |
| `public/menu-3d/` | 64 | 558.2 KB |
| `public/product/` | 19 | 2,881.8 KB |
| `public/reels/` | 22 | 29,186.6 KB *(11 MP4 + 11 WebP posters; `0 KB` loaded until hover/tap)* |
| `public/reference/` | 10 | 747.4 KB |
| `public/showcase/` | 21 | 503.0 KB |

## Next Steps (Post-Approval Only)

1. Obtain management sign-off on brand identity (vector logo), publication rights for photos/reels/references, opening hours, phone assignments, and live menu pricing.
2. Test Safari/WebKit directly on macOS/iOS devices.
3. Optional private Vercel preview behind Deployment Protection (only when explicitly authorized).
4. Optional backend roadmap (DB, Auth, live ordering, payments, loyalty points) only after client commercial approval.
