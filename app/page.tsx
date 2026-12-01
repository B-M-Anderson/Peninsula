import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import LeafLogo from "./components/brand/LeafLogo";
import { Button, Dotted, TextLink, statusLabel } from "./components/ui";
import { typeset } from "./lib/typeset";
import { openGraphFor } from "./lib/og";
import { featuredProjects, projectSlug, publishedProjects, statusOf, summaryOf, type Project } from "./data/projects";
import { EDUCATION, EXPERIENCE } from "./data/experience";
// YT/SUBSTACK OFF
// import { postLabel } from "./data/posts";
// YT/SUBSTACK OFF
// import { getPosts } from "./lib/posts";
import {
  BLURB,
  CONTACT_MAILTO,
  CURRENTLY,
  GITHUB_URL,
  LINKEDIN_URL,
  RESUME_PATH,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  SUBSTACK_URL,
  YOUTUBE_URL,
  X_URL,
} from "./data/site";

// The page is built once and refreshed every 15 minutes so the Posts list is in
// the HTML on first paint (see app/lib/posts.ts).
export const revalidate = 900;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: openGraphFor("/"),
};

// YT/SUBSTACK OFF
// function postDate(iso: string): string {
//   const [y, m, d] = iso.split("-").map(Number);
//   if (!y || !m || !d) return iso;
//   return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
// }

/** The note at a project's right edge: its year, led by its status until it is complete. */
function projectWhen(p: Project): string {
  const status = statusOf(p);
  const year = String(new Date(p.date).getFullYear());
  return status === "complete" ? year : `${statusLabel[status]} · ${year}`;
}

/**
 * The front page reads like a resume: who I am and what I'm looking for, then
 * experience, selected projects and education, as text under ruled headings.
 */
export default async function HomePage() {
  // YT/SUBSTACK OFF
  // const posts = [...(await getPosts())].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  // Structured data: who this site is about, and the profiles it links to.
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_NAME,
    url: SITE_URL,
    jobTitle: "Biomedical engineering senior",
    affiliation: { "@type": "CollegeOrUniversity", name: "Iowa State University" },
    sameAs: [GITHUB_URL, LINKEDIN_URL, YOUTUBE_URL, X_URL, SUBSTACK_URL].filter(Boolean),
  };

  return (
    <main id="main" tabIndex={-1} className="pg home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />

      {/* The leaf grown for this visit, left of the introduction (above it on a phone). */}
      <section className="home-hero" aria-labelledby="home-name">
        <div className="home-leaf">
          <LeafLogo />
        </div>
        <div className="home-intro">
          <p className="home-tagline">
            <Dotted items={[...SITE_TAGLINE.split(" · "), "Ames, IA"]} />
          </p>
          <h1 id="home-name" className="home-name">{SITE_NAME}</h1>
          <div>
            <p className="home-ask-label">Looking for</p>
            <p className="home-ask">{typeset(CURRENTLY.lookingFor)}</p>
          </div>
          <p className="home-blurb">{typeset(BLURB)}</p>
          <div className="home-links">
            <Button variant="primary" href={RESUME_PATH} newTab iconLeft={<FileText size={15} />}>
              Resume (PDF)
            </Button>
            <TextLink href={CONTACT_MAILTO}>Email</TextLink>
            <TextLink href={LINKEDIN_URL} rel="me">LinkedIn</TextLink>
            <TextLink href={GITHUB_URL} rel="me">GitHub</TextLink>
          </div>
        </div>
      </section>

      {/* One column; two on a wide screen (see .home-body). */}
      <div className="home-body">
        <section className="home-sec" aria-labelledby="home-experience">
          <h2 id="home-experience">Experience</h2>
          <ul className="home-list">
            {EXPERIENCE.map((e) => (
              <li key={e.role} className="home-entry">
                <div className="home-entry-top">
                  <h3>{e.role}</h3>
                  <span className="home-when">{e.when}</span>
                </div>
                <p className="home-org">{e.org}</p>
                {e.points.length > 1 ? (
                  <ul className="home-points">
                    {e.points.map((point) => <li key={point}>{typeset(point)}</li>)}
                  </ul>
                ) : (
                  <p>{typeset(e.points[0] ?? "")}</p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="home-sec" aria-labelledby="home-projects">
          <h2 id="home-projects">Selected projects</h2>
          <div>
            <ul className="home-list">
              {featuredProjects().map((p) => (
                <li key={p.title} className="home-entry">
                  <Link href={`/projects/${projectSlug(p)}`} className="home-entry-link">
                    <div className="home-entry-top">
                      <h3>{p.title}</h3>
                      <span className="home-when">{projectWhen(p)}</span>
                    </div>
                    <p>{summaryOf(p)}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="home-more">
              <TextLink href="/projects" arrow>{`All ${publishedProjects.length} projects`}</TextLink>
            </p>
          </div>
        </section>

        {/* YT/SUBSTACK OFF
        <section className="home-sec" aria-labelledby="home-posts">
          <h2 id="home-posts">Posts</h2>
          <div>
            {posts.length ? (
              <ul className="home-list">
                {posts.map((p) => (
                  <li key={`${p.date}-${p.url}`} className="home-entry">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="home-entry-link">
                      <div className="home-entry-top">
                        <h3>{p.title}</h3>
                        <span className="home-when">{postLabel(p)} · {postDate(p.date)}</span>
                      </div>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Nothing published yet.</p>
            )}
            <p className="home-more">
              <TextLink href="/posts" arrow>All posts</TextLink>
            </p>
          </div>
        </section>
        */}

        <section className="home-sec" aria-labelledby="home-education">
          <h2 id="home-education">Education</h2>
          <div className="home-entry">
            <div className="home-entry-top">
              <h3>{EDUCATION.degree}</h3>
              <span className="home-when">{EDUCATION.when}</span>
            </div>
            <p className="home-org">
              <Dotted items={[EDUCATION.school, EDUCATION.minor]} />
            </p>
            <p className="home-more">
              <TextLink href="/about" arrow>Skills and background</TextLink>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
