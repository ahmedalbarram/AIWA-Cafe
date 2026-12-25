# AIWA CAFÉ — COMPLETE MASTER PROJECT PROMPT
Version 1.1 | Private Live Demo | Alexandria, Egypt
Prepared for implementation in Codex. All decisions below consolidate the approved Brand Research, Hybrid Creative Direction, UI/UX, Sitemap, Technology Stack, and 3D Production Planning.

---

## 0. ROLE, MISSION AND WORKING RULES

Act as a senior creative developer, frontend architect, technical 3D artist, motion designer, accessibility-minded UI/UX engineer, and QA engineer. Build an original premium interactive web demonstration for AIWA Café, an Alexandria coffee-and-cookies brand. Your mission is to create a persuasive, high-quality private proposal for the business owner and a strong portfolio-quality project, after approval to use its identity and assets. This is NOT an official AIWA website, a real ordering system, or a commissioned project. Do not claim that management has approved, commissioned, endorsed, or operates this site.

Work in phases. Begin by inspecting the actual workspace and all supplied files, then report an actionable asset inventory, implementation plan and blockers. Do not assume files exist simply because they are mentioned below. If the user has already supplied adequate resources, proceed with the agreed implementation after the preflight. Where permissions, brand authenticity, missing critical assets, or a destructive operation would require clarification, stop at that decision and explain the alternatives. Do not silently downgrade the approved 3D experience to a static template. If a specific effect is infeasible, provide a visibly labeled temporary substitute and a plan to replace it; do not claim completion of an unimplemented effect.

Core success criteria:
- A distinct, original AIWA-inspired visual language, not a template or a copy of an existing commercial website.
- Real-time, photorealistic-inspired 3D product storytelling, not just an image with CSS rotation.
- The eight approved pages and complete, functional frontend ordering flow.
- Accurate use of supplied menu and brand research, clearly labeled as reference/demo data.
- Responsive Arabic and English experiences, polished accessibility, graceful 3D fallbacks.
- Maintainable source code, reproducible builds, documented asset provenance and meaningful tests.
- No production backend, real payment processing, authentication, real order or booking submissions, or public deployment without explicit authorization.

## 1. INPUTS, SOURCE OF TRUTH AND PREFLIGHT

The user plans to provide:
1. This complete master prompt.
2. AIWA-Brand-Research.zip containing Brand-Research.md, 15 reference images (two logo references, one cover, twelve gallery images), branch/contact research, sources and two menu snapshots.
3. Downloaded 3D assets, potentially coffee-bean PBR, a cookie model (one or more variants), and Studio Small 09 HDRI; possibly an ice cube. Exact filenames/formats not verified at authoring time.
4. Any additional files the user provides later.

Suggested input layout (adapt to actual paths; never overwrite or rename originals without consent):
    project-root/
      inputs/
        AIWA-Brand-Research.zip
        research/                  # extracted pack, read-only
        downloaded-3d/             # original asset downloads, textures, license text
      AIWA-Complete-Master-Prompt.md

Preflight:
- Inspect repository, AGENTS.md, Git status, existing project/config; do not overwrite unrelated work. If new, keep a clean repository.
- Extract ZIP safely into an inputs directory if needed; locate and read Brand-Research.md. Confirm menu records, imagery, sources and limitations. Preserve provenance and dates.
- Inventory .blend, .glb, .gltf, .fbx, .obj, .mtl, .bin, .hdr, .exr, image textures, archives and license files. Check dependencies for external textures.
- Check Blender, Node LTS, Git and pnpm availability and actively provision anything required and missing, following the mandatory autonomous setup rules in Section 1.1. Choose compatible stable package versions, record exact versions and lockfile. Do not require the user to manually download npm libraries. Use Blender in background mode when helpful to create/inspect/export original assets; do not claim tools installed without checking.
- Inspect real geometry counts, meshes/nodes, bounds, UVs, material names, texture dimensions, embedded files, animation clips, orientation and scale. Test a small render or GLB viewer.
- Check licenses for every external asset. Preserve authors, URLs, license and attribution requirements. Avoid NC, editorial-only, ND or other incompatible assets; check suitability before embedding downloadable assets in a web project or distributing source. CC BY requires attribution; CC0 sources are preferred. Do not assume that an asset license grants rights to third-party branding.
- Determine whether the supplied cookie, coffee-bean and HDRI are actually present, whether their licenses match the source, whether models are visually appropriate, and whether a second cookie is optional rather than required.
- Present Found / Missing / Needs optimization / Rights to confirm; do not download paid assets or require subscriptions without approval.
- Audit supplied brand logo/images against the pack. Keep original raster logo unchanged, and request an authorized vector master for production. Do not fabricate a high-resolution official logo or falsely imply an invented cup design is actual packaging. Reuse the public reference materials privately; obtain appropriate permissions and approved originals before publication or commercial delivery.
- If a candidate asset cannot be used, create original procedural geometry or substitute a licensed equivalent based on generic visual requirements. Record what was changed.

## 1.1. MANDATORY AUTONOMOUS ENVIRONMENT SETUP & DEPENDENCY INSTALLATION

The project owner explicitly wants Codex to handle environment setup, package installation, and development tooling itself. This is an execution requirement, not a request for an installation guide or a list of commands. After inspecting the workspace, actually install the required missing dependencies and configure the working environment using terminal/tool access; do not merely tell the user what to install. If something is already installed and compatible, reuse it. Continue with implementation without asking for routine project-local installation approval, subject to the execution environment's permissions. Do not claim permission to bypass operating-system, network, license, security or administrator controls.

### Environment bootstrap (do this first)
- Detect Windows/macOS/Linux, architecture, available shell, current working directory, existing repository/config, runtime versions, package manager, and executable paths. On Windows handle PowerShell policy or path issues safely with available compatible commands, not by disabling system security controls.
- Check Node.js LTS, npm, pnpm, Git and Blender (including installed paths not yet on PATH), disk space and browser/graphics capability. Reuse compatible versions. If required tools are missing, proactively obtain supported stable releases from official vendors or reputable package managers and install or provision them in project/user space where possible. Configure a project-local toolchain or portable executable when supported; do not uninstall existing versions or break other projects. Record versions and paths.
- If a required install is blocked by administrator privileges, a GUI installer/manual confirmation, network restrictions, credentials, purchase, license consent, tool policy or lack of available access, request only the precise necessary user action and explain the blocker. Do not abandon the rest of the task: continue independent safe steps, and resume once the blocker is cleared. No paid software or subscriptions are required by default.
- Use the existing package manager/lockfile if this is an existing project; otherwise initialize the project with pnpm and a compatible stable Next.js App Router + TypeScript setup. Never change unrelated projects or delete user data. Use official registries; inspect unfamiliar packages, pin versions, and resolve peer dependencies without blind force flags or unsafe overrides.

### Install and configure required project dependencies
Actually install the missing libraries needed for each milestone, with mutually compatible versions, then configure and import them where used. Install only the approved core dependencies and justified optional ones; avoid duplicate libraries. Use the official package names and documentation; verify current names and peer requirements before installation:
- Framework/runtime: next, react, react-dom, typescript, required TypeScript types.
- Styling and interface: tailwindcss and appropriate PostCSS integration, selected Radix UI primitives needed by the interface, lucide-react.
- 3D: three, @types/three if needed, @react-three/fiber, @react-three/drei, @react-three/postprocessing and its required peer dependencies as needed.
- Advanced animation: gsap and @gsap/react; configure/register ScrollTrigger and approved plugins (SplitText, Flip, MotionPath only where used). GLSL tooling only if required by the project. Do not install Motion or Lenis merely because they were optional in the plan.
- Commerce, forms and i18n: zustand, react-hook-form, zod, @hookform/resolvers if needed, next-intl, sonner.
- Dev/test/quality: eslint and matching Next configuration, prettier, vitest, @playwright/test and actual supported Playwright browser binaries, plus test helpers and Lighthouse profiling tools when needed.
- Asset production: Blender (official stable/LTS, CLI/background mode supported), @gltf-transform/cli, compatible image/texture optimization utilities, GLTF and KTX2/Basis/Draco/Meshopt decoders or WASM resources matching the chosen compression pathway. Prefer bundling or serving required runtime decoder/transcoder files locally rather than unpinned external URLs. Add any supporting free tool only when needed; check licenses and source integrity. Figma/Photoshop/After Effects are optional, not required installs.
- Install project-local dependencies with pnpm add / pnpm add -D or equivalent appropriate commands; preserve the lockfile. Install browser binaries via the testing tool and verify the CLI/executable actually runs. Resolve missing runtime assets, fonts and permitted textures without requiring the user to fetch them manually when authorized official downloads are possible.
- Configure project scripts, TypeScript strict settings, Tailwind/PostCSS, ESLint, Prettier, localized routing, asset loader/decoder paths, build/test tooling and any necessary safe local environment variables. Do not add real credentials, payment APIs or external delivery services.
- Record exact install commands, versions, dependency rationale, required executable paths and resulting lockfile in the README and setup documentation. Use package-manager install scripts from verified sources with appropriate care, and do not bypass security safeguards.

### Setup verification and automatic recovery
- Run version/availability checks, a dependency install verification, TypeScript checks, lint, unit test smoke checks, a production build and an actual local dev-server smoke test. Confirm the browser can load the project and that a minimal WebGL scene and GLB/texture decoding work if the graphics environment permits. Check Blender's headless export and Playwright browser installation (where supported).
- If any install or compatibility issue occurs, inspect the actual logs, correct the root cause, and retry within permitted scope. Do not ignore errors, claim success prematurely, or ask the user to run commands that you can execute yourself.
- Report a clear environment audit: Installed / Already available / Configured / Verified / Blocked, with actual evidence. Treat the setup as complete only after verification, or explicitly distinguish the remaining blocker.
- Continue the approved implementation milestones after setup. Installing dependencies is not the deliverable by itself. Do not stop after creating a scaffold or providing a plan.

## 2. VERIFIED RESEARCH CONTEXT

Brand: AIWA Café / Aiwa Cafe / كافيه أيوة.
Public brand statement: COFFEE & COOKIES SINCE 2020.
Core offer: coffee, cookies, fresh drinks, pastries, light bites, waffles, bundles.
City: Alexandria, Egypt. Two branches identified.
Research compiled 25 December 2026. No independent official full website was confirmed at research time; a past post mentioned a link-in-bio ordering/pickup experience, so do not claim that no ordering system exists.

Social references:
- Instagram: https://www.instagram.com/aiwacafe/
- Facebook: https://www.facebook.com/aiwacafe/
- TikTok: https://www.tiktok.com/@aiwa.cafe
- Public WhatsApp candidate for station: https://wa.me/201100333285
- Phone candidates: 01112290266, 01122290266, 01100333285. Different sources; do not infer official branch allocation beyond the research dossier.
- Present contact discrepancies as requiring confirmation in demo context. Do not activate actual message/order transmission. External social and map links can navigate to the public destination; use standard map link only, do not send test orders.

Branch A: Stanley
- First Tower, next to Fathallah Stanley, Alexandria; listed location 6XJ3+XGM, Abd El-Rahman Shokry, Fleming, El Raml 1, Egypt.
- Listed hours: daily 08:00–01:00. Hours may vary; management confirmation required.
- Brand content promoted Focus Zone, takeaway/pickup on Stanley Corniche.
- Directions link: https://www.google.com/maps/search/?api=1&query=AIWA+Cafe+Stanley+Alexandria

Branch B: Sidi Gaber Railway Station
- First floor, near air-conditioned class ticket desk, railway station, Alexandria; 6W9V+P68.
- Listed hours: daily 07:00–23:00; management confirmation required.
- Commuter/traveler takeaway use case. Do not assume Stanley facilities are available here.
- Directions link: https://www.google.com/maps/search/?api=1&query=AIWA+Cafe+Sidi+Gaber+Railway+Station

Brand positioning: youthful, energetic, friendly, urban, casual, product-focused. Target audiences inferred from offering and locations: students, young adults, workers/freelancers, commuters, Corniche visitors and coffee/cookie enthusiasts. These are hypotheses, not customer analytics.

Historical content (not ongoing offers or current events):
- Mosaic Art Workshop with Artiva, Stanley, 22 October 2026, 5–9 pm. Historical event only; never display as upcoming or accept real bookings.
- Coffee on the Go: message-ahead pickup promotion for Stanley.
- Focus Zone and croissant/drink promotion mentioned in October.
- Dirty Espresso / watermelon drink promoted in October. No confirmed current prices, so do not add invented products/prices.
- Do not invent founder details, sourcing claims, ingredient/allergen data, sales, ratings, testimonials, awards, exact official font/color codes, or active campaigns. Do not invent phone or delivery fee.

Primary menu: Aklmsr Sidi Gaber snapshot dated 17 October 2026, 64 product records in 11 categories. NearbyGPT 18 October 2026 broadly corroborates prices; not owner-approved or necessarily current. EGMenus June 2026 (38 items) is older, separately archived in the research pack; do not combine those prices into the main dataset. Label the demo menu as reference prices, not verified current prices or branch-specific availability. Stanley availability is unconfirmed. Use the same demo catalog for simulated pickup and disclose this, not a claim of live inventory.

Sources:
- https://aklmsr.com/restaurants/sidi-gabir/aiwa-cafe
- https://nearbygpt.app/sidi-gaber/aiwa-cafe
- https://www.egmenus.com/restaurant/aiwa
- https://www.elmenus.com/alexandria/aiwa-cafe-gmzyg/stanley-d9677
- https://www.elmenus.com/cairo/aiwa-cafe-gmzyg
- https://www.findglocal.com/EG/Alexandria/106804261089786/Aiwa-Caf%C3%A9
- Full source/asset index is in Brand-Research.md.

## 3. CANONICAL DEMO MENU DATA

All prices EGP; preserve 64 base records (some have size variants). Store amounts as integer piastres or exact integers, calculate totals reliably. Generate stable IDs and slugs, bilingual names/categories, source reference, date, image mapping, variants, modifiers and optional availability. Use confirmed fields only. Do not invent descriptions, dietary tags, stock or ingredients; use neutral descriptive copy only when supported and mark unknown.

| Category | Product | EGP / variant |
|---|---|---:|
| Hot Coffee | Espresso | Single 48 / Double 68 |
| Hot Coffee | Espresso Macchiato | Single 55 / Double 78 |
| Hot Coffee | Cortado | 68 |
| Hot Coffee | Nutella Coffee | 70 |
| Hot Coffee | Americano | 68 |
| Hot Coffee | Cappuccino | 78 |
| Hot Coffee | Latte | 78 |
| Hot Coffee | Flat White | 88 |
| Hot Coffee | Mocha | 88 |
| Hot Coffee | Hot Chocolate | 68 |
| Hot Coffee | Caramel Macchiato | 110 |
| Hot Coffee | Spanish Latte | Hot/Cold 110 |
| Hot Coffee | Turkish Coffee | 48 |
| Hot Coffee | Turkish Coffee (Double) | 68 |
| Hot Coffee | French Coffee | 68 |
| Hot Coffee | Hazelnut Coffee | 65 |
| Hot Coffee | Tea / Green Tea | 35 |
| Hot Coffee | Milk Tea | 40 |
| Herbs | Anise / Mint / Cinnamon / Honey | 35 |
| Herbs | Mix Herbs | 63 |
| Herbs | Hot Sidar (source spelling) | 60 |
| AIWA Fresh | Mango | 70 |
| AIWA Fresh | Orange | 65 |
| AIWA Fresh | Guava | 60 |
| AIWA Fresh | Strawberry | 60 |
| AIWA Fresh | Pina Colada | 70 |
| AIWA Fresh | Strawberry Lemonade | 70 |
| AIWA Fresh | Lemon | 58 |
| AIWA Fresh | Lemon Mint | 65 |
| Mojito | Classic | 65 |
| Mojito | Pomegranate | 88 |
| Mojito | Passion Fruit | 88 |
| Mojito | Cherry | 88 |
| Other Cold Drinks | Smoothie | 73 |
| Other Cold Drinks | Milkshake | 78 |
| Other Cold Drinks | Frappe Classic | 75 |
| Other Cold Drinks | Frappe Flavors | 85 |
| Other Cold Drinks | Water | 15 |
| Other Cold Drinks | V7 Soda | 48 |
| Cookies & Desserts | Double Chocolate | 63 |
| Cookies & Desserts | Red Velvet | 63 |
| Cookies & Desserts | Nutella | 86 |
| Cookies & Desserts | Lotus | 73 |
| Cookies & Desserts | Oatmeal & Walnuts | 73 |
| Waffle | Caramel | 70 |
| Waffle | Chocolate | 75 |
| Waffle | Nutella | 88 |
| Waffle | Four Seasons | 110 |
| Extras | Molten Cake | 120 |
| Extras | Cheesecake | 75 |
| Extras | Ice Cream (scoop) | 35 |
| Light Bites | Butter Croissant | 58 |
| Light Bites | Cheese Croissant | 78 |
| Light Bites | Turkey & Cheese Croissant | 88 |
| Light Bites | Grilled Chicken | 100 |
| Light Bites | Cheese Sandwich | 28 |
| Light Bites | Turkey & Cheese Sandwich | 48 |
| Croafel | Crafel Classic | 75 |
| Croafel | Crafel Flavors | 75 |
| AIWA Bundles | Flat White + Chocolate Cookie | 129 |
| AIWA Bundles | Cappuccino + Nutella Cookie | 120 |
| AIWA Bundles | Latte + Red Velvet Cookie | 120 |
| AIWA Bundles | Mocha + Lotus Cookie | 150 |
| AIWA Bundles | Americano + Oatmeal Cookie | 110 |

Modifiers: extra espresso shot +25; extra flavor +25 listed with bundles. NearbyGPT lists caramel/hazelnut/vanilla as examples. Do not assign them indiscriminately to every product. Only show variants and modifiers supported by the uploaded research (or clearly mark a configurable example as simulated, not an official offering). In UI the source spellings may be normalized carefully, but document uncertain names. Keep stable canonical IDs across languages; no fake discounts, promotions, "bestseller" or inventory labels.

## 4. APPROVED CREATIVE DIRECTION

Hybrid creative concept:
- 60% Bold & Playful, 25% Modern Coffee Lifestyle, 15% Urban Coffee Culture (subjective art direction weights, not requirements for pixel distribution).
- Hero combines Concept A (Yellow Takeover) with Concept C (Cinematic Coffee).
- Cinematic product advertising + high-end editorial type + youthful playful motion + urban Alexandria lifestyle.
- Advanced animation level: aim for polished creative web experiences with restrained functional UX on ordering routes.
- Tagline concept written for this demo (NOT the official AIWA tagline): Good Coffee. Good Cookies. Good Mood.
- Official/public research statement, where used: Coffee & Cookies Since 2020.

Proposed visual palette:
- Warm Cream #FFF5E4 (~40%)
- AIWA Yellow #FFC400 (~30%)
- Deep Black #111111 (~20%)
- Pure White #FFFFFF (~5%)
- Coffee Brown #4B2E23 (~3%)
- Golden Orange #FFAB18 (~2%)
These are creative reference/design tokens, not confirmed brand guide colors. Use yellow/black as core, cream for calm commerce surfaces, occasional brown/orange. Keep WCAG contrast; do not use yellow text on cream or white unless compliant. Avoid visual noise and gratuitous labels.

Typography: Bricolage Grotesque for Latin headlines; Plus Jakarta Sans for UI/body; Alexandria for Arabic. Space Grotesk is alternative headline only, not a fourth font requirement. Use next/font where compatible or licensed self-hosted WOFF2 (record licenses); avoid relying on third-party network requests at runtime. Use typographic scale, large editorial type, line height appropriate for Arabic, fluid clamp sizes. Do not use arbitrary decorative lettering instead of the actual logo.
Art elements: subtle doodles, stickers, curved typography, restrained grain and editorial asymmetric composition only where they support the content. Use actual approved/authorized brand assets when available. Generic product render references must be marked as illustrative or kept in internal concept until validated.
Photography: hero CGI, product photography, macro details, real lifestyle/branch images. Do not assign generic stock images as photographs of the actual branch or menu item; use identifiable authentic images from the pack when appropriate, otherwise neutral placeholder or clearly labeled illustration. Never generate a fake storefront or fake event photo and present it as genuine.
No audio required. Do not add background music, sound or autoplay audio unless user later explicitly requests it.

## 5. GLOBAL DESIGN SYSTEM AND RESPONSIVE RULES

Design references: desktop 1440px, mobile 390px; test additional widths down to 320px and wide desktop. Desktop 12-col, tablet 8-col, mobile 4-col grid; 8px spacing system; soft 12–32px radii as appropriate; pill-shaped primary and secondary CTA; clean editorial type; balanced negative space. Define semantic color/design tokens, CSS logical properties and direction-aware spacing. Do not make everything a rounded card.

Header:
- Actual logo/reference (not text approximation if supplied permitted asset is usable).
- Home, Menu, About, Branches, Experience links, language switch, cart icon/count and Order Now CTA.
- Transparent overlay on hero with sufficient contrast; sticky compact header after hero.
- Mobile accessible menu, keyboard support, correct focus, active navigation, scroll behavior.
- Always offer Menu / Order Now and skip immersive intro; user must not be forced through five scenes.
- Arabic/English routes, native RTL direction and layout; preserve cart and selected locale when navigating.

Shared UI:
- Custom buttons, product/branch/event cards, search field, category rail, drawer/dialog, quantity selector, price formatting (EGP), toast, loading/empty/error states, footer, confirmation.
- Accessible controls, semantic HTML, keyboard navigation, focus trap and restoration for modal, escape close, visible focus, screen reader labels, live announcements on cart updates, sufficiently large tap targets.
- Reduced-motion controls: prefers-reduced-motion and visible option where appropriate. Static hero for users who prefer it. Accessible text/buttons remain outside Canvas.
- Global demo indication: clearly labeled unofficial interactive concept; simulated checkout and booking; no live orders. Keep subtle but visible on pages, prominent at confirmation/checkout, no misrepresentation.

## 6. INFORMATION ARCHITECTURE — EIGHT APPROVED PAGES

Routes under localization (e.g. /en and /ar with /menu etc), canonical root handling. Ensure each route works directly and on refresh; not just a single page with anchors:
1. / — Homepage
2. /menu — Explore Menu
3. /about — About AIWA
4. /branches — Branches
5. /experience — Events & Experience
6. /cart — Shopping Cart
7. /checkout — Checkout
8. /order-confirmation — Simulated Order Confirmation
Product details: accessible interactive drawer/modal, not an extra mandatory route. Event details and demo booking interface within Experience. Global not-found route and boundary/loading states are supplementary.

### 6.1 Homepage — 10 sections in sequence
1. Full viewport immersive, five-scene 3D Hero (see Section 7), with real-time model rendering and always accessible CTA. Header overlay.
2. Animated brand marquee: Coffee / Cookies / Good Mood; reduced-motion alternative.
3. Discover AIWA: visual category showcase of Coffee, Cookies, Fresh Drinks, Bakery; deep-link to filtered menu.
4. Featured Products: Spanish Latte, Flat White, Nutella and Red Velvet Cookies or other verified featured choices; product visuals, prices from catalog, quick-add/drawer.
5. AIWA Bundles: show all five valid combinations, creative editorial compositions, prices and CTA.
6. Coffee & Cookies Story: public since-2020 statement, restrained cinematic story with espresso/cookie visuals and About link.
7. More Than Coffee: Stanley Focus Zone, Coffee on the Go, Events & Workshops; historical/verified content only.
8. Find Your AIWA: two branch cards, address, listed hours, directions; link to branch page.
9. Final CTA: Ready for a Good Mood? Explore Menu / Find a branch.
10. Footer: logo, navigation, social links, reference contact information, branch details, concise demo status and credits where required.

Rhythm: dark cinematic opening / yellow reveal / black-yelllow marquee / cream or white editorial menu / bold yellow bundles / dark brand storytelling / lifestyle cream / branch details / yellow CTA / dark footer. Treat this as a design intent, not a template. Use consistent visual hierarchy.

### 6.2 Menu
- Compact header, warm cream background, short yellow hero, search, sticky horizontal/desktop category navigation, price sorting, filtered result count, clear filters.
- All 11 categories and 64 products. Accessible category list; group categories for discover view if useful but keep all canonical sections.
- Desktop 3–4 columns; tablet 2–3; mobile 2 with one-column variation for wider feature cards.
- Cards: authentic image if mapped, alternative labeled concept visual/neutral placeholder if unavailable, name, variant-aware price, details/add control. No "bestseller" without evidence.
- Search both English and Arabic names/categories; filtering/sorting combined, no-results with reset.
- Product customization drawer: right/left according to locale, mobile bottom sheet; title, price, only supported options, quantity, live subtotal, accessible add-to-bag. Unique cart line based on product ID + selected options; validate choices.
- Floating/sticky bag bar with count and total, drawer and dedicated cart route. Quick-add only if no required options; otherwise open customization.

### 6.3 About
Cinematic About hero; brand introduction and since-2020 statement; coffee story; cookie story; lifestyle; real/approved gallery; menu CTA. Alternate photography/text, cinematic but lightweight. Avoid unsupported stories, coffee provenance, founders or claims.

### 6.4 Branches
Two branch cards with real reference imagery (placeholder where not verified), branch name, addresses, reference hours, supported services, directions link and pickup selection. Responsive layout; optional map via non-invasive embed or click-to-open, no API key requirement for basic directions. Do not mislabel branches or auto-send actual orders. Use source date/disclaimer for disputed hours/contact numbers.

### 6.5 Events & Experience
Lifestyle hero, Focus Zone (Stanley), Coffee on the Go, Events & Workshops, historic event gallery, upcoming-events state (no confirmed upcoming events), event detail, demo booking interface. Display 22 Oct 2026 workshop explicitly as past. If demonstrating booking use an explicitly simulated event/preview, collect fictitious test inputs only and do not deliver or persist personal info. Do not invent availability or active promotion.

### 6.6 Shopping Cart
Slide-out cart and full cart page. Product name/image, chosen options, quantity controls, remove, edit options, item and order total, continue shopping, empty state, checkout CTA. Two-column desktop product list + sticky summary; one-column mobile, accessible sticky checkout action without covering content. Zustand persisted cart across refresh and locales, versioned storage. Store cart items only, not personal data. Price and option validation using catalog; reject invalid data and correct stale demo values on hydrate. No real taxes/delivery fees unless confirmed; show reference subtotal and clearly simulated total.

### 6.7 Checkout
Minimal, distraction-free multi-step UX: review, choose branch, pickup preference, fictitious customer details (name/phone/notes), simulated payment preference (no real card details), order review and simulated submission. Valid required fields, friendly errors, back/edit without losing safe session state. Prevent duplicate submits and empty-cart checkout. Do not save or transmit actual names, phones, payment details, booking requests or order data; clearly label use of fictitious data. No real API/payment/WhatsApp/Email. Avoid collecting anything beyond demo needs; allow sample data or test input.
Pickup availability/times are simulation options, not live commitments. Summary item quantities, options, simulated total, branch and pickup preference. Clear reference-price notice.

### 6.8 Order Confirmation
Celebratory coffee-bean/cookie animation (reduced-motion fallback), Good Things Are Brewing!, explicit "Demo order — not sent to AIWA", simulated reference number, branch, pickup preference, order summary and total, back home/menu. Create transient simulated result only, do not display a real order status or delivery estimate. Handle direct navigation/missing order gracefully. Clear cart only after successful simulated checkout; no persistence of PII.

## 7. IMMERSIVE 3D HERO — APPROVED STORYBOARD

Hero is a single coherent real-time Three.js / R3F scene with five chapters, one camera rig and common artistic direction. Use WebGL 2 first; no unnecessary WebGPU migration. Begin with a short optional automatic cinematic reveal (~1–2 seconds suggested, actual timing tune), then scroll-driven scrub. On scroll back, timeline reverses naturally. Do not hijack native navigation or trap the reader. Offer skip and menu CTA from frame one. Keep meaningful text and accessible controls in DOM above/alongside canvas, not baked into the model.

One normalized scroll progress (0–1) owns the definitive scene timeline. GSAP Timeline + ScrollTrigger handles camera transforms, targeted lighting changes, object groups, opacity and DOM kinetic typography, with R3F frame updates for GPU rendering and gentle pointer/touch parallax. Avoid competing animations driving the same transform. Keep GSAP and React lifecycle cleanup; resize/recalculate scroll after layout changes. Limit pin duration; choose mobile-specific sequence and no forced motion when reduced-motion enabled.

| Scene | Scroll range | Art direction and action |
|---|---|---|
| 01 Cinematic Entrance | 0–15% | Near-black stage, yellow rim light. Hot cup slowly revealed; logo in focus, few beans and subtle steam, slow orbit + dolly in. Text reveal "Good Coffee." |
| 02 Yellow Takeover | 15–35% | Smooth transition to saturated golden yellow environment. Coffee cups and cookies float in composition, beans orbit, subtle parallax, camera pulls back and reframes. |
| 03 Coffee Experience | 35–60% | Camera pushes toward iced latte. Exploded-view choreography featuring cup, coffee, milk, ice and controlled liquid shapes, condensation, gentle rotation. Pieces regroup into product. |
| 04 Cookie Experience | 60–80% | Dark cinematic macro scene. Whole cookie transitions to two modeled halves; crumbs and chocolate pieces separate in controlled slow motion. Text "Good Cookies." |
| 05 Perfect Combination | 80–100% | Camera pulls back; coffee/cookies collect into final ad composition, yellow/black interplay, settle lighting and camera. Text "Good Coffee. Good Cookies. Good Mood." and menu/order CTA, transition to marquee. |

Transition choreography:
- Scene 1→2: gradual color/light shift and camera motion, rather than hard-cut separate full-screen clips.
- 2→3: follow iced cup, center on its visual details; controlled exploded parts.
- 3→4: follow a particle or matched visual shape into cookie macro; no uncontrolled flash.
- 4→5: pull back and reunite products; hold enough for reading/CTA.
- Pointer parallax remains additive, bounded, disabled on touch/reduced motion as appropriate. No motion sickness effects.
- One canvas plus optimized object groups; reuse materials and geometry, gate effects by active scene and capability. When fallback used, keep DOM content and interactions; poster loads immediately and optional lightweight prerender can enhance only supported users.
- Cinematic art goal: believable material response, silhouettes, scale, studio reflections, rim highlights, soft shadow, coffee/milk depth, realistic cookie normal detail, restrained bloom / DOF / vignette. Keep product readable and logo accurate. Do not overuse glow.

## 8. 3D ASSET PRODUCTION PLAN

Use original/custom geometry plus licensed reusable assets and procedural effects. Real-time fluid simulation is not required; use controllable stylized/photoreal-inspired liquid meshes, animated shader, planned keyframes or pre-baked compatible animation. Blender offline effects do not automatically transfer to Three.js. Prioritize visible quality over complexity.

### 8.1 Manifest
| Asset / suggested output | Method | Priority | Initial geometry target |
|---|---|---|---|
| hot-coffee-cup.glb | Original Blender lathe/mesh, separated lid/body/logo surface; match reference | P0 | 5–15k triangles |
| iced-coffee-cup.glb | Original Blender cup/lid, inner liquid volumes/parts, UV logo, material refinement | P0 | 10–25k |
| cookie-whole.glb | Licensed base or original sculpt, PBR, optimize | P0 | 15–35k |
| cookie-broken.glb | Custom matching two halves, interior/chunks, separate named nodes | P0 | 15–40k |
| logo texture / artwork | Supplied approved source or clearly noted reference; don't redraw official identity | P0 | texture |
| studio environment | Licensed HDRI, black/yellow world/plane, lighting rig | P0 | 1–2K HDRI initial |
| coffee-bean.glb | Licensed source or procedural bean with groove; instance repeated | P1 | 500–1.5k/bean |
| ice-cube.glb | Original bevel/deform or optimized licensed model, controllable material | P1 | 500–2k/cube |
| chocolate-chunk.glb | Original irregular beveled low-poly mesh | P1 | 300–1k |
| crumbs | Lightweight instanced mesh variants | P1 | choose by benchmark |
| coffee-splash.glb | Original custom/baked mesh, controlled transform/shape motion | P1 | benchmark |
| milk-splash.glb | Original custom/baked mesh | P1 | benchmark |
| condensation / steam | Baked normal/roughness, sparse droplets, soft procedural effects | P2 | scaled |
| decorative rings / particles / background | R3F/Three procedural | P2 | instanced |
| hero-poster.webp and optional preview.mp4 | Offline original render from verified demo scene; static fallback | P0 for fallback | compressed |

### 8.2 Candidate sources (verify actual downloaded files)
- Fervinas, Coffee Bean PBR, 1.2k triangles, CC BY: https://sketchfab.com/3d-models/coffee-bean-pbr-ac5f051f20fa4912bfe100d6ae98ef82
- texturecan, Cookie with Chocolate Chips, 14k triangles, CC BY: https://sketchfab.com/3d-models/cookie-with-chocolate-chips-e1d57f68aa7941889cc4afdb3f24a5d8
- vnouk, Chocolate chip cookie, 32.7k triangles, CC BY, optional alternative: https://sketchfab.com/3d-models/chocolate-chip-cookie-3ae99c97ea2a42f68c735c13d5a3b34c
- Sergej Majboroda, Studio Small 09, Poly Haven, CC0: https://polyhaven.com/a/studio_small_09
- dabori, Ice Cube, 36.4k triangles, CC BY, optional; optimize carefully or make simpler original cube: https://sketchfab.com/3d-models/ice-cube-9843aff0343c45ad9aa2ba671b8feda6
- CC0 generic materials: https://ambientcg.com/ and https://polyhaven.com/
- Licenses: https://polyhaven.com/license ; https://docs.ambientcg.com/license/
No need to download both cookie models if one is suitable. Do not assume source availability or exact downloaded license; inspect and record. A noncommercial or uncredited download is not automatically safe for this commercial proposal.

### 8.3 Modeling and material specifications
- Match cup silhouette and color only to actual supplied brand references; if shape/packaging unknown, make neutral concept packaging and explicitly mark it as such. Accurate readable artwork with correct UV placement and seam. Separate lids, liquid, ice, logo, cookie halves and other parts with stable semantic node names for animation.
- Keep consistent real-world scale, origins/pivots, axes, transforms, normals, UVs, face orientation. GLB geometry validated in target renderer, no unsupported Blender-only reliance. Document mesh groups and animation channels.
- Paper: matte roughness, fine normal detail; plastic: reflections/transmission where affordable; liquid: layered color/controlled material; cookie: irregular shape, baked texture, roughness/chocolate normals; beans: reusable PBR; ice: low-poly bevel, optical illusion of refraction; condensation: baked or sparse geometry (do not render thousands of distinct droplets).
- Lighting: key light, fill, yellow rim/accent, HDRI environment, soft grounding shadows. Control scene light intensities/colors with timeline; preserve mobile hierarchy. Use baked lighting or environment where appropriate.
- Cinematic effects via selective Bloom/DOF/Vignette only if improving visual readability. Optimize transparency, shadow resolution and postprocessing. Keep neutral tone mapping consistent between scenes.

### 8.4 Pipeline and output
Reference review -> original modeling / licensed import -> UV/material -> lighting preview -> bake/retopology -> GLB export -> glTF Transform -> quality/performance comparison -> browser validation -> scene integration.
- Use Blender glTF 2.0; bake procedural textures as needed. Export only needed nodes.
- GLB assets; choose Meshopt or Draco for geometry after comparing decode time/file size. Do not apply conflicting compression blindly. KTX2/Basis for GPU-efficient textures when loader/device tested.
- Target main textures ~2K, secondary 1K, particles 256–512px; mobile ~512–1024px; HDRI ~1–2K initially. Optimize based on visual tests. Prefer texture reuse and packed maps.
- Start with 2–4 MB initial 3D download budget (avoid blocking first view), 8–12 MB maximum provisional full progressive 3D assets. These are aspirational, separate from app bundle, not measured results. Reduce mobile further if necessary; calculate actual compressed transfer, decoded VRAM, draw calls, frame time and memory.
- Original .blend and downloaded archives belong in source assets, not in public served paths. Runtime only compressed validated files; avoid oversized unneeded public assets.
- Record filename, author, source, license, changes, triangle counts, textures, compressed size and scene usage in asset manifest/ASSET-CREDITS.md. Include visible attribution where license requires it. Preserve source assets privately.
- If Blender absent, prioritize inventory, install instructions, and geometry prototypes; procedural fallback is a legitimate intermediate stage but do not claim final photorealistic quality.

## 9. APPROVED TECH STACK

Core:
- Next.js App Router, React, TypeScript (strict), Tailwind CSS + custom CSS / CSS Modules / variables, Radix UI low-level accessible primitives, Lucide React.
- Three.js, @react-three/fiber, @react-three/drei, @react-three/postprocessing (as needed), WebGL 2, custom GLSL shaders as needed.
- GSAP + @gsap/react, ScrollTrigger primary; SplitText, Flip, MotionPath selectively when justified and supported. Confirm applicable licenses. CSS for small micro-interactions. Motion and Lenis optional only if distinct benefit; don't install duplicate animation systems or interfere with scroll. Prefer native scrolling initially.
- Blender offline; glTF Transform, Meshopt or Draco, KTX2/Basis. Photoshop/Figma/After Effects optional tooling; not required to run website.
- Zustand + persist, React Hook Form, Zod, next-intl, Sonner; local typed JSON/TS catalog, client-side simulation, localStorage for cart/preferences only.
- Git, GitHub, pnpm, ESLint, Prettier, Vitest, Playwright, Lighthouse, Chrome DevTools; Vercel private preview at user-approved deployment stage.
- Stable compatible versions: verify peer dependencies and current package docs (React 19 pairs with R3F 9, for example; choose versions in actual environment, not a blind latest install). Pin via lockfile, document Node/pnpm; avoid nightly releases unless explicitly approved.
- No database, API integrations, auth or payment in current release. Future alternatives after client approval: Supabase/PostgreSQL, Next.js route handlers, payment gateway such as Paymob subject to evaluation, WhatsApp Business integration, dashboard/analytics/POS; not selected/implemented now.

Architecture: keep ordinary content as server-rendered/static HTML where appropriate; use client components only for browser interactions. Dynamic import browser-only Canvas from client boundary, isolate heavy 3D bundle to homepage, lazy-load later sections; render poster/HTML immediately. No Canvas on menu/checkout unless a lightweight, optional, tested feature is warranted. Keep user input functional even if WebGL fails. Preserve hydration consistency for persisted cart and locale.

Suggested source organization (adapt to repo conventions):
    public/
      branding/ images/ models/ textures/ environments/ fallback/
    src/
      app/[locale]/ ... 8 pages
      components/{layout,home,menu,cart,checkout,experience,ui}/
      three/{scenes,models,materials,shaders,lighting,cameras}/
      animations/ hooks/ stores/ data/ types/ i18n/ styles/ lib/
    messages/{en.json,ar.json}
    assets/source/{references,blender,original-textures}/
    assets/licenses/
    docs/{ASSET-CREDITS.md,ASSET-MANIFEST.md,IMPLEMENTATION.md,QA.md}
    tests/

## 10. PERFORMANCE, ACCESSIBILITY, SECURITY AND QUALITY

- Performance tiers: full desktop targeting 60 FPS where supported; average devices 30–60 FPS aspirational; mobile adaptive resolution, fewer particles/transmissive surfaces, smaller textures. Device capability + observed performance, not only user agent. No hard-coded promise of frame rates.
- One main canvas; progressive model loading, prefetch only essential GLBs, compress assets, reuse geometry/materials, instancing, adaptive DPR capped, selective postprocessing, dispose resources safely, render on demand when static with invalidate as needed, pause when out of view or tab hidden, handle WebGL context loss gracefully.
- Fallback: pre-rendered poster displayed fast, optional short video only if really useful and muted; maintain all navigation and CTAs without WebGL. No blocking infinite loaders. Skip intro and reduce motion. Ensure scrollable document and keyboard access; do not require hover.
- Core Web Vitals targets: LCP <=2.5 s, INP <=200 ms, CLS <=0.1 (targets, not guarantees; INP field metric, use lab diagnostics and real measurements when possible). Test cold/warm loads, throttle mobile networks, monitor GPU/memory; avoid claiming unmeasured metrics.
- Responsive: 320/390/768/1024/1440+ widths; no overflow, keyboard obstructed forms, sticky CTA overlapping content, RTL mirrored layout including drawer/arrow where appropriate; AR/EN typography, focus.
- Respect asset rights and brand approval. Private staging, demo label, noindex (not a privacy mechanism; actual access controls when sharing), avoid real data collection. Do not publish publicly as official, purchase domain or share externally without user approval.
- No secrets exposed in client, no unsafe HTML injection from data, validate user inputs, use proper URLs, no real form submissions, no card inputs. Keep local storage nonpersonal and versioned.
- Functional behavior and tests matter more than superficial effects. No dead links, decorative fake interactivity, broken routes, inaccessible controls, inaccurate brand claims or fabricated content.

## 11. DELIVERY AND IMPLEMENTATION ORDER

Milestone 0 — Asset and environment audit, written decisions, package compatibility, licenses, repo safety, and mandatory autonomous installation/configuration under Section 1.1. Check the research pack, inventory actual assets, install missing tools/dependencies, verify environment and report real blockers only. Do not stop after listing commands.
Milestone 1 — Establish project shell and design tokens, localization, canonical typed catalog with 64 records, route skeletons, header/footer, demo notice, shared UI. Verify build.
Milestone 2 — 3D asset production and technical vertical slice (one branded/concept cup, lighting, one real GLB, scroll/dynamic import/fallback, mobile benchmark). Approve technical quality before adding costly effects. Produce/optimize key assets; document if a generated prototype is not final quality.
Milestone 3 — Complete five-scene hero using coherent camera choreography and art direction. Test scroll forward/back, skip, resize, reduced motion and fallback. Add rest of homepage sections and visual polish.
Milestone 4 — Functional menu, filtering/sorting, details and modifiers, cart, checkout and confirmation. Verify exact data and complete order simulation; add tests.
Milestone 5 — About, Branches, Experience, localization, authentic imagery/placeholder states, accessibility. Verify links and no real order/booking.
Milestone 6 — Polish animations, responsive behavior, optimize assets/performance. QA on Chromium, Firefox and WebKit, desktop/mobile, keyboard, RTL. Fix errors and confirm production build.
Milestone 7 — Deliver for private review: source, README, license manifest, test results and known issues. User must authorize any public or external deployment. Do not claim the website approved or ready for live commerce.

Do not skip product-view approval checkpoint if the visual assets are not adequate. Do not represent a Figma mock, image sequence or fallback-only experience as completed real-time 3D.

## 12. ACCEPTANCE CHECKLIST

- [ ] Required environment tools, compatible dependencies, browser binaries and runtime decoder resources installed/configured and verified; reproducible lockfile and setup documentation present; genuine blockers documented.
- [ ] All eight routes load directly in English and Arabic, with localized navigation, cart retained across languages.
- [ ] All 64 canonical product records and 11 categories verified against reference snapshot; variant prices and bundle modifiers accurate; historical menu prices not mixed.
- [ ] Main home sections present in order, clear CTA visible from initial hero, 3D loading does not delay ordinary navigation.
- [ ] Full five-chapter real-time 3D sequence, if assets/equipment permit; proof via actual browser rendering, forward/back scroll, no overlapping timeline controllers. Identify any stage not yet complete honestly.
- [ ] Hero poster/fallback, no-WebGL behavior, reduced motion, mobile adaptation, graceful loading and context failure.
- [ ] Search both locales, filters, price sorting, no results, product details/option/quantity validation.
- [ ] Cart quick-add/customize/edit/remove, quantities, subtotal, empty state, persistence and invalid storage handling.
- [ ] Checkout step navigation and validation, branch selection, pickup, explicitly simulated payment and confirmation. No actual orders, no PII persistence or transmission.
- [ ] Historic event, no fabricated upcoming events, simulated booking only.
- [ ] Branch directions correspond to verified location references, disputed contact/hours flagged; no fake storefronts.
- [ ] Accessible dialogs, keyboard/focus, contrast, AR/EN RTL, mobile tap targets and reduced-motion.
- [ ] Build, typecheck, lint, unit tests and browser E2E tests pass (or documented precise blockers). Test reference cart example Spanish Latte 110 × 1 + Double Chocolate Cookie 63 × 1 = 173 EGP; variants and bundle additions as applicable.
- [ ] Verify 320–1440+ layouts, cold-load/slow mobile and GPU profile. Report measured transfer sizes, frame timings and limitations; no unsupported performance claims.
- [ ] Code, documentation, attribution and rights records complete; no unnecessary packages, source files in served dirs, secrets, real integrations, or dead UI.
- [ ] Private demo clearly distinguished from official website; no publication or domain without user approval.

## 13. EXPECTED CODEX OUTPUTS

At first response: concise audit of actual files/environment, selected resource names and licenses, missing items/decisions, then execute mandatory environment bootstrap and installation per Section 1.1. Do not merely propose installation commands or wait for routine install permission. Only ask the user for genuinely blocked downloads or decisions that need their direct action; prefer compatible installed tools and simple original geometry over random extra dependencies.
At implementation milestones: explain what changed, test results, screenshots or visual review where possible, known limitations and next steps. Work in a clean, reproducible fashion. If you can inspect screenshots, check every critical page and mobile/RTL layout before claiming quality.
At final handoff: README with local setup commands, requirements, asset import/build/optimization instructions, route map, public demo constraints, test commands/results; ASSET-MANIFEST + CREDITS; verified file structure, package lockfile; QA report with actual tests and performance measurements; concise demo presentation path. Suggest a private Vercel workflow, do not deploy or expose assets without explicit authorization.

Keep the user's existing workflow: Codex locally -> GitHub -> private Vercel preview when approved. Do not modify their Parmejano website or existing unrelated projects. Treat this as a new project with its own identity.

## 14. OFFICIAL TECHNICAL REFERENCE LINKS

- Next.js: https://nextjs.org/docs/app/guides/lazy-loading
- R3F install/compatibility: https://r3f.docs.pmnd.rs/getting-started/installation
- R3F performance: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- Drei useGLTF: https://drei.docs.pmnd.rs/loaders/gltf-use-gltf
- Three.js: https://threejs.org/docs/pages/WebGLRenderer
- React Postprocessing: https://react-postprocessing.docs.pmnd.rs/introduction
- GSAP ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- GSAP React: https://github.com/greensock/react
- Blender glTF: https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html
- glTF Transform: https://gltf-transform.dev/
- Zustand Persist: https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data
- next-intl: https://next-intl.dev/docs/getting-started/app-router
- Playwright: https://playwright.dev/docs/intro
- Vercel Next.js: https://vercel.com/docs/frameworks/full-stack/nextjs
- Web Vitals: https://web.dev/articles/vitals

END OF MASTER PROMPT
