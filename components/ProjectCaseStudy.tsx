"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import type { ProjectCaseStudy as ProjectCaseStudyData } from "@/lib/project-case-studies";

type Project = {
  slug: string;
  title: string;
  category: string;
  categories: string[];
  description: string;
  features: string[];
  tech: string[];
  github: string;
  demo: string;
  number: string;
  image?: string;
};

function isRealExternalLink(value: string) {
  if (!value || value.includes("your-github-username")) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function ProjectCaseStudy({
  project,
  details,
  allProjects,
}: {
  project: Project;
  details: ProjectCaseStudyData;
  allProjects: Project[];
}) {
  const [activeGallery, setActiveGallery] = useState<number | null>(null);
  const galleryDialogRef = useRef<HTMLElement>(null);
  const galleryCloseRef = useRef<HTMLButtonElement>(null);
  const currentIndex = allProjects.findIndex((item) => item.slug === project.slug);
  const previous = allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
  const next = allProjects[(currentIndex + 1) % allProjects.length];
  const related = allProjects
    .filter((item) => item.slug !== project.slug && item.categories.some((category) => project.categories.includes(category)))
    .slice(0, 2);
  const visibleRelated = related.length ? related : [next];
  const githubAvailable = isRealExternalLink(project.github);
  const demoAvailable = isRealExternalLink(project.demo);
  const selectedGallery = activeGallery === null ? null : details.gallery[activeGallery];

  useEffect(() => {
    if (activeGallery === null) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    galleryCloseRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveGallery(null);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = galleryDialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [activeGallery]);

  return (
    <main className="case-study section-shell">
      <nav className="case-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        <Link href="/projects">Projects</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{project.title}</span>
      </nav>

      <Link className="case-back-link" href="/projects">← Back to Projects</Link>

      <header className="case-hero">
        <div className="case-hero-copy">
          <div className="case-kicker"><span>{project.number} / CASE STUDY</span><span>{project.category}</span></div>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
          <div className="case-tech-tags">
            {project.tech.map((technology) => <span key={technology}>{technology}</span>)}
          </div>
          <div className="case-hero-actions">
            {githubAvailable && <a className="button button-secondary" href={project.github} target="_blank" rel="noreferrer">GitHub Repository ↗</a>}
            {demoAvailable && <a className="button" href={project.demo} target="_blank" rel="noreferrer">Live Demo ↗</a>}
            {!githubAvailable && !demoAvailable && <span className="case-link-note">Repository and demo links are not available in the project record.</span>}
          </div>
        </div>
        <div className="case-hero-visual">
          <div className="case-visual-heading"><span>PROJECT FLOW</span><span>{project.number}</span></div>
          {project.image ? (
            <div className="case-hero-image">
              <Image
                src={project.image}
                alt={`${project.title} project preview`}
                fill
                sizes="(max-width: 850px) calc(100vw - 64px), 45vw"
              />
            </div>
          ) : (
            <ArchitectureDiagram nodes={details.architecture} label={`${project.title} project flow`} compact />
          )}
          <span className="case-illustration-note">
            {project.image ? "Project image" : "Illustrative workflow · not a product screenshot"}
          </span>
        </div>
      </header>

      <section className="case-section case-overview" id="overview">
        <div className="case-section-heading"><span>01</span><h2>Project overview</h2></div>
        <p className="case-lead">{details.overview}</p>
        <div className="case-two-column">
          <article className="case-info-card">
            <h3>The problem</h3>
            <p>{details.problem}</p>
          </article>
          <article className="case-info-card">
            <h3>Project objectives</h3>
            <ul>{details.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
          </article>
        </div>
      </section>

      <section className="case-section" id="technology">
        <div className="case-section-heading"><span>02</span><h2>Technology stack</h2></div>
        <p className="case-muted">Technologies below are limited to those listed for this project.</p>
        <div className="case-tech-grid">
          {project.tech.map((technology) => (
            <article className="case-tech-card" key={technology}>
              <span className="case-tech-mark" aria-hidden="true">{technology.slice(0, 2).toUpperCase()}</span>
              <div><h3>{technology}</h3><p>{details.technologyRoles[technology]}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="case-section" id="architecture">
        <div className="case-section-heading"><span>03</span><h2>System architecture</h2></div>
        <p className="case-muted">A project-specific flow assembled from the documented description and technologies.</p>
        <div className="case-diagram-panel">
          <ArchitectureDiagram nodes={details.architecture} label={`${project.title} architecture diagram`} />
          <span className="case-illustration-note">Original illustrative diagram · implementation details not listed in the portfolio record are omitted</span>
        </div>
      </section>

      <section className="case-section" id="workflow">
        <div className="case-section-heading"><span>04</span><h2>Working workflow</h2></div>
        <ol className="case-workflow">
          {details.workflow.map((step, index) => (
            <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></li>
          ))}
        </ol>
      </section>

      <section className="case-section" id="features">
        <div className="case-section-heading"><span>05</span><h2>Key features</h2></div>
        <div className="case-feature-grid">
          {project.features.map((feature, index) => (
            <article className="case-feature-card" key={feature}>
              <span>0{index + 1}</span><p>{feature}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="case-section" id="implementation">
        <div className="case-section-heading"><span>06</span><h2>Technical implementation</h2></div>
        <div className="case-prose-card">
          {details.implementation.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      <section className="case-section" id="gallery">
        <div className="case-section-heading"><span>07</span><h2>Visual gallery</h2></div>
        <p className="case-muted">No application screenshots are included in the available project assets. These original diagrams illustrate the documented concepts and are not screenshots.</p>
        <div className="case-gallery-grid">
          {details.gallery.map((item, index) => (
            <button className="case-gallery-card" key={item.title} type="button" onClick={() => setActiveGallery(index)} aria-label={`Enlarge illustration: ${item.title}`}>
              <span className="case-gallery-label">ILLUSTRATION · NOT A SCREENSHOT</span>
              <ArchitectureDiagram nodes={item.nodes} label={item.title} compact />
              <strong>{item.title}</strong>
              <span>{item.caption}</span>
              <span className="case-gallery-open">Enlarge ↗</span>
            </button>
          ))}
        </div>
      </section>

      <section className="case-section case-two-column" id="reflection">
        <article className="case-info-card">
          <div className="case-section-heading"><span>08</span><h2>Challenges & solutions</h2></div>
          <p>{details.challenges}</p>
        </article>
        <article className="case-info-card">
          <div className="case-section-heading"><span>09</span><h2>What I learned</h2></div>
          <ul>{details.learnings.map((learning) => <li key={learning}>{learning}</li>)}</ul>
          <p className="case-small-note">Takeaways reflect the documented project scope; a separate retrospective was not included in the source notes.</p>
        </article>
      </section>

      <section className="case-section case-related" id="project-links">
        <div className="case-section-heading"><span>10</span><h2>Explore more</h2></div>
        <div className="case-related-grid">
          {visibleRelated.map((item) => (
            <Link className="case-related-card" href={`/projects/${item.slug}`} key={item.slug}>
              <span>{item.number} / {item.category}</span><strong>{item.title}</strong><span>View case study ↗</span>
            </Link>
          ))}
        </div>
        <div className="case-project-nav">
          <Link href={`/projects/${previous.slug}`}><span>← Previous project</span><strong>{previous.title}</strong></Link>
          <Link href={`/projects/${next.slug}`}><span>Next project →</span><strong>{next.title}</strong></Link>
        </div>
        <Link className="button button-secondary case-all-projects" href="/projects">Back to All Projects</Link>
      </section>

      {selectedGallery && (
        <div className="case-gallery-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setActiveGallery(null);
        }}>
          <section ref={galleryDialogRef} className="case-gallery-dialog" role="dialog" aria-modal="true" aria-labelledby="gallery-dialog-title">
            <button ref={galleryCloseRef} className="case-gallery-close" type="button" onClick={() => setActiveGallery(null)} aria-label="Close enlarged illustration">×</button>
            <span className="case-gallery-label">ILLUSTRATION · NOT A SCREENSHOT</span>
            <h2 id="gallery-dialog-title">{selectedGallery.title}</h2>
            <ArchitectureDiagram nodes={selectedGallery.nodes} label={`${selectedGallery.title} enlarged diagram`} />
            <p>{selectedGallery.caption}</p>
          </section>
        </div>
      )}
    </main>
  );
}
