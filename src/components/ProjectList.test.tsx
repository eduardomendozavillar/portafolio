// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

/** Viewing stub for the showcase reading-line logic (35% trigger). */
function stubShowcaseRects(viewportHeight = 1000) {
  Object.defineProperty(window, "innerHeight", {
    value: viewportHeight,
    configurable: true,
  });
  return vi
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: Element) {
      const index = Number(this.getAttribute("data-project-card") ?? -1);
      if (index >= 0) return {
        top: index === 0 ? 200 : 500 + index * 200,
        height: 300,
        bottom: 500,
        width: 800,
        left: 0,
        right: 800,
        x: 0,
        y: 200,
        toJSON: () => undefined,
      } as unknown as DOMRect;
      return { top: 999999, height: 0, bottom: 999999, width: 0, left: 0, right: 0, x: 0, y: 0, toJSON: () => undefined } as unknown as DOMRect;
    });
}
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ProjectList } from "./ProjectList";
import { featuredGitHubProjects } from "@/data/github";
import type { Project } from "@/types/project";

/**
 * RTL suite for ProjectList (task 4.3) — loading / empty / error + Reintentar,
 * and numbered project rendering. The fetch client is mocked at the fetch
 * boundary (same pattern as src/lib/api.test.ts).
 *
 * WU-B adds the tech-chip filter suite: chips render from the union of the
 * featured projects' technologies; selecting a chip attenuates (never hides)
 * non-matching cards via the `data-filtered="true"` hook + opacity classes.
 */

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("ProjectList", () => {
  it("renders the bundled featured projects in order with numbered indexes and links", () => {
    render(<ProjectList />);

    // S8: no fetch, no merge — the list IS the bundled data, in sortOrder
    // (most-worked first).
    for (const featured of featuredGitHubProjects) {
      expect(screen.getAllByText(featured.title).length).toBeGreaterThan(0);
    }
    for (const index of ["01", "02", "03", "04"]) {
      expect(screen.getByText(index)).toBeTruthy();
    }

    expect(screen.getAllByText("Next.js").length).toBeGreaterThan(0);

    expect(
      screen
        .getAllByRole("link", { name: "Demo" })
        .some((link) => link.getAttribute("href") === "https://portafolio-psi-five-95.vercel.app"),
    ).toBe(true);
    expect(
      screen
        .getAllByRole("link", { name: "Código" })
        .some((link) => link.getAttribute("href") === "https://github.com/eduardomendozavillar/portafolio"),
    ).toBe(true);
  });

  it("renders exactly one card per featured project", () => {
    render(<ProjectList />);

    expect(document.querySelectorAll("[data-project-id]").length).toBe(
      featuredGitHubProjects.length,
    );
  });

  it("shows Spanish status badges for the featured projects", () => {
    render(<ProjectList />);

    expect(screen.getAllByText("En producción").length).toBeGreaterThan(0);
    expect(screen.getAllByText("En desarrollo").length).toBeGreaterThanOrEqual(3);
  });

  it("renders tech filter chips from the union of featured technologies plus a Todas reset chip", async () => {
    render(<ProjectList />);

    expect(await screen.findAllByText("Portafolio personal")).toBeTruthy();

    const group = screen.getByRole("group", {
      name: "Filtrar proyectos por tecnología",
    });
    expect(group).toBeTruthy();

    // Union of technologies across the featured projects (src/data/github.ts).
    const featuredTechs = [
      "Next.js",
      "TypeScript",
      "Tailwind",
      "Firebase",
      "Vercel",
      "React",
      "Vite",
      "Express",
      "PostgreSQL",
      "Gemini",
      "Auth.js",
      "Prisma",
      "SQLite",
      "Node.js",
      "Fastify",
      "better-sqlite3",
      "Tailwind CSS",
    ];
    for (const tech of featuredTechs) {
      expect(within(group).getByRole("button", { name: tech })).toBeTruthy();
    }

    // Reset chip exists and starts pressed (no filter active).
    expect(
      within(group).getByRole("button", { name: "Todas" }).getAttribute("aria-pressed"),
    ).toBe("true");
    for (const tech of featuredTechs) {
      expect(
        within(group).getByRole("button", { name: tech }).getAttribute("aria-pressed"),
      ).toBe("false");
    }
  });

  it("attenuates non-matching cards when a chip is active and restores on second click", async () => {
    render(<ProjectList />);
    const techGroup = screen.getByRole("group", {
      name: "Filtrar proyectos por tecnología",
    });

    expect(await screen.findAllByText("taller.by")).toBeTruthy();

    // Tras el await, loading→success re-monta el árbol: re-consultar el grupo.
    const techGroupFresh = screen.getByRole("group", {
      name: "Filtrar proyectos por tecnología",
    });

    // Only taller.by uses Gemini: the other three featured cards attenuate.
    fireEvent.click(within(techGroupFresh).getByRole("button", { name: "Gemini" }));

    expect(
      within(techGroupFresh).getByRole("button", { name: "Gemini" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      within(techGroupFresh).getByRole("button", { name: "Todas" }).getAttribute("aria-pressed"),
    ).toBe("false");

    // Card lookup via the showcase hooks (the panel chip duplicates titles).
    const tallerCard = document.querySelector(
      '[data-project-id="github-taller-by"]',
    );
    const sgdiCard = document.querySelector(
      '[data-project-id="github-sgdi"]',
    );
    expect(tallerCard?.getAttribute("data-filtered")).toBeNull();
    expect(sgdiCard?.getAttribute("data-filtered")).toBe("true");
    expect(sgdiCard?.className).toContain("opacity-50");

    // Attenuated cards are never removed: their links remain in the document.
    expect(screen.getAllByRole("link", { name: "Demo" }).length).toBeGreaterThan(0);

    // Single-select toggle: clicking the active chip again deselects it.
    fireEvent.click(within(techGroupFresh).getByRole("button", { name: "Gemini" }));
    expect(
      within(techGroupFresh).getByRole("button", { name: "Gemini" }).getAttribute("aria-pressed"),
    ).toBe("false");
    expect(document.querySelectorAll('[data-filtered="true"]').length).toBe(0);
  });

  it("restores every card through the Todas reset chip", async () => {
    render(<ProjectList />);
    const techGroup = screen.getByRole("group", {
      name: "Filtrar proyectos por tecnología",
    });

    expect(await screen.findAllByText("taller.by")).toBeTruthy();

    const techGroupFresh = screen.getByRole("group", {
      name: "Filtrar proyectos por tecnología",
    });

    fireEvent.click(within(techGroupFresh).getByRole("button", { name: "Next.js" }));
    // Next.js matches Portafolio personal and SGDI only.
    expect(document.querySelectorAll('[data-filtered="true"]').length).toBe(2);

    fireEvent.click(within(techGroupFresh).getByRole("button", { name: "Todas" }));
    expect(document.querySelectorAll('[data-filtered="true"]').length).toBe(0);
    expect(
      within(techGroupFresh).getByRole("button", { name: "Todas" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("offers a Vista previa button on every card that has screenshots", () => {
    render(<ProjectList />);

    const withImages = featuredGitHubProjects.filter((featured) => featured.images?.length);
    expect(screen.getAllByRole("button", { name: /^Vista previa de / }).length).toBe(
      withImages.length,
    );
  });

  it("opens the lightbox from the Vista previa button and returns focus on close", () => {
    render(<ProjectList />);

    const trigger = screen.getAllByRole("button", { name: /^Vista previa de / })[0];
    fireEvent.click(trigger);

    expect(screen.getByRole("dialog").getAttribute("aria-label")).toContain("Optimizador");
    expect(screen.getByText(/^\d+ \/ \d+$/)).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toBe(document.activeElement);
  });

  it("renders the sticky showcase panel tracking the cover of the first card", async () => {
    stubShowcaseRects();
    render(<ProjectList />);

    await screen.findAllByText("Portafolio personal");
    const panel = document.querySelector("[data-active-project]") as HTMLElement;
    expect(panel.getAttribute("data-active-project")).toBe("0");
    // No scroll happens in the test: previewable[0] is the most-worked
    // featured project with screenshots (Optimizador de Excel) after the
    // most-worked-first reorder.
    expect((panel.querySelector("img")?.getAttribute("src") ?? "").includes("optimizador-excel-01")).toBe(
      true,
    );
    // The panel leads with the first previewable project, not with a card
    // that has no cover in the manifest.
    expect(document.querySelector('[data-active-project="0"]')).not.toBeNull();
  });

  it("opens the lightbox from the showcase panel and returns focus to it on close", async () => {
    stubShowcaseRects();
    render(<ProjectList />);

    await screen.findAllByText("Portafolio personal");
    fireEvent.click(
      screen.getByRole("button", { name: "Vista previa" }),
    );
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Vista previa" }),
    ).toBe(document.activeElement);
  });

});
