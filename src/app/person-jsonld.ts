import { profile } from "@/data/profile";
import { skills } from "@/data/skills";
import { socials } from "@/data/socials";
import type { Lang } from "@/i18n/dictionary";
import { pickLocalized } from "@/i18n/localize";
import { SITE_URL } from "./metadata";

/**
 * S3 — schema.org Person for the page, so a search engine can read the site
 * as a person rather than a pile of sections. Lives outside layout.tsx for
 * the same reason as metadata: it is assertable without importing next/font.
 *
 * `knowsAbout` uses the skill list (proper nouns and method names, identical
 * in both languages); only the job title follows the page language.
 */
export function buildPersonJsonLd(lang: Lang) {
  const localized = pickLocalized(profile, lang);

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: localized.role,
    description: localized.tagline,
    url: SITE_URL,
    image: `${SITE_URL}/og/ev-1200x630.png`,
    sameAs: socials.map((social) => social.href),
    knowsAbout: skills.slice(0, 12).map((skill) => skill.name),
  };
}
