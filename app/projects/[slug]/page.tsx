import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCaseStudy } from "@/components/ProjectCaseStudy";
import { site } from "@/lib/content";
import { projectCaseStudies } from "@/lib/project-case-studies";
import { createPageMetadata } from "@/lib/seo";

type ProjectPageProps = {
  params: { slug: string };
};

export function generateStaticParams() {
  return site.projects.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: ProjectPageProps): Metadata {
  const project = site.projects.find((item) => item.slug === params.slug);
  if (!project) return { title: "Project not found" };
  return createPageMetadata({
    title: project.title,
    description: `${project.description} Project details and implementation by Vraj Shah.`,
    path: `/projects/${project.slug}`,
  });
}

export default function ProjectPage({ params }: ProjectPageProps) {
  const project = site.projects.find((item) => item.slug === params.slug);
  const details = projectCaseStudies[params.slug];
  if (!project || !details) notFound();

  return <ProjectCaseStudy project={project} details={details} allProjects={site.projects} />;
}
