import { LanguageProvider } from "@/i18n/LanguageProvider";
import { getLocale } from "@/i18n/locale";
import { buildPersonJsonLd } from "./person-jsonld";
import type { ReactNode } from "react";
import { Anton, Manrope } from "next/font/google";
import { FX } from "@/components/FX";
import { BackgroundFigures } from "./sections/BackgroundFigures";
import { Footer } from "./sections/Footer";
import { Header } from "./sections/Header";
import "./globals.css";

/** Rebrand (portfolio-rebrand): Anton condensada para display, Manrope para cuerpo. */
const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export { metadata } from "./metadata";

/** S7: the language is resolved server-side from the ev-lang cookie. */
export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = await getLocale();
  return (
    <html
      lang={lang}
      className={`${anton.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        {/* S3: schema.org Person for crawlers; the URL/base live in metadata.ts. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildPersonJsonLd(lang)) }}
        />
        {/* LanguageProvider here (S11): the Header and Footer live in the
            layout, so the language context must wrap the whole shell — not
            just the page content. S7: the initial language comes from the
            server-resolved cookie. */}
        <LanguageProvider initialLang={lang}>
          <BackgroundFigures />
          <FX />
          <Header />
          {children}
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
