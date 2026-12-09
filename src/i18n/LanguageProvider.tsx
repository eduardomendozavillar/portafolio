"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { dictionary, type Dictionary, type Lang } from "./dictionary";

/**
 * Language state (S7): the language is resolved on the server from the
 * `ev-lang` cookie and handed to the provider as `initialLang` — no
 * localStorage, no restore effect. `setLang` keeps the client state, writes
 * the cookie (1 year, default `es`), syncs <html lang> for assistive tech
 * and refreshes the app router so the server components re-render in the
 * new language. The context default lets components render Spanish outside
 * the provider (tests, storybook).
 */
type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
};

const LangContext = createContext<LangContextValue>({
  lang: "es",
  setLang: () => undefined,
  t: dictionary.es,
});

const COOKIE_NAME = "ev-lang";
const COOKIE_ATTRIBUTES = "path=/; max-age=31536000; samesite=lax";

/** Optional router: absent outside the Next.js runtime (plain RTL tests). */
function useOptionalRouter() {
  try {
    return useRouter();
  } catch {
    return null;
  }
}

export function LanguageProvider({
  children,
  initialLang = "es",
}: {
  children: ReactNode;
  initialLang?: Lang;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const router = useOptionalRouter();

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang: (next) => {
        setLangState(next);
        document.cookie = `${COOKIE_NAME}=${next}; ${COOKIE_ATTRIBUTES}`;
        document.documentElement.lang = next;
        router?.refresh();
      },
      t: dictionary[lang],
    }),
    [lang, router],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}

export function useT(): Dictionary {
  return useContext(LangContext).t;
}
