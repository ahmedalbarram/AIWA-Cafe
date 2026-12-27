# AIWA Café — Interactive 3D Web Concept (Private Demo)

> **Unofficial Private Interactive Concept** built for review only, following `AIWA-Complete-Master-Prompt.md` v1.1.
> - **No live orders, no real payments, no booking transmission, no database, no auth/login, and no PII persisted to browser storage.**
> - Served with `robots: { index: false, follow: false }` (`noindex, nofollow`).
> - Do **not** deploy publicly, claim official AIWA ownership, or use commercial/third-party reference imagery without explicit brand approval and rights clearance.

---

## Key Features (Milestones 0 → 7)

- **Bilingual EN / AR RTL architecture** (`/` → `/en`, `/ar`, all 18 localized routes + root + 404 = **21 static SSG paths**). Local Fontsource variable typography (`Bricolage Grotesque`, `Plus Jakarta Sans`, `Alexandria`).
- **5-scene real-time 3D Hero (`/`):** Single R3F Canvas + GSAP `ScrollTrigger` timeline (`cup.glb`, `latte.glb`, `split.glb`, `bean.glb`, `studio.hdr`) transitioning cleanly across espresso cup, yellow takeover, iced latte splash explosion, fractured cookie halves, and final pairing CTA. Static poster fallback + reduced-motion support.
- **64-item Reference Menu (`/menu`):** Canonical bilingual catalog across 11 categories (17 Oct 2026 Sidi Gaber snapshot, integer piastres), 4-chapter scroll-driven 3D Menu Hero, **café-beige Editorial Command Deck**, 64 unique Blender 5.3.1 Cycles renders (`public/menu-3d/`), `MenuCard3D` tilt/pedestal cards, bilingual search (EN/AR), price sorting, and interactive Product Drawer with live 3D viewer (`croissant.glb`, `cake.glb`, etc.).
- **Find Your Mood — 3D Pairing Studio (`/mood`):** 3-step interactive 3D card flow (`Mood` → `Drink` → `Treat`) + `Surprise Me`, deterministic `matchMoodPairing` engine covering all **60 combinations** (unlocking official **AIWA Bundles** with exact savings on Hot Coffee + Cookie), live demand-rendered R3F `<MoodStage3D>`, and one-click add to bag.
- **Global Quick Search (`Ctrl+K` / `⌘K`):** Accessible dark-glass Radix Dialog modal in the header across every page with Arabic normalization (`أ/إ/آ→ا`, `ة→ه`, `ى→ي`), 3D thumbnails, quick `+ Add` for simple items, and `Options` links.
- **Simulated Cart, Checkout & 3D Coffee Ticket (`/cart`, `/checkout`, `/order-confirmation`):** Versioned `aiwa-bag` localStorage cart (IDs/options/qty only — zero PII), variant & bundle modifier validation (`+25 EGP` shot/flavor on bundles only), 4-step simulated checkout with in-memory receipt (`DEMO-AIWA-XXXX`), interactive **3D Tilt Pickup Ticket** with deterministic local `21×21` SVG QR (zero network calls), and **Download Ticket PNG** (`960×520` Canvas export).
- **About, Branches & Experience (`/about`, `/branches`, `/experience`):** 3-chapter bespoke Blender 3D heroes (`portafilter.glb`, `pin.glb`, `mosaic.glb`), Focus Zone, Coffee on the Go, archived Artiva Mosaic Workshop (`Past Event`), simulated booking preview (React memory only), **AIWA Rewards & Night Spot** metallic 3D holographic flip card (`180°` flip, concept preview disclaimer), and **100% of all 30 user-supplied café photos & reels** (`public/gallery/` 18 WebPs + `public/reels/` 11 MP4s w/ `preload="none"`).
- **Site-Wide Motion & Polish:** Sequential 3D scroll reveals (`ScrollCinema`), 2px golden scroll progress bar (`SitePolish`, RTL-aware), desktop-only golden spotlight cursor, and subtle route-transition fade. Full `prefers-reduced-motion: reduce` safety.

---

## Requirements & Local Setup

- **OS / Shell:** Windows PowerShell 5.1+
- **Node:** `v24+` LTS (verified on `v26.13.1`)
- **pnpm:** `11.25.0`
- **Optional 3D pipeline:** Blender `5.3.1` (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`)

```powershell
$env:TEMP='C:\AIWA-Project\.tools\tmp'
$env:TMP=$env:TEMP
pnpm install --frozen-lockfile
pnpm dev
```

For a local production build (matches QA measurements):

```powershell
$env:TEMP='C:\AIWA-Project\.tools\tmp'
$env:TMP=$env:TEMP
pnpm build
pnpm start
```

Server binds strictly to loopback (`http://127.0.0.1:3000`).

---

## Route Map (21 Static SSG Paths)

| Route | EN / AR | Purpose |
|---|---|---|
| `/` | Static | Root redirect/entry |
| `/[locale]` | `/en`, `/ar` | 5-scene 3D hero, marquee, featured shelf, sticky 3D Bundles, Story, More Than Coffee, **Inside AIWA** 3D Reels, **Best Shots** 3D Lookbook, upgraded **Find Your AIWA.** (map-cup + 3D pin + Stanley clip), CTA & footer |
| `/[locale]/menu` | `/en/menu`, `/ar/menu` | 4-chapter 3D Menu Hero, Command Deck, 64 unique 3D product cards, Product Drawer |
| `/[locale]/mood` | `/en/mood`, `/ar/mood` | Interactive 3D Pairing Studio (60 combinations, live `<MoodStage3D>`, one-click bag add) |
| `/[locale]/about` | `/en/about`, `/ar/about` | Brand story (`Since 2020`), `portafilter.glb` hero, 9-card clean brand gallery |
| `/[locale]/branches` | `/en/branches`, `/ar/branches` | Stanley & Sidi Gaber locations, `pin.glb` hero, map-cup visuals, pickup selector |
| `/[locale]/experience` | `/en/experience`, `/ar/experience` | `mosaic.glb` hero, Focus Zone, **AIWA Rewards 3D Flip Card** + reel, Workshop Archive + guests clip, simulated booking |
| `/[locale]/cart` | `/en/cart`, `/ar/cart` | Persistent local bag (`aiwa-bag`), edit options, qty & subtotal |
| `/[locale]/checkout` | `/en/checkout`, `/ar/checkout` | 4-step simulated pickup checkout (fictitious data only, never persisted) |
| `/[locale]/order-confirmation` | `/en/order-confirmation`, `/ar/order-confirmation` | In-memory receipt + **3D Coffee Ticket** (local SVG QR + PNG download) |
| `/_not-found` | Static | Fallback 404 |

---

## Tests, QA & Asset Rebuild Commands

```powershell
pnpm typecheck                  # TypeScript strict check
pnpm lint                       # ESLint 9 (0 warnings)
pnpm test                       # Vitest (3 files, 11 tests: catalog, bag, 60 mood combos)
pnpm build                      # Next.js 16.5.3 production build (21/21 static)

# Playwright browser suites (start production server on :3001 first)
node scripts/qa-milestone6.mjs  # 18-route EN/AR Chromium + Firefox + A11y + Perf + Ctrl+K
node scripts/commerce.mjs       # Menu 3D + 173/327/352 EGP + checkout + zero PII
node scripts/milestone5.mjs     # About/Branches/Experience + branch handoff + booking
node scripts/scroll-cinema.mjs  # Sequential 3D scroll reveals + reduced motion
node scripts/smoke.mjs          # Fast route + Arabic search + 5-width overflow check
```

Latest verified QA results (2026-12-27): **18/18 EN/AR routes PASS** on Chromium & Firefox (`0` console/page errors, `0` overflows across `320–1440px`, `0` landmark/alt/broken-image issues, `0 KB` video loaded on initial paint). See [docs/QA.md](docs/QA.md) and raw [docs/qa-report.json](docs/qa-report.json).

### Asset Pipeline & Provenance

- Canonical catalog regeneration: `node scripts/catalog.mjs`
- Blender 5.3.1 source scripts: `scripts/product.py`, `scripts/chapters.py`, `scripts/showcase.py`, `scripts/menu-3d.py`, `scripts/menu-64-unique.py`, `scripts/menu-glbs.py`, `scripts/pages-3d.py`
- Optimize GLBs: `node_modules\.bin\gltf-transform.cmd meshopt <in.glb> <out.glb>`
- Full file manifest & sizes: [docs/ASSET-MANIFEST.md](docs/ASSET-MANIFEST.md)
- Full attribution, licenses & rights caveats: [docs/ASSET-CREDITS.md](docs/ASSET-CREDITS.md)
- Architecture & Milestone 0→7 history: [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) and [docs/PROGRESS.md](docs/PROGRESS.md)

Original `.blend`, `.exr`, research archives (`inputs/`), downloaded raw models (`downloaded-3d/`), and raw user reels (`videos, images/`) are kept **strictly outside `public/`**.

---

## 4-Minute Private Demo Presentation Walkthrough

1. **Homepage (`/en`):** Scroll smoothly through the 5-scene 3D hero → featured shelf → sticky 3D AIWA Bundles → **Story** & **More Than Coffee** → hover **Inside AIWA** reels (one plays at a time) → open a photo in the **Best Shots** 3D Lookbook → click **Watch storefront** on the Stanley branch card.
2. **Switch to Arabic (`/ar`):** Highlight full RTL mirroring, Alexandria Arabic typography, and right-to-left golden reading progress bar.
3. **Quick Search (`Ctrl+K`):** Type `لوتس` (Lotus) to show instant Arabic normalization, 3D thumbnails, and direct `+ Add` to bag.
4. **Menu & 3D Stage (`/en/menu`):** Scroll the 4-chapter 3D hero → filter via the café-beige Command Deck → open **Spanish Latte** to demonstrate interactive 3D drawer & live option pricing.
5. **Find Your Mood (`/en/mood`):** Run a 3-tap pairing (e.g., *Focus & Work → Hot Coffee → Lotus*) to unlock an official AIWA Bundle with savings and add to bag.
6. **Simulated Checkout & 3D Ticket (`/cart` → `/checkout` → `/order-confirmation`):** Click *Fill sample test data* → submit → tilt the **3D Coffee Ticket**, show the local SVG QR, and click **Download ticket PNG**.
7. **Experience & Rewards (`/en/experience`):** Flip the metallic **AIWA Rewards 3D card** `180°` beside the Night Spot reel, view the archived Artiva Mosaic Workshop clip, and note the honest *Past Event* & *Concept Preview* labels.

---

## Suggested Private Preview Workflow (NOT Deployed Now)

1. Push to a **private** GitHub repository (keep `videos, images/` and raw inputs ignored).
2. Connect the private repo to **Vercel** with **Deployment Protection / Password Protection** enabled so only authorized reviewers can access it.
3. Keep `robots: { index: false, follow: false }` enabled during review.
4. Obtain signed rights clearance, official vector logo, confirmed branch hours/phone assignments, and current menu prices from AIWA management before any public release or live commerce backend integration.

---

## Known Limitations & Pending Confirmations

- **WebKit Playwright on Windows:** `browserType.launch` throws `spawn UNKNOWN` on this Windows host; Chromium and Firefox passed 18/18 routes cleanly. Test on macOS/iOS Safari before public launch.
- **Asset rights & brand inputs:** Raster logo (`200px`) is a reference PNG (replace with vector SVG/master). All `public/reference/`, `public/gallery/`, `public/reels/`, and `sidi-gaber-map-cup.webp` assets require publication permission / official photography replacement before public launch.
- **Menu & branch confirmations:** Prices reflect the 17 Oct 2026 Sidi Gaber snapshot; Stanley menu availability, opening hours, and phone assignments require management confirmation.
- **Headless 3D cold-load variance:** On CPU-bound software WebGL, initial 3D chunk loading (`studio.hdr` ~1.61 MB shared across routes) can raise cold-load LCP on 3D hero routes. Videos strictly load `0 KB` until interaction.
- **No backend:** Cart persists locally (`aiwa-bag`); orders, bookings, and rewards card are purely client-side simulations. Future production integrations (e.g., Supabase/PostgreSQL, Paymob, WhatsApp Business, auth) are intentionally deferred until after approval.
