/**
 * S6 — social card (1200×630) for link previews on LinkedIn, WhatsApp and X.
 * Same mark and palette as the app icon; regenerated with
 * `node scripts/generate-og.mjs` and pinned by src/app/metadata.test.ts.
 */
import sharp from "sharp";
import { BRAND } from "./lib/brand.mjs";

const W = 1200;
const H = 630;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${BRAND.paper}"/>
  <rect x="32" y="32" width="${W - 64}" height="${H - 64}" fill="none" stroke="${BRAND.line}" stroke-width="2"/>

  <text x="88" y="300" font-family="${BRAND.displayStack}" font-weight="900" font-size="200"
        textLength="200" lengthAdjust="spacingAndGlyphs" fill="${BRAND.ink}">EV</text>
  <rect x="302" y="248" width="42" height="42" fill="${BRAND.cta}"/>

  <text x="1112" y="120" text-anchor="end" font-family="${BRAND.bodyStack}" font-size="18"
        letter-spacing="3" fill="${BRAND.accent}">DISPONIBLE PARA NUEVAS OPORTUNIDADES</text>

  <rect x="92" y="352" width="150" height="8" fill="${BRAND.cta}"/>

  <text x="88" y="452" font-family="${BRAND.displayStack}" font-size="58" letter-spacing="2"
        textLength="760" lengthAdjust="spacingAndGlyphs" fill="${BRAND.ink}">EDUARDO MENDOZA VILLAR</text>

  <text x="90" y="508" font-family="${BRAND.bodyStack}" font-size="24" letter-spacing="3"
        fill="${BRAND.accent}">INGENIERO DE SISTEMAS · IA APLICADA</text>

  <text x="90" y="568" font-family="${BRAND.bodyStack}" font-size="22" fill="${BRAND.inkMuted}">github.com/eduardomendozavillar</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile("public/og/ev-1200x630.png");
console.log("wrote public/og/ev-1200x630.png (1200x630)");
