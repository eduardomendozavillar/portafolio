import { cookies } from "next/headers";
import type { Lang } from "./dictionary";

/**
 * Server-side locale resolver (S7): the language travels in the `ev-lang`
 * cookie (written by the client toggle). Reading it here makes the layout
 * and page render in the visitor's language on the server — no client-side
 * flash, no localStorage. Spanish is the default (the CV's language);
 * anything that is not exactly "en" resolves to Spanish.
 */
export async function getLocale(): Promise<Lang> {
  const cookieStore = await cookies();
  return cookieStore.get("ev-lang")?.value === "en" ? "en" : "es";
}
