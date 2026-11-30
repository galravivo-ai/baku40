// One-off (re-runnable): converts every PNG in design/assets/photos to WebP
// (quality 80, at most 1600px wide), rewrites references in content/ and
// app/, and deletes the PNG. Usage: node scripts/convert-photos-webp.mjs
import { readdirSync, readFileSync, writeFileSync, unlinkSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const dirs = ["design/assets/photos", "design/assets/photos/hotels"];
const renamed = [];
for (const d of dirs) {
  const abs = join(root, d);
  for (const name of readdirSync(abs)) {
    if (!/\.png$/i.test(name)) continue;
    const from = join(abs, name);
    const to = from.replace(/\.png$/i, ".webp");
    await sharp(from).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(to);
    const before = statSync(from).size, after = statSync(to).size;
    console.log(`${name}: ${Math.round(before / 1024)}KB -> ${Math.round(after / 1024)}KB`);
    unlinkSync(from);
    renamed.push(name.replace(/\.png$/i, ""));
  }
}

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(json|tsx?|css)$/.test(n)) out.push(p);
  }
  return out;
}
const files = [...walk(join(root, "content")), ...walk(join(root, "app")), ...walk(join(root, "components")), ...walk(join(root, "lib"))];
for (const f of files) {
  let s = readFileSync(f, "utf8");
  const orig = s;
  for (const base of renamed) s = s.replaceAll(`${base}.png`, `${base}.webp`);
  if (s !== orig) {
    writeFileSync(f, s);
    console.log("updated", f.slice(root.length + 1));
  }
}
