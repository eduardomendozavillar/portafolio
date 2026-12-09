// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Header } from "@/app/sections/Header";
import { Experiencia } from "@/app/sections/Experiencia";
import { dictionary } from "./dictionary";
import { LanguageProvider } from "./LanguageProvider";
import { getLocale } from "./locale";

/**
 * S11 (full-site ES/EN toggle) + S7 (locale from cookie, server-rendered
 * sections): the header language pill is a real button that swaps the
 * dictionary (nav labels, hire-me CTA), persists the choice in the
 * `ev-lang` cookie (1 year, default `es`), keeps <html lang> in sync and
 * triggers router.refresh() so the server components re-render in the new
 * language. Default is ES (the CV's language), so every existing Spanish
 * assertion keeps passing.
 */
const mockRefresh = vi.fn();

/** ev-lang cookie as the server would read it (mutated per getLocale test). */
const cookieState = vi.hoisted(() => ({ value: undefined as string | undefined }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}));

/** Capture the raw string assigned to document.cookie (attributes included). */
let cookieWrites: string[] = [];
let originalCookieSetter: PropertyDescriptor["set"] | undefined;

function renderHeader() {
  return render(
    <LanguageProvider>
      <Header />
    </LanguageProvider>,
  );
}

beforeEach(() => {
  cookieWrites = [];
  // Mirror the server-rendered <html lang> (S7: the layout owns the
  // attribute; the provider only updates it on setLang).
  document.documentElement.lang = "es";
  const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
  originalCookieSetter = descriptor?.set;
  if (descriptor) {
    Object.defineProperty(Document.prototype, "cookie", {
      ...descriptor,
      set(value: string) {
        cookieWrites.push(value);
        originalCookieSetter?.call(document, value);
      },
    });
  }
});

afterEach(() => {
  cleanup();
  const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
  if (descriptor && originalCookieSetter) {
    Object.defineProperty(Document.prototype, "cookie", {
      ...descriptor,
      set: originalCookieSetter,
    });
  }
  mockRefresh.mockClear();
  document.documentElement.lang = "";
});

describe("LanguageProvider (S11 ES/EN toggle, S7 cookie)", () => {
  it("defaults to Spanish: nav reads Inicio/Sobre mí and ES is the pressed option", () => {
    renderHeader();
    expect(screen.getByRole("link", { name: "Inicio" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sobre mí" })).toBeTruthy();
    const esButton = screen.getByRole("button", { name: "Idioma actual: español" });
    expect(esButton.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Cambiar idioma a inglés" }).textContent).toBe("EN");
    expect(document.documentElement.lang).toBe("es");
  });

  it("switches to English on click: labels swap and <html lang> follows", () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar idioma a inglés" }));
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "About me" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Hire me" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Switch language to Spanish" }).getAttribute("aria-pressed")).toBe("true");
    expect(document.documentElement.lang).toBe("en");
  });

  it("persists the choice: setLang writes the ev-lang cookie for the server to read", () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar idioma a inglés" }));
    expect(cookieWrites).toContain("ev-lang=en; path=/; max-age=31536000; samesite=lax");
    expect(document.cookie).toBe("ev-lang=en");
  });

  it("refreshes the router so the server components re-render in the new language", () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar idioma a inglés" }));
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it("accepts an initialLang prop as the starting language", () => {
    // Mirror the server-rendered <html lang={lang}> from the layout.
    document.documentElement.lang = "en";
    render(
      <LanguageProvider initialLang="en">
        <Header />
      </LanguageProvider>,
    );
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
    expect(document.documentElement.lang).toBe("en");
  });
});

describe("Static sections read the dictionary through props (S7)", () => {
  it("localizes data-driven sections: experience entries read in English", () => {
    const { getByText, queryByText } = render(
      <Experiencia t={dictionary.en} lang="en" />,
    );
    expect(getByText("Administrative support")).toBeTruthy();
    expect(queryByText("Apoyo administrativo")).toBeNull();
  });

  it("renders the Spanish experience entries with the Spanish dictionary", () => {
    const { getByText } = render(
      <Experiencia t={dictionary.es} lang="es" />,
    );
    expect(getByText("Apoyo administrativo")).toBeTruthy();
  });
});

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "ev-lang" && cookieState.value !== undefined
        ? { value: cookieState.value }
        : undefined,
  }),
}));

describe("getLocale (S7 server resolver)", () => {
  it("returns en only when the ev-lang cookie is exactly en", async () => {
    cookieState.value = "en";
    await expect(getLocale()).resolves.toBe("en");
  });

  it("returns es by default (no cookie)", async () => {
    cookieState.value = undefined;
    await expect(getLocale()).resolves.toBe("es");
  });

  it("returns es for anything that is not exactly en", async () => {
    for (const wrong of ["es", "EN", "en ", "en;", "english", ""]) {
      cookieState.value = wrong;
      await expect(getLocale()).resolves.toBe("es");
    }
  });
});
