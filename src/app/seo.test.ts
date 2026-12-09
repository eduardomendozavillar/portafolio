import { describe, expect, it } from "vitest";
import { profile } from "@/data/profile";
import { socials } from "@/data/socials";
import { buildPersonJsonLd } from "./person-jsonld";
import robots from "./robots";
import sitemap from "./sitemap";
import { SITE_URL } from "./metadata";

/**
 * S3 — structured data and crawling: a Person the engine can read, a sitemap
 * with the absolute URL, and a robots file that points at it. Asserted here
 * rather than in the served HTML so a regression fails a test, not a crawl.
 */
describe("structured data and crawling (S3)", () => {
  it("describes the owner as a schema.org Person with the real profiles", () => {
    const ld = buildPersonJsonLd("es");

    expect(ld["@type"]).toBe("Person");
    expect(ld.name).toBe(profile.name);
    expect(ld.url).toBe(SITE_URL);
    expect(ld.sameAs).toEqual(socials.map((social) => social.href));
    expect(ld.sameAs.length).toBeGreaterThanOrEqual(2);
    expect(ld.knowsAbout.length).toBeGreaterThan(0);
  });

  it("localizes the job title with the page language", () => {
    expect(buildPersonJsonLd("es").jobTitle).toBe(profile.role);
    expect(buildPersonJsonLd("en").jobTitle).toBe(profile.en?.role);
    expect(buildPersonJsonLd("en").jobTitle).not.toBe(profile.role);
  });

  it("publishes a sitemap with the absolute site URL", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(1);
    expect(entries[0].url).toBe(SITE_URL);
  });

  it("allows crawling and points robots at the sitemap", () => {
    const rules = robots();
    expect(rules.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(JSON.stringify(rules.rules)).toContain('"allow":"/"');
  });
});
