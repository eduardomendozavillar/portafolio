/**
 * S16 — brand app icon ("EV." mark) for the browser tab, generated from the
 * site palette so it never drifts from globals.css: charcoal paper, bone
 * letters, barber-red dot. Run `node scripts/generate-icon.mjs` after changing
 * the palette; it overwrites src/app/icon.png (Next serves it as the favicon).
 */
import sharp from "sharp";
import { BRAND } from "./lib/brand.mjs";

const SIZE = 512;
const RADIUS = 112;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <rect width="${SIZE}" height="${SIZE}" rx="${RADIUS}" fill="${BRAND.paper}"/>
  <rect x="1.5" y="1.5" width="${SIZE - 3}" height="${SIZE - 3}" rx="${RADIUS - 1.5}" fill="none" stroke="${BRAND.line}" stroke-width="3"/>
  <text x="100" y="332" font-family="${BRAND.displayStack}" font-weight="900" font-size="240"
        textLength="280" lengthAdjust="spacingAndGlyphs" fill="${BRAND.ink}">EV</text>
  <rect x="392" y="286" width="46" height="46" fill="${BRAND.cta}"/>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile("src/app/icon.png");
console.log("wrote src/app/icon.png (512x512)");
