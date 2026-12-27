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
  "nts-emblem": "NTS_N_Transparent.png",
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
      : name === "nts-emblem"
        ? [128, 256]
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
for (const size of [32, 48, 180]) {
  await sharp(fileURLToPath(new URL(sources["nts-emblem"], dir)))
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile(
      fileURLToPath(
        new URL(
          `../../${size === 180 ? "apple-touch-icon.png" : `favicon-${size}.png`}`,
          output,
        ),
      ),
    );
}
await writeFile(
  new URL("manifest.json", output),
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(JSON.stringify(manifest, null, 2));

// Embed the genuine emblem in the existing social composition and scalable favicon.
const emblemData = `data:image/png;base64,${(await readFile(new URL(sources["nts-emblem"], dir))).toString("base64")}`;
const template = await readFile(
  new URL("../src/assets/social-card-template.svg", import.meta.url),
  "utf8",
);
const social = template.replace("__NTS_EMBLEM_DATA__", emblemData);
await writeFile(new URL("../social-card.svg", dir), social);
await sharp(Buffer.from(social))
  .png()
  .toFile(fileURLToPath(new URL("../social-card.png", dir)));
await writeFile(
  new URL("../favicon.svg", dir),
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><image x="2" y="8" width="60" height="48" href="${emblemData}" /></svg>`,
);
