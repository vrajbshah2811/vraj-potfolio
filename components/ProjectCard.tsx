"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

type Project = {
  slug: string;
  title: string;
  category: string;
  categories: string[];
  description: string;
  features: string[];
  tech: string[];
  number: string;
  color: string;
  image?: string;
};

export function ProjectCard({ project }: { project: Project }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.article className={`project-card ${project.color}`} whileHover={reducedMotion ? undefined : { y: -5 }}>
      <Link
        className="project-card-link"
        href={`/projects/${project.slug}`}
        aria-label={`View case study: ${project.title}`}
      >
        <div className="project-top">
          <span>{project.category}</span>
          <span>{project.number}</span>
        </div>
        <div className={`project-art project-art-${project.color}`} aria-hidden="true">
          {project.image ? (
            <Image
              className="project-art-image"
              src={project.image}
              alt=""
              fill
              sizes="(max-width: 700px) calc(100vw - 34px), (max-width: 850px) 50vw, 33vw"
            />
          ) : (
            <><span>{project.number}</span><i /><i /><i /></>
          )}
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <ul className="project-card-features">
          {project.features.slice(0, 3).map((feature) => <li key={feature}>{feature}</li>)}
        </ul>
        <div className="chips">
          {project.tech.map((technology) => <span key={technology}>{technology}</span>)}
        </div>
        <span className="project-card-cta">View Case Study <span aria-hidden="true">↗</span></span>
      </Link>
    </motion.article>
  );
}
