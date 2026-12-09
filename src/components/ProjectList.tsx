"use client";

import { useRef, useState, useMemo } from "react";
import { featuredGitHubProjects } from "@/data/github";
import type { Project } from "@/types/project";
import { ProjectCard } from "./ProjectCard";
import { ProjectLightbox } from "./ProjectLightbox";
import { ProjectShowcase } from "./ProjectShowcase";
import { useLang, useT } from "@/i18n/LanguageProvider";
import { pickLocalized } from "@/i18n/localize";

/**
 * Union of technologies across the featured projects (WU-B): the chip row
 * is derived purely from data, in first-appearance order.
 */
function featuredTechnologies() {
  const seen = new Set<string>();
  for (const project of featuredGitHubProjects) {
    for (const technology of project.technologies) {
      seen.add(technology);
    }
  }
  return [...seen];
}

function chipClasses(active: boolean) {
  return [
    "rounded-full border px-3 py-1 text-xs font-medium",
    "transition-colors duration-150",
    active
      ? "border-accent bg-accent-soft text-accent"
      : "border-line text-ink-muted hover:border-accent hover:text-ink",
  ].join(" ");
}

function cardMatchesTech(project: Project, activeTech: string | null) {
  if (activeTech === null) return true;
  const needle = activeTech.toLowerCase();
  return project.technologies.some(
    (technology) => technology.toLowerCase() === needle,
  );
}

function cardMatchesEstado(
  project: Project,
  activeEstado: "todas" | "production" | "development",
) {
  if (activeEstado === "todas") return true;
  return project.status === activeEstado;
}

/**
 * S8 — the dynamic layer is gone. GET /api/projects answered with an empty
 * array, so the list rendered a spinner that resolved into nothing while the
 * three featured projects already lived in src/data/github.ts. The section
 * now renders that bundled data directly: no fetch, no loading state, no
 * error banner to retry.
 */
export function ProjectList() {
  return <ProjectItems projects={featuredGitHubProjects} />;
}

function ProjectItems({ projects }: { projects: Project[] }) {
  const t = useT();
  const { lang } = useLang();
  const localized = useMemo(
    () => projects.map((project) => pickLocalized(project, lang)),
    [projects, lang],
  );
  // WU-B: tech-chip filter, single-select, chips = union of the featured
  // projects' technologies + a "Todas" reset chip.
  const [activeTech, setActiveTech] = useState<string | null>(null);
  // Rebrand 10: maturity filter (Capturas protagonistas artboard) combined
  // with the tech filter — a card shows when it passes both.
  const [activeEstado, setActiveEstado] = useState<"todas" | "production" | "development">("todas");
  // portfolio-motion: sticky showcase panel + preview lightbox.
  const [lightboxProject, setLightboxProject] = useState<Project | null>(null);
  const previewTriggerRef = useRef<HTMLButtonElement | null>(null);
  const technologies = featuredTechnologies();

  const openLightbox =
    (project: Project) => (event: React.MouseEvent<HTMLButtonElement>) => {
      // Event handlers may read refs (house rule: never during render).
      previewTriggerRef.current = event.currentTarget;
      setLightboxProject(project);
    };

  const openFromShowcase =
    (project: Project, event: React.MouseEvent<HTMLButtonElement>) => {
      previewTriggerRef.current = event.currentTarget;
      setLightboxProject(project);
    };

  const prodCount = localized.filter((project) => project.status === "production").length;
  const devCount = localized.filter((project) => project.status === "development").length;

  return (
    <div className="flex flex-col gap-5">
      {/* Resumen (rebrand 10 · capturas protagonistas). */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-line bg-paper-raised px-5 py-3.5 text-[13px] text-ink-muted">
        <span><b className="font-display text-2xl font-normal text-accent">{localized.length}</b> {t.sections.projects.count.projects}</span>
        <span><b className="font-display text-2xl font-normal text-accent">{prodCount}</b> {t.sections.projects.count.production}</span>
        <span><b className="font-display text-2xl font-normal text-accent">{devCount}</b> {t.sections.projects.count.development}</span>
      </div>
      {/* Filtro por madurez (rebrand 10). */}
      <div
        role="group"
        aria-label={t.sections.projects.filterState}
        className="flex flex-wrap gap-1.5"
      >
        {(
          [
            { label: t.sections.projects.all, value: "todas" },
            { label: t.sections.projects.production, value: "production" },
            { label: t.sections.projects.development, value: "development" },
          ] as const
        ).map((chip) => (
          <button
            key={chip.value}
            type="button"
            aria-pressed={activeEstado === chip.value}
            onClick={() => setActiveEstado(chip.value)}
            className={chipClasses(activeEstado === chip.value)}
          >
            {chip.label}
          </button>
        ))}
      </div>
      <div
        role="group"
        aria-label={t.sections.projects.filterTech}
        className="flex flex-wrap gap-1.5"
      >
        <button
          type="button"
          aria-pressed={activeTech === null}
          onClick={() => setActiveTech(null)}
          className={chipClasses(activeTech === null)}
        >
          {t.sections.projects.all}
        </button>
        {technologies.map((technology) => (
          <button
            key={technology}
            type="button"
            aria-pressed={activeTech === technology}
            onClick={() =>
              setActiveTech(activeTech === technology ? null : technology)
            }
            className={chipClasses(activeTech === technology)}
          >
            {technology}
          </button>
        ))}
      </div>
      {/* Showcase-sticky panel (desktop) beside the scroll-tracked list. */}
      <div className="gap-10 md:grid md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <ProjectShowcase
          projects={localized}
          onOpenPreview={openFromShowcase}
        />
        <ol className="space-y-4">
          {localized.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index + 1}
              attenuated={!cardMatchesTech(project, activeTech) || !cardMatchesEstado(project, activeEstado)}
              onPreview={
                project.images && project.images.length > 0
                  ? openLightbox(project)
                  : undefined
              }
            />
          ))}
        </ol>
      </div>
      {lightboxProject ? (
        <ProjectLightbox
          key={lightboxProject.id}
          project={lightboxProject}
          onClose={() => setLightboxProject(null)}
          triggerRef={previewTriggerRef}
        />
      ) : null}
    </div>
  );
}
