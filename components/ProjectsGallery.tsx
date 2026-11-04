"use client";

import { useState } from "react";
import { site } from "@/lib/content";
import { ProjectCard } from "./ProjectCard";

const categories = ["All", "AI / ML", "Generative AI", "Agentic AI", "RAG", "Automation", "Computer Vision", "Web Development"];

export function ProjectsGallery() {
  const [active, setActive] = useState("All");
  const projects = site.projects.filter((project) => active === "All" || project.categories.includes(active));

  return (
    <>
      <div className="project-filter-row" role="group" aria-label="Filter projects by category">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={active === category ? "filter-button is-active" : "filter-button"}
            aria-pressed={active === category}
            onClick={() => setActive(category)}
          >
            {category}
          </button>
        ))}
      </div>
      {projects.length ? (
        <div className="project-grid">
          {projects.map((project) => <ProjectCard key={project.title} project={project} />)}
        </div>
      ) : (
        <p className="empty-projects">No project is listed in this category yet.</p>
      )}
    </>
  );
}