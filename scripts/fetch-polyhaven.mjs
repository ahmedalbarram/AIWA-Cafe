import fs from "node:fs";
import path from "node:path";

const MODELS = [
  "croissant",
  "strawberry_chocolate_cake",
  "carrot_cake",
  "tea_set_01",
  "food_lime_01",
  "lemon",
  "food_pomegranate_01",
  "wooden_cutting_board",
];

const OUT_ROOT = path.resolve("downloaded-3d/polyhaven");
fs.mkdirSync(OUT_ROOT, { recursive: true });

async function downloadFile(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    return { status: "skipped", bytes: fs.statSync(dest).size };
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return { status: "downloaded", bytes: buf.length };
}

const manifest = {
  license: "CC0 (Public Domain)",
  licenseUrl: "https://polyhaven.com/license",
  fetchedAt: new Date().toISOString(),
  models: [],
};

for (const id of MODELS) {
  console.log(`Fetching metadata: ${id}`);
  const metaRes = await fetch(`https://api.polyhaven.com/files/${id}`);
  if (!metaRes.ok) throw new Error(`Metadata HTTP ${metaRes.status} for ${id}`);
  const meta = await metaRes.json();
  const bundle = meta.gltf?.["1k"]?.gltf;
  if (!bundle) throw new Error(`No 1k gltf bundle for ${id}`);

  const dir = path.join(OUT_ROOT, id);
  const gltfName = path.basename(new URL(bundle.url).pathname);
  const gltfPath = path.join(dir, gltfName);
  const files = [];

  const mainDl = await downloadFile(bundle.url, gltfPath);
  files.push({ file: gltfName, url: bundle.url, md5: bundle.md5, ...mainDl });

  for (const [rel, info] of Object.entries(bundle.include || {})) {
    const dest = path.join(dir, rel);
    const dl = await downloadFile(info.url, dest);
    files.push({ file: rel, url: info.url, md5: info.md5, ...dl });
  }

  const totalBytes = files.reduce((s, f) => s + f.bytes, 0);
  console.log(
    `  OK ${id}: ${files.length} files, ${(totalBytes / 1024 / 1024).toFixed(2)} MB`,
  );
  manifest.models.push({
    id,
    page: `https://polyhaven.com/a/${id}`,
    gltf: path.relative(OUT_ROOT, gltfPath).replace(/\\/g, "/"),
    totalBytes,
    files,
  });
}

fs.writeFileSync(
  path.join(OUT_ROOT, "manifest.json"),
  JSON.stringify(manifest, null, 2),
);
console.log("POLYHAVEN_FETCH_OK", manifest.models.length, "models");
