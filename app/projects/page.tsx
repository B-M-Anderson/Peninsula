import type { Metadata } from "next";
import Thumb from "../components/Thumb";
import Link from "next/link";
import PageFrame from "../components/PageFrame";
import ProjectsGrid, { type GridRow } from "./ProjectsGrid";
import { Dotted, statusLabel } from "../components/ui";
import { projectCounts, projectSlug, publishedProjects, statusOf, summaryOf, type Project } from "../data/projects";
import { openGraphFor } from "../lib/og";

const description = "Everything I've built or fixed, with what it's made of and how far along it is.";

export const metadata: Metadata = {
  title: "Projects",
  description,
  alternates: { canonical: "/projects" },
  openGraph: openGraphFor("/projects", description),
};

function ledger(): string[] {
  const years = publishedProjects
    .map((p) => new Date(p.date).getFullYear())
    .filter((y) => Number.isFinite(y));
  const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : "";
  const n = publishedProjects.length;
  const c = projectCounts();
  // Every project lands in exactly one of these, so the ledger adds up to n.
  const parts = [`${n} ${n === 1 ? "project" : "projects"}`, span, `${c.byStatus.complete} complete`, `${c.inProgress} in progress`];
  if (c.byStatus.shelved) parts.push(`${c.byStatus.shelved} shelved`);
  if (c.byStatus.terminated) parts.push(`${c.byStatus.terminated} stopped`);
  if (c.latestLabel) parts.push(`updated ${c.latestLabel}`);
  return parts;
}

// Entries are rendered here, on the server: the client grid only filters and sorts them.
function gridRow(p: Project): GridRow {
  const status = statusOf(p);
  const id = projectSlug(p);
  const group = status === "complete" ? "complete" : status === "ongoing" || status === "wip" ? "progress" : "other";
  return {
    id,
    dateMs: new Date(p.date).getTime() || 0,
    completion: p.completion ?? 0,
    group,
    card: (
      <Link href={`/projects/${id}`} className="proj-entry">
        <div className="proj-entry-top">
          <Thumb project={p} size={28} />
          <h2 className="proj-entry-title">{p.title}</h2>
        </div>
        <p className="md-label proj-entry-meta">
          <Dotted items={[p.date, statusLabel[status], status !== "complete" && p.completion !== undefined ? `${p.completion}% done` : null]} />
        </p>
        <p className="proj-entry-sum">{summaryOf(p)}</p>
        <p className="proj-entry-skills">
          <Dotted items={(p.importantSkills?.length ? p.importantSkills : p.skills).slice(0, 4)} />
        </p>
      </Link>
    ),
  };
}

/* /projects is an index: one text entry per project, filterable and sortable, each
   leading to that project's own page (app/projects/[slug]/page.tsx). */
export default function ProjectsPage() {
  return (
    <PageFrame title="Projects" subtitle={<Dotted items={ledger()} />} maxWidth={760}>
      <ProjectsGrid rows={publishedProjects.map(gridRow)} />
    </PageFrame>
  );
}
