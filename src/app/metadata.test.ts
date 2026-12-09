import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { metadata } from "./metadata";

/**
 * S6 — social card: without openGraph/twitter the link travels bare when a
 * recruiter pastes it into LinkedIn or WhatsApp. The card must declare an
 * absolute base, both protocols, and an image that actually exists at the
 * declared size (a broken og:image is worse than none).
 */
describe("social card metadata (S6)", () => {
  it("declares an absolute metadataBase so og:image resolves", () => {
    expect(metadata.metadataBase?.toString()).toMatch(/^https:\/\/.+\/$/);
  });

  it("declares the Open Graph card in Spanish, as the site default", () => {
    const og = metadata.openGraph as Record<string, unknown> | undefined;
    expect(og?.title).toBeTruthy();
    expect(og?.description).toBeTruthy();
    expect(og?.siteName).toBe("EV.");
    expect(og?.locale).toBe("es_CO");
    expect(og?.type).toBe("website");
  });

  it("declares a 1200x630 card image that exists on disk", async () => {
    const og = metadata.openGraph as { images?: unknown[] } | undefined;
    const first = og?.images?.[0] as { url?: string } | string | undefined;
    const url = typeof first === "string" ? first : first?.url;
    expect(url).toBeTruthy();

    const file = path.join(process.cwd(), "public", String(url));
    expect(existsSync(file)).toBe(true);

    const meta = await sharp(file).metadata();
    expect(meta.width).toBe(1200);
    expect(meta.height).toBe(630);
  });

  it("declares a large twitter card", () => {
    const twitter = metadata.twitter as Record<string, unknown> | undefined;
    expect(twitter?.card).toBe("summary_large_image");
  });
});
