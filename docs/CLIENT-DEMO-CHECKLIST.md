# AIWA Café — Client Demo Checklist

**Status:** **CONDITIONALLY READY** for private client demo *(Stage 8 verified locally on `http://127.0.0.1:3000`; re-deploy to `https://aiwa-cafe.pages.dev` pending approval)*.  
**Full Technical Report:** [FINAL-QA-REPORT.md](FINAL-QA-REPORT.md)

---

## 1. Pre-Presentation Checklist

- [ ] Confirm **which URL** you will present:
  - **Local Stage 8 build (recommended now):** Run `pnpm preview` and open `http://127.0.0.1:3000/en` (already includes all Stage 8 fixes).
  - **Cloudflare Pages URL (`https://aiwa-cafe.pages.dev`):** Only use after approving deployment of the Stage 8 build.
- [ ] Use a **hardware-accelerated GPU laptop** on power (plugged in) with a fresh Chrome or Edge window (`1440×900` or `1920×1080`, zoom `100%`).
- [ ] Close heavy background apps/tabs to keep WebGL 3D transitions silky smooth.
- [ ] Test audio volume before clicking the **Ambient Sound Studio** header button (it starts **muted by default**).
- [ ] Pre-load `/en` once before the meeting so fonts and GLBs are warm in browser cache.
- [ ] Keep **demo framing clear upfront**: this is an **unofficial private interactive concept** — zero real orders, zero payments, zero database, zero live loyalty points.

---

## 2. Recommended Device & Browser

- **Primary (Verified PASS):** Desktop **Google Chrome** (`159+`), **Microsoft Edge** (`159+`), or **Firefox** (`162+`) on Windows/macOS with hardware WebGL2.
- **Mobile Walkthrough (Optional):** Android Chrome or resized desktop viewport (`390×844`) — verify iOS Safari manually on a real iPhone before any public launch (WebKit could not be automated on Windows).

---

## 3. Reliable 6-Minute Demo Navigation Sequence

1. **Homepage Hero (`/en`) — 5-Scene 3D Scroll Story**
   - Verify immediate headline/CTA visibility on frame 1 (no blank loading screen).
   - Scroll smoothly through all 5 chapters: espresso cup → yellow takeover → iced latte splash → fractured cookie → final pairing CTA.
   - Continue to sticky **AIWA Bundles** (`01 → 05`), **Story (`Since 2020`)**, **More Than Coffee**, **Inside AIWA** reels (hover card 1 then card 2 to show single-active auto-pause), **Best Shots** lookbook + Lightbox, and **Find Your AIWA.** (click *Watch storefront* on Stanley card).
2. **Switch to Arabic RTL (`العربية` → `/ar`)**
   - Highlight mirrored RTL layout, Alexandria Arabic typography, and right-to-left golden reading bar.
3. **Global Quick Search (`Ctrl+K` / `⌘K`)**
   - Type `لوتس` (Lotus) to demonstrate Arabic normalization, 3D thumbnails, and direct `+ Add` to bag.
4. **Menu & Flavor Radar (`/ar/menu` or `/en/menu`)**
   - Scroll the 4-chapter 3D Menu Hero → filter via the **café-beige Editorial Command Deck**.
   - Open **Spanish Latte** → spin live 3D viewer → demonstrate the **warm café-beige Flavor Radar & Compare** card.
5. **Interactive 3D Studios (`/mood`, `/builder`, `/gifts`)**
   - **Mood Studio (`/mood`):** Pick *Focus & Work → Hot Coffee → Lotus* to unlock an official AIWA Bundle with savings.
   - **3D Cup Studio (`/builder`):** Toggle **Hot ↔ Iced**, swap sleeve/drink/cookie, toggle **Extra Shot**, click *Surprise Me* / *Reset*, and add to bag.
   - **Gift Card Studio (`/gifts`):** Switch satin metal finishes, flip `180°`, preview local SVG QR, and download PNG.
6. **Simulated Checkout & 3D Coffee Ticket (`/cart` → `/checkout` → `/order-confirmation`)**
   - Confirm Mood Wheel FAB stays **hidden** on cart/checkout/confirmation (zero overlap).
   - Click *Fill sample test data* → submit → highlight **smooth zero-flash handoff** (no `EGP 0` blip).
   - Tilt the **3D Coffee Ticket**, point out local SVG QR + `"DEMO ORDER ONLY"` watermark, and click **Download ticket PNG**.
7. **Branches & Experience (`/branches`, `/experience`)**
   - On `/branches`, click an Alexandria landmark pill (e.g., *San Stefano Mall*) to show local Haversine **Nearest Branch** ranking + Stanley vs Sidi Gaber comparison.
   - On `/experience`, flip the metallic **AIWA Rewards 3D card** `180°`, hover the **Workshop Archive** videos, and note the honest *Past Event* & *Concept Preview* labels.

---

## 4. Best Features to Highlight

- Single-canvas 5-scene Blender + R3F Hero with **0 KB procedural studio lighting** (fast load, realistic reflections).
- **64 unique** Blender 5.3.1 product renders + 3D tilt cards + warm café-beige Command Deck.
- **90-combo 3D Cup Studio** + **60-combo Mood Studio** + **3D Mood Wheel Easter Egg**.
- **Collector's Metal Gift Card** & **3D Pickup Ticket** with local SVG QR & PNG export (zero backend).
- **Local Web Audio Ambient Sound Studio** (*Corniche Rain*, *Café Ambience*, *Espresso Bar*, muted by default).
- **100% bilingual EN / AR RTL** with zero PII persisted.

---

## 5. Known Limitations to Mention Transparently

- **No backend yet:** Orders, bookings, gift cards, and rewards stamps are simulated client-side only.
- **Safari / iOS not yet automated:** Windows Playwright cannot launch WebKit (`0xC0E90002`); physical Apple/Android verification is planned post-demo.
- **Live URL parity:** Stage 8 polish is running on local preview (`pnpm preview`) until approved for Cloudflare Pages re-deployment.
- **Privacy note:** `noindex, nofollow` does not lock a public `*.pages.dev` URL; Cloudflare Access should be enabled if restricting external links.

---

## 6. Management Confirmations Required Before Public Launch

1. **Brand identity & assets:** Official vector SVG logo (replacing `200px` reference PNG) + official photography for both storefronts (replacing `stanley-map-cup.jpg` & AI concept `sidi-gaber-map-cup.webp`).
2. **Publication rights:** Signed approval/consent for `public/reference/`, `public/gallery/`, and `public/reels/` clips (especially visible workshop guests/customers).
3. **Branch facts:** Confirmed daily opening hours, official phone numbers (3 reference candidates currently flagged), and pickup instructions for Stanley vs Sidi Gaber.
4. **Menu & pricing:** Current prices & branch availability (current catalog reflects the 17 Oct 2026 Sidi Gaber snapshot).
5. **Loyalty & events rules:** Official Rewards stamp/points rules and any confirmed upcoming workshop schedule (currently zero fabricated upcoming events).
6. **Production scope:** Decision on real backend integrations (database, auth, live ordering, payments, WhatsApp notifications) and domain/hosting access controls.
