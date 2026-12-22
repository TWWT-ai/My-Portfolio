/**
 * /projects. Server Component: reads src/lib/projects.ts and hands it to the
 * client grid. Ordering lives in projectsInOrder(), not here.
 */

import { FloatingSprites } from "@/components/pixel_sprites";
import ProjectGrid from "@/components/project_grid";
import { projectsInOrder } from "@/lib/projects";

export const metadata = {
  title: "Projects — Temuulen Wang",
  description: "What I built, how it works and what broke along the way.",
};

export default function ProjectsPage() {
  return (
    <main className="page">
      <FloatingSprites set="projects" />

      {/* The hover picture is bounded by this wrapper. See .theme-region. */}
      <div className="theme-region is-tall">
        <div className="page-head">
          <span className="page-eyebrow">02 — Projects</span>
          <h1 className="page-title">Projects</h1>
          <p className="page-lede">Pick a topic, or open a card for the full story.</p>
        </div>
        <ProjectGrid projects={projectsInOrder()} />
      </div>
    </main>
  );
}
