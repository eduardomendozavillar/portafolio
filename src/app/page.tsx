import { Reveal } from "@/components/Reveal";
import { dictionary } from "@/i18n/dictionary";
import { getLocale } from "@/i18n/locale";
import { Ahora } from "./sections/Ahora";
import { Contacto } from "./sections/Contacto";
import { Educacion } from "./sections/Educacion";
import { Experiencia } from "./sections/Experiencia";
import { Habilidades } from "./sections/Habilidades";
import { Hero } from "./sections/Hero";
import { IntroSplash } from "./sections/IntroSplash";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { Certificaciones } from "./sections/Certificaciones";
import { Proyectos } from "./sections/Proyectos";
import { SobreMi } from "./sections/SobreMi";

/*
 * Single-page composition (task 3.1): every profile section in order.
 * Whole-page scroll reveals (WU-B): one Reveal per section block; the Hero
 * manages its own Reveal inside the section component. S7: the six static
 * sections are server components fed the dictionary resolved from the
 * ev-lang cookie.
 */
export default async function Home() {
  const lang = await getLocale();
  const t = dictionary[lang];
  return (
    <main className="flex flex-1 flex-col">
        <IntroSplash />
      <Hero />
      <Reveal className="w-full">
        <SobreMi t={t} lang={lang} />
      </Reveal>
      <Reveal className="w-full">
        <Experiencia t={t} lang={lang} />
      </Reveal>
      <Reveal className="w-full">
        <section id="actividad" className="border-b border-line">
          <div className="mx-auto w-full max-w-5xl px-6 py-10 md:px-8">
            <p aria-hidden="true" className="mb-4 font-display text-[15px] uppercase tracking-[0.14em] text-accent">{"// actividad"}</p>
            <ActivityHeatmap />
          </div>
        </section>
      </Reveal>
      <Reveal className="w-full">
        <Proyectos />
      </Reveal>
      <Reveal className="w-full">
        <Educacion t={t} lang={lang} />
      </Reveal>
      <Ahora t={t} lang={lang} />
      <Reveal className="w-full">
        <Certificaciones t={t} lang={lang} />
      </Reveal>
      <Reveal className="w-full">
        <Habilidades t={t} lang={lang} />
      </Reveal>
      <Reveal className="w-full">
        <Contacto />
      </Reveal>
    </main>
  );
}