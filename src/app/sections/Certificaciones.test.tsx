// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Certificaciones } from "./Certificaciones";
import { certificates } from "@/data/certificates";
import { dictionary } from "@/i18n/dictionary";

/**
 * Certifications section: only the credentials with a verification link are
 * featured on top (S2) — a section that promises "verifiable credentials"
 * cannot lead with ones nobody can check. Everything else stays listed
 * behind a native <details> expander (no JS), so no entry is lost.
 */

describe("Certificaciones", () => {
  it("features only the certifications that have a verification link", () => {
    render(<Certificaciones t={dictionary.es} lang="es" />);

    const featuredList = document.querySelector("section#certificaciones ul") as HTMLElement;
    const cards = featuredList.querySelectorAll("li");
    const verifiable = certificates.filter((certificate) => certificate.featured && certificate.url);

    expect(cards.length).toBe(verifiable.length);
    expect(within(featuredList).getAllByRole("link", { name: "Verificar" }).length).toBe(cards.length);

    // The ones without a link are not lost: they live behind the expander.
    const details = document.querySelector("details") as HTMLElement;
    expect(details.textContent).toContain("Google Associate Cloud Engineer");
  });

  it("features the CV certifications that can be verified", () => {
    render(<Certificaciones t={dictionary.es} lang="es" />);

    expect(screen.getByText("AI Engineer for Developers Associate (AIED)")).toBeTruthy();
    expect(screen.getByText("Google Associate Cloud Engineer")).toBeTruthy();
    expect(screen.getByText("AI+ Foundation")).toBeTruthy();
    expect(screen.getByText("SQL Fundamentals")).toBeTruthy();

    const verify = screen.getAllByRole("link", { name: "Verificar" });
    expect(verify.some((a) => (a.getAttribute("href") ?? "").includes("AIEDA0012651489251"))).toBe(true);
    expect(verify.some((a) => (a.getAttribute("href") ?? "").includes("26acbb4e"))).toBe(true);
  });

  it("hides the remaining certifications behind the Ver todas expander", () => {
    const { container } = render(<Certificaciones t={dictionary.es} lang="es" />);

    const details = container.querySelector("details");
    expect(details).toBeTruthy();
    // The count is derived from the rule, not hardcoded: everything that is
    // not a verifiable featured credential lives here.
    const featuredCount = certificates.filter((c) => c.featured && c.url).length;
    expect(screen.getByText(/Ver todas/).textContent).toContain(
      `(+${certificates.length - featuredCount} certificaciones más)`,
    );

    const expanded = details?.querySelectorAll("li");
    expect(expanded?.length).toBe(certificates.length - featuredCount);
    expect(details?.textContent).toContain("GitHub Foundations");
    expect(details?.textContent).toContain("Aprende SQL");
  });

  it("marks every item with its issuer", () => {
    const { container } = render(<Certificaciones t={dictionary.es} lang="es" />);

    expect(container.textContent).toContain("DataCamp");
    expect(container.textContent).toContain("Certificados IT");
    expect(container.textContent).toContain("Google · Coursera");
  });
});
