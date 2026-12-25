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
