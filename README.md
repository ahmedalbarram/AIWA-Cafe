[Homepage collections](http://localhost:3001/en#discover) include the marquee, category links, featured products, and five bundle previews. Run `node scripts/shelf.mjs` with the local dev server on port 3001. The homepage bag uses aiwa-bag version 1. The separate checkout flow is pending.

[Stage 3 cinematic hero and browser checks](docs/STAGE-3.md)

# AIWA Café — private concept

Work in progress, following AIWA-Complete-Master-Prompt.md v1.1. Unofficial proposal; no real orders, payments, booking transmission, backend or public deployment.

## Local development

Windows PowerShell, Node 24 LTS or compatible newer runtime, pnpm 11.25.0. Blender available at `C:/Program Files/Blender Foundation/Blender 5.3/blender.exe`.

```powershell
$env:TEMP='C:\AIWA-Project\.tools\tmp'
$env:TMP=$env:TEMP
pnpm install --frozen-lockfile
pnpm dev
```

Server binds to loopback only. Open http://127.0.0.1:3000/en or /ar. Routes: home, menu, about, branches, experience, cart, checkout, order-confirmation. Ordering paths currently show explicit implementation status, not a working order flow.

Scripts: `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm test`. Regenerate canonical catalog: `node scripts/catalog.mjs`. Offline asset inspection: run Blender with `--background --factory-startup --python scripts/inspect-assets.py`.

Exact package versions are pinned in package.json / pnpm-lock.yaml. Three/Fiber 9 pairs with React 19 per https://r3f.docs.pmnd.rs/getting-started/installation . Next App Router baseline: https://nextjs.org/docs/app/getting-started/installation . Dependencies include the approved animation, 3D, state, forms and locale stack for later stages; postprocessing and codecs will be chosen after profiling actual runtime models.

For Stage 2 see [the product manifest](docs/ASSET-MANIFEST.md). See docs/IMPLEMENTATION.md for stage status and decisions, docs/ASSET-CREDITS.md for rights, docs/geometry-audit.json for measured mesh data, and docs/QA.md for actual verification. Original downloads and uncompressed research remain outside public paths. No public hosting or source publication until approved.
