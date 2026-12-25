import sharp from "sharp";
for (const [name, base, albedo, size] of [
  [
    "cookie",
    "cookie-with-chocolate-chips/textures/Cookie_0001_",
    "albedo",
    1024,
  ],
  ["bean", "coffee-bean-pbr/textures/Coffee_", "Diffuse", 512],
]) {
  for (const [key, file] of [
    ["color", albedo],
    ["normal", "normal"],
    ["rough", "roughness"],
  ]) {
    await sharp("assets/source/" + base + file + ".png")
      .resize(size)
      .webp({ quality: key === "normal" ? 85 : 88 })
      .toFile("public/product/" + name + "-" + key + ".webp");
  }
}
await sharp("public/branding/logo.png")
  .resize(200, 200)
  .composite([
    {
      input: Buffer.from(
        '<svg width="200" height="200"><circle cx="100" cy="100" r="97" fill="white"/></svg>',
      ),
      blend: "dest-in",
    },
  ])
  .png()
  .toFile("public/product/mark.png");
