# QA
Reuse [audited evidence](PROJECT-CONTEXT-REPORT.md#verification-and-known-limitations). No new results yet.
## STEP-001 VERIFIED
node docs/AIWA-V2/baseline.mjs before on 3017 existing export. Preserve evidence/before/{en,ar}{1440,390}-{hero,catalog}.png. Fresh Edge contexts, Intel HD 620 D3D11, local unthrottled, default motion, network idle plus live Hero and 1050 ms. One canvas, 581388 GLB body bytes, 64 cards, cue landed within 170px of catalog, zero page/console errors in each. Resource Timing transferSize sum excludes navigation. 12 rAF elapsed samples are scheduler observations, not GPU FPS. Single samples only.

Locale/width | FCP ms | resource bytes | 12 rAF ms
---|---:|---:|---:
en1440 |516|4095193|190
en390 |224|3944885|243
ar1440 |340|4089811|188
ar390 |292|3907629|188
## STEP-002 production checks
PowerShell in project root, using installed packages. To rerun after archiving evidence (same filenames overwritten), start node scripts/serve-out.mjs --port 3017 after build. Do not rerun before on V2.

~~~powershell
node node_modules/next/dist/bin/next build
node node_modules/vitest/vitest.mjs run
node node_modules/eslint/bin/eslint.js .
$env:AIWA_BASE='http://127.0.0.1:3017'
node docs/AIWA-V2/prototype.mjs
node docs/AIWA-V2/baseline.mjs after
node docs/AIWA-V2/compare.mjs
node scripts/commerce.mjs
~~~

All exited 0. Build 25 paths including TS, Vitest 7 files / 26 tests, lint clean. Existing commerce 64 unique images, search/filter/sort, bag persistence, demo checkout 173/327/352 EGP, no reported PII leak, Hero and drawer live, five widths. Initial dev probe against Next dev on 3020 failed console assertion for React hydration differences on ScrollCinema sc-hero-veil and sc-item attributes. Also observed THREE.Clock deprecation warning. No edits to shared choreography. Recheck timing in dev before extending shared animation. Production baseline and prototype probes reported zero console errors or page exceptions.

Edge production prototype checked 64 grid articles, page width, one showroom canvas live or zero fallback, selection across three, rotation button and screenshots on live, RTL-aware keyboard wrap, horizontal mouse drag, rapid clicks, one persisted Latte, Details and Escape. Evidence in evidence/prototype/{en1440,ar1440,en390,ar390,en1024,en320,ar768}-{0,1,2}.png for Latte, Frappe Classic and Double Chocolate respectively. Additional -turn.png for live cases. en320 reduced motion and ar768 WebGL2 blocked were poster runs. Inspected desktop and mobile renders and refined cold fill, ice, straw and cookie orientation. Mouse drag emulated, no physical touch test.

Hero screenshots evidence/{before,after}/{en,ar}{1440,390}-{hero,catalog}.png. All four chapter buttons reached the expected scenes on en1440 and ar390. Cue reached catalog on all four baseline cases. No protected Hero file changes. Pixels with any RGB channel delta >12 are below 0.13% in each pair. Direct cold #aiwa-showroom load left panel below viewport, so use existing cue. This optional fragment is not the category query.

Locale/width | FCP ms | resource bytes | 12 rAF ms | changed Hero pixels
---|---:|---:|---:|---:
en1440 |1628|4104630|245|446
en390 |336|3953472|238|360
ar1440 |540|4099248|282|413
ar390 |440|3916216|580|412

Same methodology as STEP-001, one initial Hero canvas and 581388 GLB body bytes. Initial resource transfer increased 9437 bytes desktop and 8587 mobile. This excludes later lazy scene code. Timing worsened in several samples including desktop English FCP. After runs overlapped other local checks, so repeat isolated trials before drawing conclusions. No GPU frame budget claim. Physical mobile, WebKit, Firefox, screen reader, failure injection beyond disabled WebGL, full cross-route rerun, sustained GPU memory and post-scroll profiling remain Stage 6 work.
## STEP-003
node docs/AIWA-V2/film.mjs 3 exited 0 on dev 3020. Edge EN 1440 live cue, 3 forward positions, back to Latte, 64 cards, exit and no exceptions. Dev hydration console warning persists. Temporary side products overlap until sequence work. Production QA pending. Screenshots in evidence/step-3/.
## STEP-004
node docs/AIWA-V2/film.mjs 4 and 4 en 1024 exited 0 on dev 3020. EN 1440 exposed the original closed cap, corrected in 1024 run. Checked macro swirl and cold assembly. Dev hydration warning remains. Liquid is illustrative, no fluid simulation. Screenshots in evidence/step-4/.
## STEP-005
node docs/AIWA-V2/film.mjs 5 ar 390 exit 0. Dev Edge observed split at 2.48, reunion 2.76 then reverse split. Outer edges cropped on narrow macro and dev warning, adjust camera next. Screenshots in evidence/step-5/.
## STEP-006
node docs/AIWA-V2/film.mjs 6 en 1024 exit 0 on 3020, motion samples, mouse input, quantity 2 persisted for 040, detail dialog/Escape, direct selection and Quick exit. Dev warning and thin unfilled liquid planes visible on entrance, address during QA. Screenshots in evidence/step-6/.
## STEP-007
Next build 25 paths, Vitest 26/26, Edge film.mjs 7 en 1440 and 7 ar 390, review.mjs, scripts/commerce.mjs and record.mjs all passed. Initial ESLint flagged draw, renamed local binding drawRef then ESLint and tsc --noEmit exited 0. Export predates binding-only rename. See QA.md for measurements, limitations and commands. Screenshots in evidence/step-7/.
### Revised visual review • production
Installed node entry points next/dist/bin/next build, vitest/vitest.mjs run, eslint/bin/eslint.js . and typescript/bin/tsc --noEmit. Use pnpm build, pnpm test, pnpm lint, pnpm typecheck. Serve out on 3017 with node scripts/serve-out.mjs --port 3017. Set $env:AIWA_BASE='http://127.0.0.1:3017' before node docs/AIWA-V2/film.mjs 7 en 1440, node docs/AIWA-V2/film.mjs 7 ar 390, node scripts/commerce.mjs. node docs/AIWA-V2/review.mjs and node docs/AIWA-V2/record.mjs target loopback 3017. Archive evidence first. Old prototype.mjs is historical.
- Production Edge screenshots under evidence/step-7, en1440 and ar390 suffixes 0.43, 0.76, 1.43, 1.76, 2.48, 2.76 represent preparation and hero poses. Motion samples, reverse, one film canvas plus existing demand Hero, pointer, 2×040 persistence, Details/Escape, direct jump, exit. Production review zero reported page/console errors. AR320 reduced motion and EN768 forced no WebGL included selection, static poster, add 036, AIWA Fresh 8 cards and no horizontal overflow. Commerce passed 173/327/352 EGP, 64 unique images, live drawer, checkout, persistence and widths 320/390/768/1024/1440. No unrelated source edits. Hero original cue passed. Compared to evidence/before, EN1440 436/1296000 pixels and AR390 137/329160 pixels changed by >12 RGB levels in any channel.
- 50 synthetic rAF scroll samples per viewport on local Windows Edge Intel HD 620, first two chapters forward and reverse, no network throttle. EN median/p95 34.5/55 ms, AR 45.9/63.1 ms. Other local checks overlapped. Not GPU FPS or physical device measurements. ResourceTiming GLB incremental 207132 transfer bytes for split and pour incl headers. Cup, bean and latte cached. Three subjects lazy-loaded as one unit. Before expanding, window assets, profile draw calls, instance drops and crumbs, tune tiers and remeasure isolated.
- Playwright video AIWA-film.webm includes loading, Hero cue, preparation, assembly and reversible break. Encoder metadata readable, null muxer unavailable, file canvas read blocked. Edge seek screenshots at 10,18,26,30s succeeded. Loading posters differ from live concepts (notably Latte ceramic vs takeaway). Dev hydration warning persists. No fluid simulation. Mobile is emulation. No fresh Safari, Firefox, actual screen-reader or physical context-loss test. Full 64 interactive registry, full category transitions, explicit URL history improvements, focus/zoom, all-route regression and adaptive quality tuning deferred to approved later stages. Current category and search shortcuts go to V1 Quick grid, original category query bypasses film. Native CSS sticky + scroll position drives a single GSAP-eased controller without extra ScrollTriggers. No browser fullscreen, no paid assets or deployment.
## STEP-008
Next build 25 paths, Vitest 26, targeted ESLint, node docs/AIWA-V2/focus.mjs and AIWA_BASE=http://127.0.0.1:3017 node scripts/commerce.mjs exited 0. Production Edge EN 1152x496 and 1440x900, AR 390x844 and reduced 320x620 matched viewport at start and end. Confirmed bag, search, category, Quick 64, classic Hero and checkout 173/327/352 EGP. Emulated sizes only, browser chrome intentionally unchanged. Stage 2 limitations in STEP-007 remain. Screenshots in evidence/step-8/.
## STEP-009
node node_modules/vitest/vitest.mjs run tests/visuals.test.ts passed, node docs/AIWA-V2/coverage.mjs exited 0. Node TS module detection warning, no runtime package change. Live preview validation pending.
## STEP-010
node docs/AIWA-V2/batch.mjs 1 exited 0 on Edge 940×598 localhost 3020. Each product switched to a single live canvas, distinct .44 and .92 frames, no page exceptions. Contact sheet inspected in catalog order. node docs/AIWA-V2/coverage.mjs checked mesh metadata. See /en/menu?product=aiwa-001. Full production regression pending.
## STEP-011
node docs/AIWA-V2/batch.mjs 2 exited 0 on Edge 940×598 localhost 3020. Each product switched to a single live canvas, distinct .44 and .92 frames, no page exceptions. Contact sheet inspected in catalog order. node docs/AIWA-V2/coverage.mjs checked mesh metadata. See /en/menu?product=aiwa-022. Full production regression pending.
## STEP-012
Batch 03 evidence docs/AIWA-V2/evidence/batch-3/sheet.jpg (040–051) visually inspected at high resolution: distinct fractured cookies, waffles with single/5-flavor drizzle ribbons, molten cake flow, 3-layer cheesecake stack, and scoop coupe. node docs/AIWA-V2/coverage.mjs exited 0 (51/64 verified, 13 pending), pnpm typecheck exited 0, targeted ESLint exited 0. Full production regression pending in STEP-015.
## STEP-013
node docs/AIWA-V2/batch.mjs 4 exited 0 on Edge 940×598 localhost 3020 (re-run after croissant tuck polish). docs/AIWA-V2/evidence/batch-4/sheet.jpg (052–059) visually inspected at high resolution: distinct Poly Haven croissant + butter/cheese/turkey/leaf fillings, exploded toasted panini stacks, oval croafels with caramel/5-flavor drizzle ribbons, 0 errors.
## STEP-014
node docs/AIWA-V2/batch.mjs 5 exited 0 on Edge 940×598 localhost 3020 (re-run after spacing/scale polish). docs/AIWA-V2/evidence/batch-5/sheet.jpg (060–064) visually inspected at high resolution: distinct mug + coffee/milk pours (dark crema on 064 Americano) + paired fractured/reunited cookies with clean handle clearance and 0 clipping. coverage.mjs exited 0 (64/64 verified, 0 pending).
## STEP-015 — Stage 3 Production Regression (VERIFIED)
- `node docs/AIWA-V2/coverage.mjs` → exit 0 (`64/64 Stage 3 previews verified. 0 pending.`).
- `pnpm typecheck` (`tsc --noEmit`) → exit 0.
- `pnpm lint` (`eslint .`) → exit 0 (`0` errors, `0` warnings).
- `pnpm test` (`vitest run`) → exit 0 (`8` files, `27/27` passed, incl. strengthened GLB integrity checks in `tests/visuals.test.ts`).
- `pnpm build` (`next build`) → exit 0 (`25/25` static paths exported to `out/`).
- `node docs/AIWA-V2/step15.mjs` on `:3017` → exit 0 (`STEP15_E2E_OK`: Stage 2 default EN/AR + reduced motion `320×620`, Quick Menu `64` cards, Classic Hero `?view=classic` live `64` cards, Stage 3 live animated EN/AR samples `001, 022, 041, 050, 052, 055, 058, 062`, reduced-motion fallback on `ar/aiwa-062`, `0` errors, `0` overflow).
- `AIWA_BASE=http://127.0.0.1:3017 node scripts/commerce.mjs` → exit 0 (`COMMERCE_E2E_OK`, `173/327/352 EGP`, `64` unique images, `DEMO-AIWA-1399`, `piiLeak: false`, widths `[320,390,768,1024,1440]`).
- 22-route production sweep on `:3017` (`en`/`ar` × 11 routes incl. `menu?view=quick`) → exit 0 (`ALL_22_ROUTES_OK 22`, HTTP `200`, `0` page errors, `0` overflow).
- Legacy V1 `scripts/smoke.mjs`: timed out waiting for inline `textbox` on default `/en/menu` because default `/en/menu` is now the approved Stage 2 immersive film (inline search lives on `?view=quick`). Left unmodified.
- Visually inspected `docs/AIWA-V2/evidence/step-15/{stage3-export-sheet.jpg,ar-aiwa-062-mid.png,en-aiwa-052-mid.png,ar-aiwa-055-mid.png,fallback-ar390-aiwa-062.png,stage2-en-1440.png,classic-hero-en.png}`.
## STEP-016 — Stage 4 State, Environments & Camera Controller (VERIFIED)
- `pnpm typecheck` exited 0.
- `vitest run tests/showroom-state.test.ts` exited 0 (`4/4` tests passed).
- Targeted ESLint on `menu-filter.ts`, `showroom-camera.ts`, `showroom-state.test.ts` executed cleanly.
## STEP-017–018 — Stage 4 Production QA (VERIFIED)
- `pnpm typecheck` → exit 0; `pnpm lint` → exit 0 (`0` errors, `0` warnings); `pnpm test` → exit 0 (`9` files / `31/31`); `pnpm build` → exit 0 (`25/25` static paths).
- `node docs/AIWA-V2/step18.mjs` on `:3017` → exit 0 (`STEP18_STAGE4_OK`: default `64` items, scroll `001→002→001`, 11 categories sum `64`, rapid switch `pair`/`5`, Arabic search `لوتس` (`2` items) + empty + reset `64`, deep links `?category=Waffle` (`4`), `?category=DoesNotExist` (`64`), `/ar/menu?product=aiwa-062`, mode switch `Mojito` `4→4→4`, `0/10` overflows across `320–1440` EN/AR, `320` reduced-motion fallback `canvasCount: 0`, untouched Classic Hero `live: true, 64 cards`).
- `AIWA_BASE=http://127.0.0.1:3017 node scripts/commerce.mjs` → exit 0 (`COMMERCE_E2E_OK`, `173/327/352 EGP`, `DEMO-AIWA-5642`, `piiLeak: false`).
- 22-route sweep (`en`/`ar` × 11 routes incl. `menu?view=quick`) → exit 0 (`ALL_22_ROUTES_OK 22`, `0` errors, `0` overflow).
- Visually inspected `docs/AIWA-V2/evidence/step-18/{en-1440-all64,ar-1440-bundles,en-1440-search,ar-390-mobile,en-320-fallback,classic-hero}.png` (peek-chip dedupe fix confirmed in re-run).
## STEP-019 — Mixed Order & Category Picker Popover (VERIFIED)
- `pnpm typecheck` → exit 0; `pnpm lint` → exit 0 (`0` warnings); `pnpm test` → exit 0 (`9` files / `32/32`); `pnpm build` → exit 0 (`25/25`).
- `node docs/AIWA-V2/step19.mjs` → exit 0 (`STEP19_POLISH_OK`: leading categories `Hot Coffee → Cookies & Desserts → AIWA Fresh`, Shuffle re-mixed order, popover closed on select & Escape, `0` overflows across `320–1440` incl. open mobile popover).
- `node docs/AIWA-V2/step18.mjs` → exit 0 (`STEP18_STAGE4_OK`, `aiwa-001 → aiwa-040 → aiwa-001`).
- `AIWA_BASE=http://127.0.0.1:3017 node scripts/commerce.mjs` → exit 0 (`COMMERCE_E2E_OK`, `173/327/352 EGP`, `DEMO-AIWA-7851`, `piiLeak: false`).
## STEP-020–022 — Stage 5 Product Focus Mode & Regressions (VERIFIED)
- `pnpm typecheck` → exit 0; `pnpm lint` → exit 0 (`0` errors, `0` warnings); `pnpm test` → exit 0 (`10` files / `36/36` tests); `pnpm build` → exit 0 (`25/25` static paths).
- `AIWA_BASE=http://127.0.0.1:3017 node docs/AIWA-V2/step22-stage5.mjs` → exit 0 (`STEP22_STAGE5_OK`: split desktop modal `1040px` centered EN & AR RTL, `1` active WebGL canvas while open, zoom in/out, exploded/detail pose toggle, reset, keyboard `±`/`r`/`ArrowRight`/`Escape`, focus restored to `Details`, Spanish Latte `aiwa-012` Cold `qty 2` persisted after reload, Bundle `aiwa-060` `179 EGP`, Mojito `4→4` & bag `3` continuity, `0/10` overflows across `320–1440` EN/AR with Focus Mode open, `320` reduced-motion & `768` WebGL2-blocked fallbacks `canvasCount: 0` with working Add to Bag).
- `verify-showroom-smooth.mjs` → exit 0 (`VERIFY_SHOWROOM_SMOOTH_OK`, 35–38 eased frames).
- `step18.mjs` → exit 0 (`STEP18_STAGE4_OK`).
- `step19.mjs` → exit 0 (`STEP19_POLISH_OK`).
- `verify-home-hero.mjs` → exit 0 (`VERIFY_HOME_HERO_OK`).
- `scripts/commerce.mjs` → exit 0 (`COMMERCE_E2E_OK`, `173/327/352 EGP`, `DEMO-AIWA-9274`, `piiLeak: false`).
- Visually inspected `docs/AIWA-V2/evidence/step-22/{focus-en-1440-3d,focus-en-1440-exploded,focus-ar-1440-rtl,focus-en-390-mobile,focus-ar-390-mobile,focus-en-320-fallback,quick-menu-en-1440}.png` after fixing AR RTL centering and mobile `×` close spacing.
## STEP-023–024 — Stage 6 Performance, Cross-Browser, Accessibility & 24-Route QA (VERIFIED)
- `node docs/AIWA-V2/coverage.mjs` → exit 0 (`64/64 Stage 3 previews verified. 0 pending.`).
- `node docs/AIWA-V2/verify-fullscreen.mjs` → exit 0 (`VERIFY_FULLSCREEN_OK`, enter/exit + Focus Mode inside fullscreen EN/AR `1280×515` & `1440×900`, `0` overflows `320–1440`).
- `node docs/AIWA-V2/step23-perf.mjs` → exit 0 (`STEP23_PERF_OK`, `evidence/step-23/perf.json`):
  - `/en/menu@1440`: FCP `1132ms`, LCP `1284ms`, CLS `0.0007`, `3.29 MB` (**-20% vs STEP-001 `4.10 MB` baseline**), `7` windowed GLBs (`379 KB`), `studio.hdr: 0`, `1` canvas.
  - `/en/menu@390`: FCP `468ms`, LCP `520ms`, CLS `0.0007`, `3.26 MB`, `7` GLBs, `studio.hdr: 0`.
  - `/ar/menu@1440`: FCP `524ms`, LCP `572ms`, CLS `0.0072`, `3.28 MB`; `/ar/menu@390`: FCP `460ms`, LCP `544ms`, CLS `0.0050`, `3.25 MB`.
  - `/en/menu?view=quick@1440`: FCP `884ms`, LCP `984ms`, `0` GLBs, `0` canvases, `2.08 MB`.
  - `/en@1440`: FCP `448ms`, LCP `448ms`, CLS `0.0021`, `4` GLBs (`263 KB`), `studio.hdr: 0`.
  - 8-hop route stress (`/en → /en/menu → /en/builder → /en/mood → /en/menu → /ar/menu → /ar/cart → /ar`): `canvasCount <= 1` on every route, `0` errors.
  - HTTP 500 failure injection (`/product/short.glb`): `fallbackAttr: "true"`, `posterVisible: true`, `canvasCount: 0`, `addToBagSucceeded: true`, `unexpectedPageErrors: 0`.
- `node docs/AIWA-V2/step24-qa.mjs` → exit 0 (`STEP24_QA_DONE`, `evidence/step-24/qa-results.json`):
  - **Chromium (`msedge`)**: PASSED (`errors: 0`, `overflowX: 0/0`).
  - **Firefox**: PASSED (`errors: 0`, `overflowX: 0/0`).
  - **WebKit**: `BLOCKED_ENV` (`browserType.launch: spawn UNKNOWN` on Windows host — honestly reported, not faked).
  - **axe-core WCAG 2.2 AA**: **`0` violations** across `en-menu-showroom`, `ar-menu-showroom`, `en-menu-focus-mode`, `en-menu-quick`.
  - **Classic Menu Hero (`?view=classic`)**: EN & AR both `live: true, cards: 64, errors: 0`.
  - **24 localized routes sweep**: `24/24` HTTP `200`, `overflowX: 0`, `errors: 0`.
- **Honest limitations:** WebKit/Safari on Windows host cannot launch (`spawn UNKNOWN`); no physical iOS/Android hardware or hardware screen-reader session was executed. Local performance timings reflect unthrottled Windows Edge Intel HD 620.
