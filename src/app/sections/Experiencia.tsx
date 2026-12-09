import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { experience } from "@/data/experience";
import type { Dictionary, Lang } from "@/i18n/dictionary";
import { TimelineDraw } from "./TimelineDraw";
import { pickLocalized } from "@/i18n/localize";

/**
 * Experiencia: real CV entries rendered from the typed data (ES/EN).
 * S7: static content — rendered on the server with the dictionary as props.
 */
export function Experiencia({ t, lang }: { t: Dictionary; lang: Lang }) {
  return (
    <section id="experiencia" className="border-b border-line">
      <Container className="py-16 md:py-20">
        <SectionHeading title={t.sections.experience} />
        <TimelineDraw>
          <ol className="max-w-3xl">
            {experience.map((entry) => {
              const item = pickLocalized(entry, lang);
              return (
              <li
                key={`${item.company}-${item.role}`}
                className="timeline-item border-t border-line py-5 first:border-t-0 md:py-6"
              >
                <Reveal>
                  <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                    <h3 className="font-display text-xl font-semibold text-ink">
                      {item.role}
                    </h3>
                    <p className="text-sm text-ink-muted">{item.period}</p>
                  </div>
                  <p className="mt-1 text-sm font-medium text-accent">{item.company}</p>
                  <p className="mt-3 leading-7 text-ink-muted">{item.description}</p>
                </Reveal>
              </li>
              );
            })}
          </ol>
        </TimelineDraw>
      </Container>
    </section>
  );
}
