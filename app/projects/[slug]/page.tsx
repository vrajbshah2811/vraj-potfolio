import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCaseStudy } from "@/components/ProjectCaseStudy";
import { site } from "@/lib/content";
import { projectCaseStudies } from "@/lib/project-case-studies";

type ProjectPageProps = {
  params: { slug: string };
};

export function generateStaticParams() {
  return site.projects.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: ProjectPageProps): Metadata {
  const project = site.projects.find((item) => item.slug === params.slug);
  if (!project) return { title: "Project not found" };
  return {
    title: `${project.title} — ${site.name}`,
    description: project.description,
  };
}

export default function ProjectPage({ params }: ProjectPageProps) {
  const project = site.projects.find((item) => item.slug === params.slug);
  const details = projectCaseStudies[params.slug];
  if (!project || !details) notFound();

  return <ProjectCaseStudy project={project} details={details} allProjects={site.projects} />;
}
