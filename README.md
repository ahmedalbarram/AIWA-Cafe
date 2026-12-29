# AIWA Café — Interactive 3D Web Concept (Private Demo)

> **Unofficial Private Interactive Concept** built for review only, following `AIWA-Complete-Master-Prompt.md` v1.1.
> - **No live orders, no real payments, no booking transmission, no database, no auth/login, and no PII persisted to browser storage.**
> - Served with `robots: { index: false, follow: false }` and `X-Robots-Tag: noindex, nofollow`. **Note:** `noindex` does *not* make a publicly reachable `*.pages.dev` URL private — use private staging or Cloudflare Access if strict access control is required.
> - Do **not** treat this as the official AIWA website or reuse brand/third-party reference imagery commercially without explicit management approval and publication-rights clearance.

---

## Key Features (Stages 0 → 8 + Post-M7 Upgrades)

- **Bilingual EN / AR RTL architecture** (`/` → `/en`, `/ar`, **22 localized routes** across 11 pages × EN/AR + `/` + `/_not-found` + `404` = **25 static export paths**). Local Fontsource variable typography (`Bricolage Grotesque`, `Plus Jakarta Sans`, `Alexandria`).
- **5-scene real-time 3D Hero (`/`):** Single R3F `<Canvas>` + GSAP `ScrollTrigger` timeline (`cup.glb`, `latte.glb`, `split.glb`, `bean.glb`) lit by a **0 KB procedural `<StudioEnvironment>`** (replacing the 1.57 MB external `studio.hdr` runtime download). Immediate Scene 1 visibility (`opacity: 1` failsafe), static poster fallback, and `prefers-reduced-motion` safety.
- **64-item Reference Menu — AIWA V2 Immersive 3D Showroom (`/menu`):** Canonical bilingual catalog across 11 categories (17 Oct 2026 Sidi Gaber snapshot, integer piastres) rebuilt into a full-screen, continuous damped-scroll **3D Product Showroom** covering **64/64 unique live 3D product studies** (`27` optimized GLBs, `7` windowed GLBs on cold open, `studio.hdr: 0 KB`), mixed non-grouped discovery order + **Shuffle**, animated dark-glass **Category Picker Popover**, exhibition category rail, 11 distinct category studio environments, bilingual live search, native **Fullscreen** toggle, **Cinematic Product Focus Mode** (centered split modal on desktop / bottom sheet on mobile, 360° orbit, bounded zoom, reset, detail/exploded preview, dual hot→cold swap, single active WebGL canvas), and seamless **Quick Menu** / preserved **Classic Hero (`?view=classic`)** toggles with Flavor Radar & Compare.
- **Find Your Mood — 3D Pairing Studio (`/mood`):** 3-step interactive 3D card flow (`Mood` → `Drink` → `Treat`) + `Surprise Me`, deterministic `matchMoodPairing` engine covering all **60 combinations** (unlocking official **AIWA Bundles** with exact savings on Hot Coffee + Cookie), live demand-rendered R3F `<MoodStage3D>`, and one-click add to bag.
- **Build Your Own Cup — 3D Cup Studio (`/builder`):** Interactive R3F studio switching `cup.glb` (hot, sleeve tints) ↔ `latte.glb` (iced, brew/milk/splash tints) with optional `cookie.glb` companion (`15` bases × `6` cookies = **90 verified combinations**), auto bundle unlocking, `+25 EGP` extras, `<Canvas3DGuard>` error boundary, WebGL2 probe safety, and `Retry 3D preview` recovery.
- **Collector's Metal Gift Card Studio (`/gifts`):** Metallic `180°` flip card with 3 satin editions, demo values (`150 / 250 / 500 / 750 EGP`), transient fields (zero PII persisted), deterministic local `21×21` SVG QR preview, and `960×560` Canvas **Download Gift Card PNG**.
- **Smart Nearest Branch & Comparison (`/branches`):** Click-only local browser Geolocation (zero network transmission) + 4 Alexandria quick-test landmarks, Haversine distance/ETA ranking, and a 6-row **Stanley vs Sidi Gaber** comparison table alongside map-cup visuals and `pin.glb` 3D hero.
- **Experience, Rewards & Archive (`/experience`):** `mosaic.glb` 3D hero, Focus Zone, **AIWA Rewards & Night Spot** metallic 3D flip card (`180°`, concept preview disclaimer) + reel, **Workshop Archive** with hover-playable video previews (`cafe-hangout.mp4`, `artiva-workshop.mp4`, `mosaic-guests.mp4`), and simulated booking preview (React memory only).
- **Global Quick Search (`Ctrl+K` / `⌘K`), Ambient Sound Studio & 3D Mood Wheel:**
  - Dark-glass Radix Dialog quick search in header with Arabic normalization (`أ/إ/آ→ا`, `ة→ه`, `ى→ي`) and direct `+ Add`.
  - **Ambient Sound Studio** (100% local Web Audio API procedural *Corniche Rain*, *Café Ambience*, *Espresso Bar* — muted by default).
  - **Spin the Mood Wheel** 3D Easter egg FAB (route-aware: hidden on `/cart`, `/checkout`, `/order-confirmation`; auto-hides over footer; lifts above mobile bag bar).
- **Simulated Cart, Zero-Flash Checkout & 3D Coffee Ticket (`/cart`, `/checkout`, `/order-confirmation`):** Versioned `aiwa-bag` localStorage cart (IDs/options/qty only — zero PII), 4-step simulated checkout preserving submitted summary until confirmation mounts (no `EGP 0` flash), in-memory receipt (`DEMO-AIWA-XXXX`), interactive **3D Tilt Pickup Ticket** with local `21×21` SVG QR, and `960×520` PNG download.
- **Site-Wide Motion & Polish:** Non-blocking `ScrollCinema` 3D reveals (hero visible at `scrollY = 0` with `850ms` failsafe, `once: true` section reveals + `IntersectionObserver` watchdog), `2px` golden RTL-aware reading bar, desktop spotlight cursor, and subtle route fades.

---

## Requirements & Local Setup

- **OS / Shell:** Windows PowerShell 5.1+
- **Node:** `v24+` LTS (verified on `v26.13.1`)
- **pnpm:** `11.25.0`
- **Optional 3D pipeline:** Blender `5.3.1` (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`)

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

For a **local production static preview** matching Cloudflare Pages (clean URLs, `/` → `302 /en`, Next.js 16 RSC dot-aliases, video Range requests, and `public/_headers` security headers):

```powershell
pnpm build
pnpm preview
```

Preview binds strictly to loopback (`http://127.0.0.1:3000`, redirects `/` → `/en`).

---

## Route Map (25 Static Export Paths)

| Route | EN / AR | Purpose |
|---|---|---|
| `/` | Static | Redirects `302` → `/en` |
| `/[locale]` | `/en`, `/ar` | 5-scene 3D hero, marquee, featured shelf, sticky 3D Bundles, Story, More Than Coffee, **Inside AIWA** 3D Reels, **Best Shots** 3D Lookbook, upgraded **Find Your AIWA.**, CTA & footer |
| `/[locale]/menu` | `/en/menu`, `/ar/menu` | Immersive 3D Showroom (64/64 live studies, Fullscreen, Focus Mode, Category Picker) + Quick Menu (`?view=quick`) & Classic Hero (`?view=classic`) |
| `/[locale]/mood` | `/en/mood`, `/ar/mood` | Interactive 3D Pairing Studio (60 combinations, live `<MoodStage3D>`, one-click bag add) |
| `/[locale]/builder` | `/en/builder`, `/ar/builder` | Interactive 3D Cup Studio (90 combinations, sleeve/brew customization, auto bundle match) |
| `/[locale]/gifts` | `/en/gifts`, `/ar/gifts` | Collector's Metal 3D Gift Card Studio (3 finishes, local SVG QR, PNG export) |
| `/[locale]/about` | `/en/about`, `/ar/about` | Brand story (`Since 2020`), `portafilter.glb` hero, 9-card clean brand gallery |
| `/[locale]/branches` | `/en/branches`, `/ar/branches` | Stanley & Sidi Gaber locations, `pin.glb` hero, Nearest Branch calculator, comparison table |
| `/[locale]/experience` | `/en/experience`, `/ar/experience` | `mosaic.glb` hero, Focus Zone, **AIWA Rewards 3D Flip Card**, Workshop Archive video previews, simulated booking |
| `/[locale]/cart` | `/en/cart`, `/ar/cart` | Persistent local bag (`aiwa-bag`), edit options, qty & subtotal |
| `/[locale]/checkout` | `/en/checkout`, `/ar/checkout` | 4-step simulated pickup checkout (fictitious data only, never persisted, zero-flash handoff) |
| `/[locale]/order-confirmation` | `/en/order-confirmation`, `/ar/order-confirmation` | In-memory receipt + **3D Coffee Ticket** (local SVG QR + PNG download) |
| `/_not-found` / `404` | Static | Fallback 404 |

---

## Tests, QA & Asset Rebuild Commands

```powershell
pnpm install --frozen-lockfile  # Verify lockfile integrity
pnpm typecheck                  # TypeScript strict check (0 errors)
pnpm lint                       # ESLint 9 (0 errors, 0 warnings)
pnpm test                       # Vitest (10 files, 36/36 tests)
pnpm build                      # Next.js 16.5.3 static export (25 paths -> out/)
pnpm audit --prod --audit-level=moderate  # Production dependency audit (0 vulns)

# Playwright browser suites (start `node scripts/serve-out.mjs --port 3001` first)
node scripts/stage8-qa.mjs      # Stage 8 QA: visibility, builder stress, FAB, checkout, 10 widths, 5 browsers, axe-core, perf
node scripts/commerce.mjs       # Menu 3D + 173/327/352 EGP + checkout + zero PII
node scripts/milestone5.mjs     # About/Branches/Experience + branch handoff + booking
node scripts/scroll-cinema.mjs  # Immediate hero visibility + zero stuck items + reduced motion
node scripts/smoke.mjs          # Fast route + Arabic search + 5-width overflow check
```

Latest verified Stage 8 QA (2026-12-28): **0 console/page errors**, **0/100 horizontal overflows** (`320–1920px` × 10 routes), **0 WCAG 2.2 AA axe-core violations** across 10 EN/AR routes, **Chromium / Chrome / Edge / Firefox PASS** (WebKit blocked on Windows), **`studio.hdr`: `0 KB` runtime transfer**, **`video`: `0 KB` on cold paint**. See:

- [Stage 8 Final QA Report](docs/FINAL-QA-REPORT.md)
- [Client Demo Checklist](docs/CLIENT-DEMO-CHECKLIST.md)
- [Machine-Readable Stage 8 Results](docs/FINAL-QA-RESULTS.json)
- [Verified Screenshots (`19` PNGs)](docs/final-qa-screenshots/)
- [Historical QA Ledger](docs/QA.md)

### Asset Pipeline & Provenance

- Canonical catalog regeneration: `node scripts/catalog.mjs`
- Blender 5.3.1 source scripts: `scripts/product.py`, `scripts/chapters.py`, `scripts/showcase.py`, `scripts/menu-3d.py`, `scripts/menu-64-unique.py`, `scripts/menu-glbs.py`, `scripts/pages-3d.py`
- Optimize GLBs: `node_modules\.bin\gltf-transform.cmd meshopt <in.glb> <out.glb>`
- Full file manifest & sizes: [docs/ASSET-MANIFEST.md](docs/ASSET-MANIFEST.md)
- Full attribution, licenses & rights caveats: [docs/ASSET-CREDITS.md](docs/ASSET-CREDITS.md)
- Architecture & Stage 0→8 history: [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) and [docs/PROGRESS.md](docs/PROGRESS.md)

Original `.blend`, `.exr`, research archives (`inputs/`), downloaded raw models (`downloaded-3d/`), and raw user reels (`videos, images/`) are kept **strictly outside `public/`**.

---

## Cloudflare Pages Static Export Workflow

The repository builds directly to `out/` (`output: "export"`, `313` files / `312` unique hashes / `39.63 MB`, max file `7.19 MB`) with [public/_redirects](public/_redirects) and [public/_headers](public/_headers).

- **Existing deployed build:** `https://aiwa-cafe.pages.dev` (**AIWA V2** commit `f1d6f8d`, deployment `3573e272-f956-4a8d-a9d9-9e78ab7f153b` / `https://3573e272.aiwa-cafe.pages.dev`, `status: success`).
- **Live verification (`LIVE_V2_VERIFY_OK`):** `/` → `302 /en`, `/en`, `/ar`, `/en/menu`, `/ar/menu`, `/en/builder`, `/ar/builder` → `200`, all 5 security headers active, `/product/short.glb` (`model/gltf-binary`), `64` items, Fullscreen & Focus Mode verified, `studioHdrRequests: 0`, `failedUrls: []`, `errors: []`, `overflow: false`.
- **Next.js 16 static RSC note:** Optional catch-all prefetch files are written at `/__next.$d$locale/$oc$page/__PAGE__.txt` (slashes) while clients request dots. `scripts/serve-out.mjs` handles this locally; Cloudflare Pages direct uploads include the 22 manifest dot-aliases (`335` total entries) so live prefetch requests return `200` with zero 404s.

---

## Known Limitations & Pending Confirmations

- **WebKit Playwright on Windows:** `webkit` crashes on launch (`exitCode=3236495362` / `0xC0E90002`) on this Windows host; **Chromium, Chrome, Edge, and Firefox all PASS**. Test Safari/iOS on actual Apple hardware before public launch.
- **Physical mobile devices:** Viewport emulation (`320–1920px`) passed cleanly, but real iOS Safari and Android Chrome devices were not tested inside this environment.
- **Public URL vs privacy:** `noindex, nofollow` prevents indexing, **not** direct access. Add Cloudflare Access or move to private staging if strict confidentiality is required.
- **Asset rights & brand inputs:** Raster logo (`200px`), `public/reference/`, `public/gallery/`, `public/reels/`, and `sidi-gaber-map-cup.webp` require publication permission or official replacements before public launch.
- **Menu & branch confirmations:** Prices reflect the 17 Oct 2026 Sidi Gaber snapshot; Stanley availability, opening hours, and phone assignments require management confirmation.
- **No backend:** Orders, bookings, gift cards, and loyalty stamps are purely client-side simulations.
