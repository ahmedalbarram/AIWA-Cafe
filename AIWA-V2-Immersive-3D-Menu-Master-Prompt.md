# AIWA CAFÉ V2 — IMMERSIVE 3D MENU EXPERIENCE
## Complete Master Prompt — Premium Interactive Product Showroom Upgrade

**Scope:** Existing AIWA Café project, menu catalog only.  
**Owner / project creator:** Ahmed Elbarram  
**Target coding agents:** Codex, Antigravity, or another capable coding agent operating on the same local repository.

Live reference: https://aiwa-cafe.pages.dev/en  
Repository: https://github.com/ahmedalbarram/AIWA-Cafe.git

This is the single consolidated, authoritative implementation brief for this upgrade. It replaces any earlier proposed execution plan for the menu upgrade. Do not rebuild the original AIWA project. Do not depend on previous conversations.

---

# 01 — Mission and non-negotiable scope

Act as a senior creative developer, real-time 3D engineer, technical artist, UI/UX and motion designer, and QA engineer. Transform the existing catalog of 64 products in 11 categories into a premium, cinematic, interactive real-time 3D product showroom.

The target is the catalog BELOW the existing Menu Hero, reached through Explore Menu / the menu route. The existing Menu Hero must remain intact.

- Do NOT recreate the website from scratch or replace the framework.
- Do NOT modify the existing Menu Hero: preserve its 3D scene, layout, typography, animation, content, interactions, and skip-to-catalog destination. Verify the unchanged behavior.
- Do NOT redesign the Home page, About, Branches, Mood, Cup Studio, Gift Cards, Experience, footer, or unrelated functionality. Only change shared code when essential to this upgrade and verify all consumers.
- Preserve the existing AIWA brand identity, palette, typography, spacing conventions, localization and design system.
- Preserve all 64 catalog products, 11 categories, original stable product IDs, localized names, descriptions, reference prices, options and quantity semantics.
- Preserve search, filters, category deep links, existing product detail interactions, shopping bag, cart persistence, checkout simulation, branch selection, and current disclaimers.
- Preserve existing Arabic/English language behavior, RTL/LTR, user preferences, keyboard navigation, and accessible controls.
- Do not introduce unverified prices, ingredients, allergens, recipes, offers, nutrition, or availability. Use the existing dataset as the single source of truth.
- Preserve the unofficial demonstration status. No live ordering, payments, external notifications or new customer-data collection.
- Use original or properly licensed assets. Respect existing credit requirements. Do not copy another website's proprietary interface.
- Do not push, publish, or deploy automatically. Do not overwrite unrelated user changes. No paid assets or accounts without approval.
- Follow the mandatory six-stage small-step and Markdown handoff protocol in section 12. Read it BEFORE changing any code.

Begin by auditing the actual repository, not by assuming the deployed version exactly matches local files. Record current git status, package manager, dependencies, routes, data schema, 3D assets, source art, existing tests and local preview baseline. If the catalog count has changed locally, preserve the actual data and document the discrepancy rather than deleting or inventing items.

# 02 — Hybrid Creative Direction

**AIWA V2 — Immersive 3D Menu Experience**

Combine the following creative influences (approximate emphasis, not literal screen quotas):
- 45% Premium 3D Product Gallery.
- 35% Cinematic Category Experience.
- 20% Interactive 3D Showroom.

The menu should feel like a digital product exhibition, not a generic e-commerce grid with CSS tilt. Integrate the visual experience with the actual shopping workflow. The user must recognize products, see prices, find desired items quickly, and order without being forced to watch long animations.

Art direction: AIWA yellow/gold, near-black, warm cream, coffee-brown; use the existing exact color tokens and type system. Tasteful cinematic light, controlled reflections, realistic product silhouettes, restrained floating props and tactile materials. Build a unified visual language, not 11 unrelated templates. Avoid cheap plastic shading, oversaturated gradients, crowded labels, exaggerated camera movement, endless particle effects, and unnecessary filler badges.

The default on capable devices should be genuinely interactive real-time 3D. High-quality static renders are an accessibility and performance alternative, not a substitute for the primary experience.

# 03 — Catalog architecture and user journey

Immediately after the existing, unchanged Menu Hero:
1. Seamless entrance into the catalog.
2. Interactive 3D-inspired category navigation and search.
3. Category-specific environmental transition.
4. Primary interactive product exhibition, with product labels, price and purchase actions.
5. Cinematic Product Focus Mode.
6. Successful add-to-bag motion and browsing continuity.
7. Quick Menu View alternative, accessible from the main catalog controls.

Keep global navigation, header, footer, search, cart integration, demo disclosure and existing category anchor. Preserve deep-link behavior: use the URL and catalog state as the canonical source rather than creating conflicting filters. All products must be discoverable, not merely a hand-picked subset.

Desktop: coherent 3–5 visible product positions depending on viewport, prominent central product, adjacent products visible, catalog controls and readable HTML details. Mobile: one main product, optional adjacent preview, touch-friendly controls and native vertical scrolling. Tablet: adapt visible positions to actual width. Quick View must always be discoverable.

# 04 — Detailed 3D Storyboard

## Scene 01 — Enter the Menu

When scrolling past the existing Menu Hero, reveal a premium exhibition environment; do not change the Hero itself.
- Stagger entrance of currently visible product positions with depth, Z-axis translation, subtle rotation, scale and opacity.
- Use gentle studio lighting, contact shadows, and limited category-themed floating props.
- Camera settles into the neutral showroom position; avoid sudden or aggressive camera changes.
- Target 700–1,200 ms, but allow input immediately and skip/reduce motion when appropriate.
- The catalog anchor and direct category links must work even if the entrance is skipped.
- No forced pinning, mandatory introduction, or scroll hijack.

## Scene 02 — 3D Category Navigation

Transform filters into an elegant horizontal category rail or compact exhibition-style navigation. Keep the All option and all 11 actual categories from the source dataset.
- Each category: representative miniature 3D asset or optimized Blender render, localized label, matching count, clear active state.
- Desktop: tasteful depth and hover/focus feedback; mobile: swipeable rail with buttons and compact filter alternative.
- Category controls are semantic HTML controls, with keyboard focus, selected state, screen-reader labels and accessible alternatives.
- Do not render 11 independent WebGL canvases for miniature icons.
- Preserve actual naming, filter logic, search state and existing URL/deep links.
- On selection, outgoing products move backward/fade, environment accent shifts, incoming products enter with staggered depth.
- Target 450–850 ms for a category transition. Rapid switching cancels obsolete transitions; latest selection always wins. No stale product or cart data.

## Scene 03 — Cinematic Category Environments

Map the actual 11 categories to reusable lighting/environment presets. Confirm names and membership from actual data; the descriptions below are art directions, not invented categories.

| Product family | Treatment |
|---|---|
| Hot coffee / hot drinks | Warm cream and coffee-brown environment, golden key light, subtle steam and coffee beans. |
| Cold coffee / iced drinks | Cooler reflections balanced with brand colors, controlled ice and condensation effects. |
| Cookies / desserts | Warm soft studio light, chocolate-inspired surfaces, restrained crumbs or chocolate pieces. |
| Fresh juices / fruit drinks | Fresh color accents, clean glass and liquid materials, verified or generic decorative fruit motifs. |
| Mojitos / refreshing drinks | Ice and refreshing liquid-inspired highlights; mint/fruit accents only where appropriate. |
| Frappe / milkshake | Creamy drink materials, cold reflections, restrained movement. |
| Bakery / light bites | Warm cream, soft directional light, baked textures and modest decorative details. |
| Other catalog families | Appropriate recognizable model and coherent brand environment; never force an inaccurate beverage representation. |

Blend environment color, light intensity, shadows and props safely. Avoid loading a heavy new HDRI on each selection; use cached or shared lighting and color changes. Decorative props are illustrative, not a promise about ingredients.

## Scene 04 — Interactive 3D Product Exhibition

The primary catalog experience is a shared, real-time showroom with multiple visible products arranged in a spatial composition.
- 3–5 positions on desktop; selected product larger or closer to camera; adjacent products still readable.
- One principal product on mobile; show adjacent preview when space allows.
- Minimal virtual platforms or floating displays, grounded contact shadows, controlled surface reflections, subtle ambient float and parallax.
- Navigate previous/next, drag/swipe, keyboard, direct selection, visible count or index. Provide a way to jump directly to any matching product without traversing every item in order.
- Use readable, accessible HTML labels for names, reference prices, available actions and state. Keep labels stable, avoid collisions or covering 3D objects.
- Handle empty category/search results, one-item categories, many results, end-of-list behavior, resizing and quick switching.
- Show all 64 existing products through the catalog, using viewport/windowed loading. Do not reduce the list to 3–5 products total.
- Provide clearly labeled product details and add-to-bag actions; selecting a card or product opens Focus Mode, not an accidental purchase.
- Native vertical scroll and normal navigation remain available.

## Scene 05 — Product Hover and Selection

On pointer devices, a hovered product subtly moves forward, rotates slightly and receives a focused light/shadow treatment; adjacent products become less prominent. Animate the product information reveal without moving primary purchase controls unpredictably.
- Target 150–300 ms for micro-interactions.
- Touch and keyboard have an equivalent selection action; hover is never required.
- Do not continuously move the camera in response to minor pointer movement.
- Prevent conflicts with dragging and user orbit.

## Scene 06 — Cinematic Product Focus Mode

Selecting a product transitions from the gallery to a larger central stage. The selected product moves forward; adjacent products fade or move back. Camera moves smoothly toward the product with focused lighting. Suggested duration 600–1,000 ms, interruptible.

Desktop: split layout, 3D product on one side and a clear HTML information panel on the other. Mobile: responsive stage and information panel or accessible bottom sheet.

Controls and information:
- Rotate model up to 360 degrees when live geometry is provided.
- Safe bounded zoom, reset view, visible interaction hints.
- Existing product name, description, reference price and applicable options.
- Quantity control and the existing Add to Bag action.
- Accessible close/back, Escape, focus-management and restore.
- Optional exploded components only if suitable models and verified data exist. Do not claim illustrative component layers are official recipes; do not invent unknown ingredients or allergens.
- Where a live model cannot load, show a relevant static poster and all ordering controls. Record missing live asset coverage in the manifest.

Manual orbit takes camera ownership while active; cinematic controller pauses or yields. No conflicting camera controllers, clipping, extreme zoom or disorienting spins.

## Scene 07 — Add to Bag

After the existing cart state successfully adds the selected product and quantity:
- Animate a lightweight product representation toward the global bag icon, or a restrained equivalent when it is outside the viewport.
- Update bag counter from actual store state and show localized success feedback.
- Keep interaction short (approximately 250–500 ms) and accessible; reduced-motion mode uses immediate confirmation.
- Ensure quantity and product options are correct; no duplicate addition from animation callbacks.
- No animation may claim success when cart update fails.
- Preserve local persistence, existing bag contents and checkout simulation.

## Scene 08 — Browsing Continuity

When closing Focus Mode or switching view:
- Restore catalog position, category, search and filters, selected item where applicable, scroll and focus.
- Restore appropriate gallery camera state.
- Keep cart state unchanged.
- Support browser back/forward and direct links without unexpected resets.
- Avoid a full page reload.
- Cleanly handle navigation away during any animation.

# 05 — All 64 products: 3D asset production strategy

Create a typed Product Visual Registry covering every actual stable product ID. Do not duplicate the product catalog or create a second source of truth for prices, names and categories.

Each visual entry should specify as applicable:
- Product ID and model family.
- Asset file, reusable mesh/geometry, material variant and visible beverage appearance.
- Cup/vessel type, visual color, supported features and illustrative/verified status.
- Camera framing and target, scale, environmental preset.
- Static poster/fallback, LOD or quality options.
- Source/provenance, license, usage restrictions and attribution.
- Coverage state: live 3D, shared live variant, static fallback, missing.

Inspect existing AIWA GLBs, Blender files, production scripts, cup/cookie/bean assets, HDRIs, materials and current product renders. Reuse good assets and preserve existing runtime paths/credits. Create additional original model families when needed:
- Hot takeaway cups and ceramic espresso, cappuccino and latte cups.
- Iced tumblers, juice/mojito glasses, frappe and milkshake vessels.
- Multiple recognizable cookie surface/color variants.
- Croissants, bakery and suitable sandwich/light-bite meshes.
- Other distinct families required by the actual catalog.

Use reusable base geometry and differentiated materials, textures, silhouettes and verified visual details. Do not make every item look like the same generic cup. Represent models as concept visuals unless approved by the brand. If exact visual references are unavailable, use plausible original illustrative models rather than claiming product accuracy.

Production pipeline:
1. Inventory existing source files and runtime outputs; do not alter them destructively.
2. Produce new assets with reproducible Blender/Python scripts and recorded tool version/commands.
3. Use physically plausible materials: paper/kraft, ceramic glaze, liquid, glass, chocolate/crumb surfaces and baked materials. Use correct color space, reasonable roughness, lighting and texture scale.
4. Export optimized glTF/GLB, preserve necessary names/material variants, verify loading in browser. Compress with compatible tooling only after validating render and selection.
5. Generate posters/thumbs with consistent camera, lighting and product framing. Reuse for Quick View and fallback.
6. Keep heavy source models and raw textures outside runtime public assets where practical; document reproduction paths.
7. Record actual file sizes, mesh counts, license/source and visual coverage in the asset manifest.

Aim for live 3D coverage for all 64 products using reusable variants. If genuinely blocked, keep every product functional, identify precise missing coverage and document remediation. Do not claim complete live coverage if any item is static only. No downloading paid/unlicensed models or protected music; preserve existing sound behavior without introducing music.

# 06 — Camera, animation and interaction architecture

Implement a dedicated showroom camera controller with explicit modes: entrance, gallery, navigating, category transition, focus transition, manual orbit, reset, return. Use a single authoritative controller at any moment.

- Use Three.js, React Three Fiber, Drei, GSAP/ScrollTrigger or existing equivalent tools; verify compatibility with existing architecture.
- Smooth interpolation, carefully chosen focal length and product-specific framing, stable target and consistent easing.
- Implement Z-depth/staggered entrances, camera dolly and controlled rotation, material/light transition, floating motion, category particles, focus and add-to-bag micro-interactions.
- Cancel and clean timelines on new selection, route changes, resize and unmount. Avoid multiple active ScrollTriggers and memory leaks.
- Separate animation state from catalog and cart data. Do not set React state on every frame.
- Keep only active/nearby products in the live scene; manage loading and error states.
- Pause continuous rendering offscreen, when tab is hidden, and when not needed. Avoid interfering with the existing Menu Hero.
- Respect reduced motion and user settings. No forced camera travel for search or ordering.
- Ensure Arabic direction is appropriate for controls and semantic previous/next behavior; do not mirror 3D models or brand logo.

# 07 — Filtering, search and Quick Menu

Preserve all existing data and functional selection behavior, including All, actual 11 category filters, all 64 product IDs, search, deep links, product details, existing price/quantity logic and shopping bag.

Introduce a clear, localized mode switch:
- **Immersive 3D View**
- **Quick Menu View**

The Immersive View is the default experience on capable devices; choose a usable lightweight or Quick View fallback when WebGL is unavailable or performance is inadequate. Allow the user to choose Quick View at any time. Persist preference only if consistent with current application preferences.

The Quick Menu uses the existing fast, practical product grid/list as an alternate path, styled consistently with AIWA. It must retain all filtering, ordering and detail functions. Both modes read the same data and store. Switching does not clear search, category, cart or current selection unnecessarily.

Support deep-linked category URLs, actual filter counts, inconsistent/invalid category values, filtered results, clear search, no results and accessible keyboard navigation. Filter logic must complete independently of animation. Provide immediate visual state and loading indications if models take time.

# 08 — Performance and 3D engineering

Never mount 64 independent WebGL canvases, or fetch all heavy models when the page first loads. Use a single shared renderer/canvas for the active catalog showroom; preserve the separate existing Hero implementation and suspend offscreen rendering as feasible without changing its appearance/behavior.

- Lazy-load showroom code and active/adjacent assets. Preload only likely next models within a measured budget.
- Reuse materials, geometry and HDRI/light presets; instance decorative props where helpful.
- Use optimized geometry, glTF compression where compatible, compressed/bounded textures, appropriate DPR and quality tiers.
- Limit shadows, transparent layers, reflections and postprocessing. Avoid expensive per-frame object allocation.
- Clean up unused GPU resources, event listeners and timelines. Handle context loss and failed assets.
- Provide loading placeholder, meaningful poster fallback, reduced-motion and keyboard accessible equivalent.
- Use adaptive quality and verify actual device behavior, not user-agent guesses alone.

Quality tiers:
| High | Medium | Low / fallback |
|---|---|---|
| Live 3D, selected dynamic effects, tasteful particles and shadows | Optimized geometry, reduced DPR, simplified shadows/effects | Lightweight live assets where practical or posters/Quick Menu, all content and ordering functional |

Establish a baseline for current page load and runtime performance during Stage 1. Measure incremental network transfer, model/texture sizes, CPU/GPU responsiveness, renderer count, console errors and practical mobile responsiveness. Record methodology and actual findings. Avoid arbitrary FPS claims. Optimize against baseline; don't hide regression by removing essential functionality.

# 09 — Installation, technology and environment

Inspect package.json, lockfile, existing framework, 3D and animation libraries, test setup, Git status and Blender installation before changes.

Potential dependencies: Three.js, React Three Fiber, Drei, GSAP, ScrollTrigger, existing glTF tooling, GLSL where genuinely useful, Blender/Python. Reuse currently installed compatible libraries and keep the existing framework. Install missing required dependencies yourself via the project's actual package manager, record versions and update the lockfile. Avoid unnecessary global packages and incompatible upgrades.

Find Blender through PATH or installed Windows paths; allow BLENDER_PATH override if needed. Use reproducible background scripts, preserve existing assets, and record actual commands. Download only necessary authorized assets from original reliable sources and record license, attribution, source URL and outputs. No paid resources, elevated installation, untrusted scripts or system-security changes without approval. If blocked, document the issue and alternate path.

Do not require the owner to manually perform ordinary npm installation or routine asset organization. Ask only for genuine missing authorizations, credentials, environment blockers or required visual decisions.

# 10 — Responsive design, accessibility and visual quality

Keep the current AIWA palette and typography. Match existing header/footer and interface conventions. Avoid redesigning the original Hero. Use generous but functional spacing, coherent lighting, product-scale consistency, realistic materials and precise timing. Provide controls that remain visible and usable rather than hiding behind animation.

- Desktop, tablet, mobile (at least 320, 390, 768, 1024, 1440 px representative viewport widths).
- Test English and Arabic, correct RTL ordering and Arabic text shaping, long localized names and prices without truncating essential details.
- Semantic labels, visible focus, keyboard navigation, screen-reader information, appropriate contrast, accessible dialog behavior, Escape and focus restoration.
- Touch interactions must coexist with vertical page scrolling. Avoid invisible targets, hover-only controls and tiny buttons.
- Reduced motion disables nonessential movement; static/Quick View supports every purchase action.
- Test load/empty/error states, WebGL unavailable, product asset failure and navigation during transitions.
- Keep actual product information, reference price and demo notices legible. No fabricated claims of official authorization.

# 11 — Verification and acceptance criteria

Baseline the existing /en/menu and /ar/menu (or actual localized routes), current Hero, catalog counts, filter behavior, current cart persistence and affected related routes before coding.

Final requirements:
- Coverage check for 64 actual product IDs and 11 category filters; all remain searchable, selectable and orderable.
- Every visual-registry entry has a valid model or documented poster fallback; test live model loading and actual model variants. Report live versus fallback counts.
- Confirm all category transitions, rapid switching, search/filter combination, direct links and browser navigation.
- Confirm gallery drag/swipe/keyboard/next/previous/direct selection, item count, focus entry/close, rotation/zoom/reset, quantity and correct cart state.
- Test Add to Bag, repeated selection, cart persistence, current checkout simulation, Quick View and switching modes.
- Compare before/after screenshots of the Menu Hero, ensure no changes to its appearance and behavior. Verify Home, Mood, Cup Studio, Gifts, About, Branches, Experience, global navigation and shared functionality remain intact.
- Test both locales, desktop and mobile, reduced motion, disabled WebGL, asset failure, keyboard and screen-reader semantics.
- Run actual project scripts for lint, typecheck if configured, unit tests, browser/E2E tests, production build and relevant regression suites. Add tests for visual registry, filter state, mode switching, selection, cart integration and animation cancellation.
- Inspect rendered screenshots, not just successful build. Test Chromium, Firefox and WebKit when available; explicitly report anything not tested. Distinguish simulated dimensions from real device testing.
- Record console logs/errors and measured performance compared with baseline, asset sizes and any limits. Fix relevant failures; do not silently ignore or claim skipped tests passed.
- No automatic deployment. Deliver runnable local preview, screenshots, before/after comparison, asset coverage and credits, QA findings, and exact next action.

# 12 — Mandatory six-stage execution and multi-model handoff

Do not attempt the entire upgrade in one response or implementation cycle. Follow SIX main stages and execute short, independently verifiable steps inside them. Avoid unnecessarily subdividing routine work into dozens of micro-tasks; split a step if it becomes too large to finish safely within the available session. Continue ordinary implementation without waiting for approval after every step. Keep all upgrade documentation separate from prior AIWA documentation.

## 12.1 Create documentation before any code or installation

    docs/
    └── AIWA-V2/
        ├── HANDOFF.md
        ├── IMPLEMENTATION-PLAN.md
        ├── PROGRESS.md
        ├── QA.md
        ├── ASSET-MANIFEST.md
        └── checkpoints/
            ├── STEP-001.md
            ├── STEP-002.md
            └── ...

Create these files at the beginning, even if inspection is blocked. HANDOFF.md is the single latest resume pointer. Preserve all existing AIWA files and documentation.

## 12.2 Six main stages

| Stage | Scope | Verification / acceptance |
|---|---|---|
| 1 — Existing System & Asset Audit | Inspect repository, catalog/filter/search/store/localization, existing Menu Hero, 3D assets and tooling. Create docs, baseline commands and screenshots. | Initial checkpoint and actual paths; inventory counts and unchanged baseline; compatibility plan; identify blockers. |
| 2 — High-Quality 3D Creative Prototype | Create a prototype in the catalog area for one hot drink, one cold drink and one cookie. Test showroom arrangement, camera and category transition, lighting/material quality, labels and layout. | Real rendered desktop and mobile screenshots; working 3D controls and preserved Hero. Mandatory visual review gate: pause for owner approval before scaling to 64. |
| 3 — Complete 64-Product Visual Registry & Asset Production | Build typed registry, reuse existing models, generate additional model families/variants/posters in manageable batches. Verify source, credits and media integrity. | Complete catalog ID mapping; report exact live and fallback coverage; inspect actual GLBs/renders and record size, licensing and rebuild commands. |
| 4 — Immersive 3D Showroom, Category Filtering & Camera Animations | Integrate complete catalog, semantic category rail, search, filter and deep-link state, camera modes, category environments and shared live renderer. | All categories/products discoverable; rapid transitions work; responsive initial layout and correct filtering; no regression to existing Hero. |
| 5 — Product Focus Mode, Cart Integration, Responsive Design & Localization | Implement focus/close/rotate/zoom/reset, quantity and options, successful add-to-bag animation, Quick Menu, mobile, AR/EN, keyboard and reduced motion. | Actual accessible product and cart flows in both views and locales; state restoration; mobile/desktop tests and screenshots; fallbacks work. |
| 6 — Performance Optimization, Regression Testing & Final QA | Measure and optimize assets/runtime, fix defects, perform final acceptance checks from section 11, deliver preview and report. | Actual lint/test/build results, screenshots, coverage and performance report, no unrelated regressions; no auto-deploy. Mark outstanding issues honestly. |

Suggested small execution slices: Stage 1 initial inspection/baseline; Stage 2 scene shell then three-product creative prototype; Stage 3 registry then one manageable model-family batch at a time; Stage 4 category rail/state then gallery/camera then transitions; Stage 5 focus interactions then cart then responsive/Quick View; Stage 6 profile/optimize then QA and documentation. Treat these as a practical starting breakdown, not a rigid mandated number of steps. Assign increasing checkpoint IDs starting at STEP-001 and record exact scope in IMPLEMENTATION-PLAN.md. If a portion requires further subdivision, document the added steps. Never use a checkpoint merely as a promise to complete work later.

## 12.3 Required protocol for EVERY implementation step

1. Read this prompt, HANDOFF.md, implementation plan, latest relevant checkpoints and actual source. Inspect working tree, user changes and prerequisites. If first run, create the initial documentation.
2. Before any substantial change or long command, update HANDOFF.md with IN_PROGRESS status, current stage, step ID, exact intended scope, acceptance test and what is safe to resume.
3. Implement one coherent small slice. Save source/asset changes to disk frequently. Preserve unrelated work. Use permitted routine installations, record versions and commands. Do not rely on in-memory state.
4. Run relevant verification/test commands and inspect actual visual output for UI/3D changes. Save available screenshots to documented paths. Record exact outcomes, not merely intentions.
5. Create a NEW Markdown checkpoint (STEP-001.md, STEP-002.md, etc.). Update HANDOFF.md, PROGRESS.md, IMPLEMENTATION-PLAN.md, QA.md and ASSET-MANIFEST.md as applicable. Use actual relative paths. Retain earlier reports; never overwrite a completed checkpoint. If retrying partial work, create a new checkpoint referencing the earlier attempt.
6. If local Git committing is appropriate and authorized, create a small commit for verified changes; otherwise record working-tree paths and status. Never push automatically, stage secrets, or overwrite unrelated changes.
7. Verify the new documents are saved and consistent. Only then continue.

Status values: VERIFIED, PARTIAL, BLOCKED, FAILED, NOT_STARTED, IN_PROGRESS. VERIFIED requires passing relevant acceptance checks. A failed, skipped or not-run test is never reported as passed.

If token/session/quota limits, a timeout, error or interruption are approaching, do not start a long new action. Save the actual partial work, record the unfinished command/asset state and exact recovery step, create a partial checkpoint and update HANDOFF.md immediately. Keep documents current throughout longer steps so an unexpected interruption loses as little progress as possible. Do not assume an agent can anticipate an abrupt quota cutoff; persist before and during long tasks.

Pause only for:
- The mandatory Stage 2 visual review gate (do not expand the visual direction to all products until approved).
- Critical technical blocker, missing credentials, required permission, destructive change, paid tool/asset, material change to approved creative direction, or conflicting requirements.
- Explicit user review request, user stop, or the final delivery review.
- No deployment or publication without explicit owner approval.

## 12.4 Markdown checkpoint template

    # STEP-### — short objective
    - Date and timezone:
    - Stage:
    - Status:
    - Agent/tool (if known):
    - Prior checkpoint and prerequisite:
    - Objective and acceptance criteria:
    - Work actually completed:
    - Files created or modified (exact relative paths):
    - Dependencies installed/changed and versions:
    - 3D assets generated or updated:
    - Commands executed and exit results:
    - Tests passed / failed / not run:
    - Local preview and evidence / screenshot paths:
    - Known issues, blockers and assumptions:
    - Remaining work in this step:
    - Exact next step and first command/action:
    - Relevant git commit or working-tree status:
    - Recovery instructions if interrupted:

## 12.5 HANDOFF.md template (always overwrite with the latest accurate state)

    # AIWA V2 — Latest Handoff
    Last updated:
    Current stage / step and status:
    Last verified checkpoint:
    Current unfinished checkpoint:
    Repository / branch / working-tree status:
    Master prompt relative path:
    Existing framework and package manager:
    Environment / tool versions / Blender path:
    Local preview URL and run commands:
    What is functioning now:
    Verified completed steps (links):
    In-progress work and exact files:
    Remaining stages:
    Current catalog / live model / fallback coverage:
    Latest test results and screenshots:
    Asset manifest and rebuild commands:
    Blockers, risks, known defects and not-run tests:
    Visual gate approval status:
    Next exact small step and acceptance check:
    First action to resume:
    Do not repeat:
    No automatic deploy; Hero and unrelated features preserved:

Never put secrets, tokens or private customer data in Markdown reports, logs, screenshots, Git or asset manifests. Use placeholders and secure environment variables where appropriate.

## 12.6 Switching coding agents

The next model may know nothing about this chat. On a new session or takeover, read the master prompt, docs/AIWA-V2/HANDOFF.md, IMPLEMENTATION-PLAN.md, PROGRESS.md, latest checkpoint(s), QA.md and ASSET-MANIFEST.md. Inspect actual code, asset paths and git status. Reconcile stale records rather than trusting claims blindly. Verify the relevant previous acceptance check, continue from the first unfinished step and do not restart or duplicate verified work. Preserve visual gate approval state. If transferring between machines, transfer the actual project files, source assets and docs; reinstall dependencies reproducibly rather than copying node_modules.

# 13 — Delivery and starting instruction

Begin at Stage 1, Step 001: inspect the existing repository and create the documentation structure before changing application code. Run local setup yourself within available permissions, use existing data/assets and preserve the existing Menu Hero.

At Stage 2, stop at the visual gate and present the three-product prototype screenshots, local preview, comparison and honest limitations for the owner's review. After approval, continue the remaining stages in small, documented steps.

Final delivery must include:
- Local preview URL and exact run/build commands.
- Completed and remaining stages with linked checkpoint reports.
- Screenshots of the immersive catalog, category switching, focus view and mobile/RTL; before/after existing Hero comparison.
- Coverage report for all 64 products and 11 categories, with actual live 3D and fallback counts.
- Verified functional tests, browser/device and accessibility results, performance measurements and known limitations.
- Dependency changes, asset credits, source/rebuild instructions and unresolved blockers.
- Latest docs/AIWA-V2/HANDOFF.md and clear next action.

Do not automatically deploy. The existing AIWA website must remain operational, the original Menu Hero must remain untouched, and the new catalog should be visually distinctive, genuinely interactive, accessible, and commercially practical.

END OF MASTER PROMPT.
