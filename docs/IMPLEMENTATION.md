Current checkpoint is [Stage 3](STAGE-3.md). See [product review](ASSET-MANIFEST.md) for decisions superseding the initial audit below.

# Implementation ledger

The complete Version 1.1 Master Prompt and supplied research dossier were read during preflight. Original archives and downloads remain unchanged. This is a private, unofficial frontend demonstration. No deployment is authorized.

## Stage 0 — preflight

- Windows x64 / PowerShell 7; workspace initially contained only the prompt, research archive, and downloaded assets. No Git repository or AGENTS.md found.
- Node on PATH: 26.13.1; bundled pnpm invokes Node 24.24.0. pnpm 11.25.0, Git 2.54.0, Blender 5.3.1 available. About 23 GB free at audit.
- pnpm required a writable TEMP/TMP directory under `.tools/tmp`. npm registry requests failed with EACCES in restricted execution; installation retried through the approved elevated execution mechanism.
- Research extracted under inputs/research without altering the archive; all 15 images reviewed using docs/reference-contact-sheet.jpg.
- Both nested model archives extracted. Blender imported all four models in background mode; geometry, dimensions, UVs and image dependencies recorded in geometry-audit.json. Blender reported a denied user extension-cache write but completed imports and report generation.

## Asset decisions

Prefer texturecan cookie (14,048 triangles) over vnouk alternative (32,710 triangles), subject to source license verification and material reconstruction. Texturecan FBX has UVs but no connected images on import. Bean has 1,200 triangles and UVs; reconnect supplied maps and normalize scale. Ice has 36,360 triangles, excessive for repeated small instances; use an original beveled cube or reduce after visual comparison. Ice references a texture path not present beside the imported FBX. Vnouk GLB has three embedded 2048px images and one mesh. The 18.5 MB 4K EXR needs offline reduction; do not ship the original.

No hot cup, iced cup, split cookie, splashes, .blend source or hero poster supplied. These need original production. Cup packaging is a concept until reference matching is reviewed. No model license text was included: verify the exact source asset/license and preserve attribution before runtime distribution.

## Stage 1 — foundation

Implemented localized direct route foundations for all eight paths, shared identity/header/footer/demo notice, palette and responsive layout; reference menu search across both languages, category filtering and price sorting. All 64 canonical records / 11 categories generated from the Master Prompt, integer piastres, stable IDs, source/date, bilingual names and supported variants. No fabricated product imagery. Bundle modifiers, product drawers, cart and ordering are subsequent work, not complete.

Foundation intentionally labels its hero as in production. It is not a completed cinematic hero or a fallback substitute for one. Typeface assets, native document-level localized metadata, full next-intl integration, Radix mobile menu, focus management and polished responsive review remain to do.

## Next checkpoints

2. Verify licenses, prepare materials and original concept cups; render a product-view review, export and optimize GLB; implement one real-time vertical slice with fallback and benchmark. Obtain product-view approval before expensive hero effects if assets remain inadequate.
3. Five chapter single-canvas timeline and ten homepage sections.
4. Product options, versioned validated cart, simulated checkout/confirmation and meaningful flow tests.
5. Complete About, Branches, Experience and both locales.
6. Cross-browser/RTL/accessibility/performance review and optimization.
7. Private review handoff; publication requires explicit approval and asset rights confirmation.
