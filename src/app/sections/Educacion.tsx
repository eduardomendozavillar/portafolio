import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { education } from "@/data/education";
import type { Dictionary, Lang } from "@/i18n/dictionary";
import { pickLocalized } from "@/i18n/localize";

/**
 * Educación: real CV entries rendered from the typed data (ES/EN).
 * S7: static content — rendered on the server with the dictionary as props.
 */
export function Educacion({ t, lang }: { t: Dictionary; lang: Lang }) {
  return (
    <section id="educacion" className="border-b border-line">
      <Container className="py-16 md:py-20">
        <SectionHeading title={t.sections.education} />
        <ol className="max-w-3xl">
          {education.map((entry) => {
            const item = pickLocalized(entry, lang);
            return (
            <li
              key={`${item.institution}-${item.degree}`}
              className="timeline-item border-t border-line py-5 first:border-t-0 md:py-6"
            >
              <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                <h3 className="font-display text-xl font-semibold text-ink">
                  {item.degree}
                </h3>
                <p className="text-sm text-ink-muted">{item.period}</p>
              </div>
              <p className="mt-1 text-sm font-medium text-accent">
                {item.institution}
              </p>
            </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
