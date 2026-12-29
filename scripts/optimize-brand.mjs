// Optional, manual asset preparation. Original approved PNGs are never modified.
// Uses Sharp already available in the Astro toolchain; not run during deployment.
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { mkdir, writeFile, readFile } from "node:fs/promises";
const dir = new URL("../public/brand/", import.meta.url);
const output = new URL("optimized/", dir);
await mkdir(output, { recursive: true });
const sources = {
  "nts-horizontal": "NTS_Horizontal_Logo_White_Background.png",
  avenor: "avenor-logo.png",
  veyra: "veyra-logo.png",
  "wearesane-wordmark": "wearesane-wordmark.png",
};
const manifest = {};
for (const [name, file] of Object.entries(sources)) {
  const source = fileURLToPath(new URL(file, dir));
  const metadata = await sharp(source).metadata();
  let box = { left: 0, top: 0, width: metadata.width, height: metadata.height };
  if (metadata.hasAlpha) {
    const { data, info } = await sharp(source)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let left = info.width,
      top = info.height,
      right = -1,
      bottom = -1;
    for (let y = 0; y < info.height; y++)
      for (let x = 0; x < info.width; x++) {
        if (data[(y * info.width + x) * 4 + 3] > 0) {
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      }
    // Only fully transparent margins are removed; all lettering, glows and edges remain.
    left = Math.max(0, left - 12);
    top = Math.max(0, top - 12);
    right = Math.min(info.width - 1, right + 12);
    bottom = Math.min(info.height - 1, bottom + 12);
    box = { left, top, width: right - left + 1, height: bottom - top + 1 };
  }
  const widths =
    name === "nts-horizontal"
      ? [328, 655]
      : [256, 512, 1024];
  const variants = [];
  for (const width of widths) {
    const result = await sharp(source)
      .extract(box)
      .resize({ width, withoutEnlargement: true })
      .webp({ lossless: true })
      .toFile(fileURLToPath(new URL(`${name}-${width}.webp`, output)));
    variants.push({
      src: `/brand/optimized/${name}-${width}.webp`,
      width: result.width,
      height: result.height,
      bytes: result.size,
    });
  }
  manifest[name] = { original: file, crop: box, variants };
}
// The river symbol. The dark tile keeps it readable on any browser tab color.
const symbol = await readFile(new URL("NTS_Two_Banks_For_Dark.svg", dir));
const symbolData = `data:image/svg+xml;base64,${symbol.toString("base64")}`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1018"/><image x="13" y="13" width="38" height="38" href="${symbolData}"/></svg>`;
await writeFile(new URL("../favicon.svg", dir), favicon);
for (const size of [32, 48]) {
  await sharp(Buffer.from(favicon), { density: 288 }).resize(size, size).png()
    .toFile(fileURLToPath(new URL(`../favicon-${size}.png`, dir)));
}
const icon = fileURLToPath(new URL("NTS_Two_Banks_Icon_Dark.svg", dir));
await sharp(icon, { density: 288 }).resize(180, 180).png().toFile(fileURLToPath(new URL("../apple-touch-icon.png", dir)));
await sharp(icon, { density: 288 }).resize(512, 512).png().toFile(fileURLToPath(new URL("nts-symbol-512.png", output)));
await writeFile(
  new URL("manifest.json", output),
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(JSON.stringify(manifest, null, 2));

// Put the symbol in the existing social preview.
const template = await readFile(
  new URL("../src/assets/social-card-template.svg", import.meta.url),
  "utf8",
);
const social = template.replace("__NTS_EMBLEM_DATA__", symbolData);
await writeFile(new URL("../social-card.svg", dir), social);
await sharp(Buffer.from(social))
  .png()
  .toFile(fileURLToPath(new URL("../social-card.png", dir)));
