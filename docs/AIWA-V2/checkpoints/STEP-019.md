# STEP-019 — Stage 4 Polish • Mixed 64-Product Discovery Order & Animated Category Picker Popover
- 2026-12-29 UTC+02, Antigravity Windows. VERIFIED. Prerequisite STEP-018.
- Owner-requested pre-Stage-5 refinements:
  1. **Mixed non-grouped discovery order (`src/lib/menu-filter.ts`):** Added deterministic SSR-safe `interleaveCatalog(items)` for `All · 64` inside the Immersive 3D Showroom (starts `Espresso → Double Chocolate → Mango → Butter Croissant → Classic Mojito → Caramel Waffle → ...`), plus client-only `shuffleCatalog(items)` wired to a toolbar **Shuffle (`Shuffle` icon)** button so the user can re-mix the 64 items on demand. Quick Menu (`?view=quick`) and single-category views retain canonical order.
  2. **Luxury animated Category Picker Popover (`src/components/showroom.tsx`, `src/components/showroom.css`):** Replaced the plain native top `<select>` with a frosted dark-glass popover (`.sr-cat-picker`): active thumbnail + label + golden count pill + rotating `ChevronDown`, spring entrance (`srPickerIn`), 2-column grid (`1`-column `< 640px`), per-category ambient halo glow, `Check` active badge, outside-click & `Escape` dismissal with focus restoration, RTL alignment, and explicit `.sr-quick-btn` margin pinning.
- Verification on production export (`http://127.0.0.1:3017`):
  - `pnpm typecheck` → exit 0 (`0` errors)
  - `pnpm lint` → exit 0 (`0` errors, `0` warnings)
  - `pnpm test` (`vitest run`) → exit 0 (**`9` files, `32/32` tests PASS**, incl. new `interleaveCatalog` test)
  - `pnpm build` (`next build`) → exit 0 (**`25/25` static paths exported to `out/`**)
  - `node docs/AIWA-V2/step19.mjs` → exit 0 (**`STEP19_POLISH_OK`**: distinct leading categories `["Hot Coffee", "Cookies & Desserts", "AIWA Fresh"]`, Shuffle re-mixed cleanly, popover closed on select & Escape, `0` overflows across `320–1440` incl. open mobile popover, `0` errors)
  - `node docs/AIWA-V2/step18.mjs` → exit 0 (**`STEP18_STAGE4_OK`**, `id0: aiwa-001 → id1: aiwa-040 → aiwa-001`)
  - `$env:AIWA_BASE='http://127.0.0.1:3017'; node scripts/commerce.mjs` → exit 0 (**`COMMERCE_E2E_OK`**, `173/327/352 EGP`, `DEMO-AIWA-7851`, `piiLeak: false`)
- Evidence screenshots: `docs/AIWA-V2/evidence/step-19/{en-1440-picker-open,ar-1440-picker-open,ar-390-picker-open}.png`.
- Local preview running at `http://127.0.0.1:3017`. Working tree `master 1accd96`, uncommitted V2 work. No push/deploy. Next: **Await Ahmed's confirmation to begin Stage 5.**
