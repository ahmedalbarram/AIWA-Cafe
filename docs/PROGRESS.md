# AIWA Café demo — progress log

Hand-off file. Update after each completed step. Newest entry first.

## 2026-12-25 — Takeover audit (no feature code changed)

New session took over from the previous model. Read-only audit plus verification runs. Only this file was added.

### Stage ↔ milestone map

| Previous "Stage" | Master prompt milestone | Status (verified in code) |
|---|---|---|
| Stage 0 preflight | M0 | Done (docs/IMPLEMENTATION.md) |
| Stage 1 foundation | M1 | Mostly done; gaps below |
| Stage 2 product view | M2 | Done (cup/cookie/bean GLBs, poster fallback, context loss) |
| Stage 3 five-chapter hero | M3 part 1 | Done as procedural/concept quality (docs/STAGE-3.md) |
| "Homepage collections" | M3 part 2, home sections 2–5 | Done: marquee, Discover, Featured, Bundles + home bag drawer |
| "Stage 3.5" home sections 6–10 | M3 part 3 | **Not implemented.** No Story, More Than Coffee, Find Your AIWA, Final CTA. Footer is the basic Stage 1 footer |
| — | M4 menu/cart/checkout/confirmation | Not started (menu has search/filter/sort only) |
| — | M5 About/Branches/Experience | Stub pages only |
| — | M6, M7 | Not started |

### Verification results (this session)

- `tsc --noEmit` PASS · `eslint .` PASS · `vitest run` PASS (3 catalog tests) · `next build` PASS (16 localized SSG routes).
- Browser scripts against the dev server on 127.0.0.1:3001 (Edge/Chromium headless): `smoke.mjs`, `check-product.mjs`, `film.mjs`, `shelf.mjs` all PASS, no page errors. These scripts overwrite files in docs/; originals were restored from a backup afterwards.
- No Playwright test suite/config exists; E2E = the ad-hoc scripts in scripts/.
- Blender 5.3.1 headless works (`--background --factory-startup`), opened assets/source/split.blend.

### Known issues found

- Git repo has **no commits**; everything is untracked.
- `pnpm` is not on PATH (no corepack). node_modules is installed and works via `node_modules/.bin/*`.
- Two leftover servers from the previous session: `next dev` on :3001 and `next start` on :3000.
- `<html lang>` is always `en`, also on /ar routes (dir=rtl is set on an inner div only).
- No mobile menu (nav wraps on 390px), no cart icon/count in header, no sticky/compact header.
- Footer heading is English-only and its punctuation flips in RTL.
- next-intl installed but unused; strings are inline ternaries.
- Menu cards have no images, no product drawer, no add-to-bag. Cart/checkout/confirmation are placeholders.
- Home bag (`aiwa-bag` v1) exists only inside the homepage showcase.

### Next proposed step

Stage 3.5 (finish homepage sections 6–10) after user approval. See the chat report.
