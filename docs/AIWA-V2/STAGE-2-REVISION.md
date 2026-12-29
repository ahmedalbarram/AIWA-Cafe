# AIWA V2 — FULL-SCREEN CINEMATIC 3D MENU EXPERIENCE
## Mandatory Creative Direction Revision — Stage 2

The current Stage 2 prototype is technically promising but its visual direction is not approved yet.

Preserve the existing technical implementation, reusable 3D assets, catalog data, camera systems, shopping bag integration, localization, and verified functionality wherever possible.

Revise the creative direction before proceeding to Stage 3.

The new objective is to create a premium, full-screen, scroll-driven cinematic product experience combined with advanced 3D product storytelling inspired by high-end commercial product advertising.

## 1. STRICT PROJECT SCOPE

- Work inside the existing AIWA Café project.
- Do not rebuild the project from scratch.
- Do not change the existing Menu Hero, its 3D scene, animation, design, layout, or content.
- Only upgrade the product catalog section located below the existing Menu Hero.
- Preserve all 64 products and all 11 categories.
- Preserve existing prices, filters, search, product IDs, shopping bag, checkout functionality, and localization.
- Preserve all unrelated website pages and features.
- Do not automatically deploy or publish changes.

## 2. NEW CREATIVE DIRECTION

I do NOT want:

- A conventional product grid.
- A small embedded 3D gallery.
- A click-driven product carousel.
- Traditional product cards containing rotating 3D objects.
- Products that simply float or rotate without meaningful cinematic storytelling.

Instead, create:

**AIWA Infinite 3D Menu — Cinematic Product Storytelling Experience**

Every product should feel like its own premium interactive 3D commercial, connected to the next product through continuous scroll-driven transitions.

The entire experience must remain consistent with AIWA's existing yellow, black, cream, and coffee-inspired visual identity.

## 3. FULL-SCREEN IMMERSIVE ENTRANCE

Immediately after the user scrolls beyond the existing Menu Hero:

- Seamlessly expand the catalog into a full-viewport cinematic experience.
- Occupy approximately 100dvh of available viewport space.
- Transition from the traditional website layout into an immersive 3D environment.
- Introduce cinematic depth, lighting, shadows, and animated environmental elements.
- Use camera dolly movement to create the feeling of entering the scene.
- Introduce the first product through a meaningful animated sequence.

Use GSAP ScrollTrigger and viewport pinning where appropriate.

Do not invoke the browser fullscreen API or trap the user's scrolling.

Provide an accessible exit, skip option, and Quick Menu View.

## 4. CONTINUOUS SCROLL-DRIVEN EXPERIENCE

Scrolling must be the primary method of discovering products.

The user must not need to repeatedly click buttons to reveal the next product.

As the user scrolls:

- Products enter from different positions and depths.
- Physical-looking product animations progressively unfold.
- The camera follows cinematic paths.
- Product information appears through animated typography.
- Environmental colors and lighting evolve.
- Current products transition out while the next products enter seamlessly.

Use continuous, reversible transitions rather than disconnected slides.

All important animations must be synchronized with normalized scroll progress.

Reverse scrolling must naturally reverse the animation sequence.

Hover, drag, keyboard navigation, direct selection, and previous/next controls are supplementary interaction methods.

## 5. ADVANCED CINEMATIC PRODUCT STORYTELLING

Products must be the main subjects of the animation.

Every product should have an introduction, a transformation or assembly sequence, a cinematic final presentation, and a transition to the next product.

### A. Hot Coffee Experience

Create sequences featuring:

- Floating roasted coffee beans.
- Cinematic cup entrance.
- Coffee pouring into the cup.
- Milk pouring and blending where appropriate.
- Controlled liquid motion.
- Steam effects.
- Macro camera shots.
- Realistic ceramic and paper materials.
- Final assembled product presentation.

The sequence should communicate the atmosphere of coffee preparation without presenting unverified recipes as factual.

### B. Iced Coffee, Frappe & Milkshake Experience

Create sequences featuring:

- Floating and falling ice cubes where appropriate.
- Animated beverage pouring.
- Liquid layering and blending.
- Condensation on glass surfaces.
- Controlled liquid splash effects.
- Cinematic close-up shots.
- Cold studio lighting and realistic reflections.
- Final product presentation.

Use distinct visual configurations appropriate to each product family.

### C. Cookies & Desserts Experience

Create sequences featuring:

- Cinematic cookie entrance.
- Controlled cookie splitting or breaking.
- Separated cookie pieces.
- Floating crumbs.
- Chocolate chunks where appropriate.
- Macro camera movements revealing texture.
- Reversible separation and reassembly.
- Final product presentation.

The cookie should feel like a realistic product in a premium food commercial, not a generic rotating mesh.

### D. Fresh Juices & Mojitos Experience

Create sequences featuring:

- Floating fruit elements where appropriate.
- Fruit separation or slicing animations.
- Animated liquid pouring.
- Controlled splash effects.
- Falling ice cubes.
- Fresh environmental accents.
- Realistic glass and liquid materials.

Do not invent ingredients that are not supported by existing product information.

### E. Bakery & Light Bites Experience

Create sequences featuring:

- Floating bakery products.
- Product separation and exploded views.
- Appropriate visible layers and components.
- Floating crumbs or pastry flakes.
- Macro texture presentation.
- Smooth assembly and final presentation.

Use only appropriate product-specific visual elements.

## 6. INDIVIDUAL PRODUCT STORYBOARD

Each product experience should follow a configurable animation timeline.

Suggested normalized progression:

**0–15% — Product Entrance**

The product or its appropriate visual components emerge from the depth of the scene.

**15–40% — Preparation**

Coffee pouring, ice falling, product assembly, cookie separation, or another suitable product-specific animation begins.

**40–65% — Cinematic Transformation**

The main visual action takes place with coordinated camera movement, lighting, particles, liquid effects, or physical-looking animation.

**65–85% — Hero Product Shot**

The final product becomes the dominant visual subject. The camera reveals its most attractive details, and the product name, description, and price appear.

**85–100% — Seamless Transition**

The current product exits or moves backward as the next product enters the scene.

These percentages are creative guidelines, not fixed requirements. Adapt each animation family to achieve the best visual quality and browsing experience.

Ordering controls must remain accessible without requiring users to complete the full animation.

## 7. ADVANCED CAMERA SYSTEM

Implement a shared cinematic camera controller supporting:

- Camera dolly.
- Orbital movement.
- Macro product close-ups.
- Depth-based transitions.
- Perspective changes.
- Focus transitions.
- Smooth camera paths.
- Product-specific framing.
- Pointer-driven camera parallax.
- Reversible scroll synchronization.

Separate the cinematic camera controller from manual interaction controls.

Prevent camera conflicts, unwanted jumps, motion sickness, clipping, and excessive rotation.

Use consistent but varied camera choreography across product families.

## 8. POINTER & TOUCH INTERACTION

On desktop, pointer movement should introduce:

- Subtle product rotation.
- Responsive camera parallax.
- Depth-based interactions.
- Controlled lighting changes.
- Visual emphasis on nearby products.

Hovering should reveal or emphasize products without requiring clicks.

On mobile:

- Use scroll-driven discovery.
- Support appropriate swipe and touch interactions.
- Maintain natural vertical scrolling.
- Avoid scroll traps and conflicting gestures.
- Provide accessible alternative navigation controls.

## 9. DYNAMIC CINEMATIC ENVIRONMENTS

Each product category should have its own visual atmosphere while preserving AIWA's brand identity.

Examples:

- Hot Coffee: warm coffee-brown and golden lighting.
- Iced Drinks: cooler reflections and refreshing visual effects.
- Cookies: chocolate tones and cinematic warm lighting.
- Fresh Drinks: energetic fruit-inspired color accents.
- Bakery: premium cream backgrounds and warm studio lighting.

Transition environments smoothly between categories.

Avoid abrupt lighting changes, excessive particles, distracting effects, and generic gradients.

## 10. FULL-SCREEN INTERFACE DESIGN

The cinematic 3D scene must dominate the viewport.

Use a minimal, premium HTML interface layered over the scene, including:

- Interactive category navigation.
- Search functionality.
- Product name.
- Reference price.
- Product information.
- Quantity controls.
- Add to Bag.
- Product position indicator, such as 01 / 64.
- Cinematic progress indicator.
- Quick Menu View.
- Exit or Skip Experience.
- Accessible alternative navigation controls.

Use animated typography and carefully composed visual hierarchy.

Avoid large traditional cards, unnecessary containers, and clutter.

Maintain Arabic RTL and English LTR support.

The design must remain commercially practical and easy to order from.

## 11. CATEGORY FILTERING & NAVIGATION

Preserve all 11 actual categories and all 64 product records.

When changing categories:

- Transition current products out of the scene.
- Adapt lighting and environmental treatments.
- Introduce the selected category's products.
- Update camera framing.
- Update product information and progress indicators.
- Preserve the existing filter and URL state.

Support rapid category switching without broken animations or stale results.

Provide direct product search and category navigation so users are never forced to scroll through all 64 products to find a specific item.

Quick Menu View must remain available for customers who prefer fast ordering.

## 12. ADD TO BAG EXPERIENCE

When a product is successfully added to the existing shopping bag:

- Trigger a short cinematic product-to-bag animation.
- Animate the shopping bag counter.
- Display localized success feedback.

The existing cart store remains the single source of truth.

Preserve product options, quantities, cart persistence, branch selection, and checkout behavior.

Avoid duplicate cart submissions.

## 13. ADVANCED 3D PRODUCTION & TECHNOLOGY

Inspect the existing technology stack and Blender assets first.

Reuse the current implementation wherever possible.

Use appropriate technologies such as:

- Blender and Python.
- Blender Geometry Nodes.
- Blender Fluid Simulation.
- Mesh Fracture and separated geometry.
- Blender Shape Keys.
- Baked Animations.
- Particle Systems.
- Three.js.
- React Three Fiber.
- Drei.
- GSAP.
- ScrollTrigger.
- AnimationMixer.
- Custom GLSL Shaders.
- Optimized GLB/glTF assets.
- Cinematic Camera Paths.

Use precomputed and optimized animations for physically complex effects.

Do not attempt to run heavy Blender fluid simulations directly inside the browser.

Use practical combinations of baked mesh animation, animated liquid geometry, shader effects, instanced particles, morph targets, and other web-compatible techniques.

Verify that the exported animation formats actually support the required effects and reverse playback.

Install any missing compatible dependencies yourself.

Detect and use the existing Blender installation.

Generate original assets and use properly licensed assets where necessary. Preserve source files, license records, and reproducible production scripts.

Do not introduce paid tools or assets without approval.

## 14. ALL 64 PRODUCTS — REUSABLE ANIMATION SYSTEM

Do not create 64 unrelated rendering engines or mount 64 WebGL canvases.

Create reusable product and animation families with product-specific configurations.

Examples:

- HotCoffeeSequence.
- IcedCoffeeSequence.
- FrappeSequence.
- CookieBreakSequence.
- FreshJuiceSequence.
- MojitoSequence.
- BakerySequence.
- LightBitesSequence.

Create a Product Visual Registry mapping all 64 existing product IDs to:

- Model family.
- Material configuration.
- Camera configuration.
- Animation family.
- Environmental preset.
- Product-specific visual components.
- Animation timing.
- Static fallback.
- Asset provenance.

Every product must be discoverable and orderable within the new catalog.

Aim for complete live 3D coverage through intelligent asset reuse and product-specific variants.

Document any products that still require static fallbacks.

Do not invent ingredients, recipes, allergens, prices, or product claims.

## 15. PERFORMANCE & OPTIMIZATION

The cinematic experience must be designed for practical web performance.

Requirements:

- One shared active showroom WebGL renderer.
- Lazy loading of current and adjacent products.
- Optimized geometry and textures.
- Reusable materials.
- Instanced particles where appropriate.
- Adaptive rendering quality and device pixel ratio.
- Optimized animation data.
- Controlled lighting, reflection and shadow complexity.
- Offscreen rendering suspension.
- Proper resource cleanup.
- WebGL context-loss handling.
- Reduced-motion support.
- Static visual fallbacks.
- Quick Menu View.

Use High, Medium, and Low quality tiers as appropriate.

Preserve the original Menu Hero and prevent unnecessary simultaneous rendering of offscreen scenes.

Use manageable scroll distances and category chapters.

Do not make users scroll through excessively long mandatory cinematic sequences.

Measure actual performance and report results honestly.

## 16. REVISED STAGE 2 — THREE-PRODUCT PROTOTYPE

Do NOT proceed to Stage 3 yet.

Revise the existing Stage 2 prototype using the same three representative products.

### Product 01 — Latte

Demonstrate:

- Cinematic cup entrance.
- Coffee and milk pouring.
- Controlled liquid blending.
- Floating beans.
- Steam.
- Animated typography.
- Final product presentation.

### Product 02 — Frappe Classic

Demonstrate:

- Cinematic cold beverage entrance.
- Physically plausible beverage assembly or pouring.
- Appropriate ice and cold visual effects.
- Realistic reflections.
- Camera transitions.
- Final product presentation.

### Product 03 — Double Chocolate Cookie

Demonstrate:

- Cinematic cookie entrance.
- Controlled physical-looking cookie splitting.
- Floating crumbs and chocolate pieces.
- Macro texture presentation.
- Reversible separation and reassembly.
- Final product presentation.

Connect these three sequences into one seamless full-screen scroll-driven experience.

The prototype must demonstrate the complete journey from the unchanged Menu Hero into the new cinematic catalog.

## 17. REVISED VISUAL APPROVAL REQUIREMENTS

Before requesting approval, demonstrate:

- Seamless Hero-to-catalog transition.
- Full-viewport immersive presentation.
- Continuous scroll-driven storytelling.
- Genuine 3D product preparation, transformation, or separation animations.
- Cinematic camera movements.
- Smooth product-to-product transitions.
- Pointer-driven interaction.
- Reverse scrolling.
- Dynamic lighting and environments.
- Working product details and shopping bag integration.
- Desktop and mobile layouts.
- Arabic and English.
- Quick Menu fallback.
- Safe exit.
- Reduced-motion and WebGL fallback behavior.

Provide:

- Working local preview URL.
- Desktop and mobile screenshots.
- A short screen recording demonstrating the experience if tooling permits.
- Performance findings.
- Known limitations.
- Verification and regression test results.

Stop at the revised Stage 2 visual approval gate.

Do not expand production to all 64 products until I explicitly approve the revised prototype.

## 18. MANDATORY STEP-BY-STEP EXECUTION & HANDOFF

Continue using the established six-stage AIWA V2 implementation plan and existing documentation.

Do not restart verified work.

Do not attempt the entire revision in one implementation cycle.

Break this revision into small, manageable steps, such as:

1. Full-screen catalog layout and scroll controller.
2. Latte cinematic sequence.
3. Frappe Classic cinematic sequence.
4. Double Chocolate Cookie cinematic sequence.
5. Seamless transition integration.
6. Responsive testing and revised visual review.

After EVERY small step:

- Save all code and asset changes.
- Run the relevant verification tests.
- Create a new numbered Markdown checkpoint.
- Update docs/AIWA-V2/HANDOFF.md.
- Update docs/AIWA-V2/IMPLEMENTATION-PLAN.md.
- Update docs/AIWA-V2/PROGRESS.md.
- Update docs/AIWA-V2/QA.md.
- Update docs/AIWA-V2/ASSET-MANIFEST.md where applicable.
- Record completed tasks, changed files, commands, dependencies, assets, test results, known issues, remaining work, and the exact next step.

Never overwrite previous checkpoints.

If the session limit is approaching or a task is interrupted, save all partial work and update the handoff documentation immediately.

Another coding agent must be able to resume the project without restarting completed work or requiring previous conversation history.

Continue through ordinary implementation steps without waiting for approval after every small task.

Pause at the revised Stage 2 visual review gate or genuine critical blockers.

## FINAL OBJECTIVE

Transform the AIWA Menu Catalog into a full-screen, continuous, scroll-driven cinematic 3D product experience.

Every product should feel like an interactive premium 3D commercial, with its own meaningful physical-looking animation rather than merely floating or rotating.

Maintain AIWA's existing identity, all current functionality, practical web performance, and complete accessibility alternatives.

Preserve the original Menu Hero without modification.

Begin the Stage 2 creative revision now.

Do not proceed to Stage 3 until visual approval.

Do not automatically deploy.