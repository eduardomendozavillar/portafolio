import { assetUrl } from "@/config/assets";
import type { Lang } from "@/i18n/dictionary";

/**
 * S16 — one CV per language, mirroring the rest of the site: a reader on the
 * Spanish page downloads the Spanish CV, an English reader the English one.
 */
export type CvFile = {
  /** URL pública: local (`public/cv/`) o el host externo de assets. */
  href: string;
  /** File name the browser saves it as. */
  fileName: string;
};

const CV_FILES: Record<Lang, CvFile> = {
  es: {
    href: assetUrl("/cv/CV_Eduardo_Mendoza_AIEngineer_ES.pdf"),
    fileName: "CV_Eduardo_Mendoza_AIEngineer_ES.pdf",
  },
  en: {
    href: assetUrl("/cv/CV_Eduardo_Mendoza_AIEngineer_EN.pdf"),
    fileName: "CV_Eduardo_Mendoza_AIEngineer_EN.pdf",
  },
};

/** The CV matching the language the page is being read in. */
export function cvFile(lang: Lang): CvFile {
  return CV_FILES[lang];
}
