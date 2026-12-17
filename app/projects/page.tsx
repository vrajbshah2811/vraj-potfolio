import { ProjectsGallery } from "@/components/ProjectsGallery";
import { RainbowText } from "@/components/RainbowText";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "AI, Machine Learning & Python Projects",
  description: "Explore Vraj Shah's AI and machine-learning projects, including Python, computer vision, RAG, and workflow automation.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <main className="standard-page section-shell">
      <header className="page-heading">
        <p className="section-kicker">SELECTED WORK</p>
        <h1 className="page-title">Ideas made <RainbowText>useful.</RainbowText></h1>
        <p className="section-lead">A few projects where I got to experiment, solve problems and learn by making.</p>
      </header>
      <ProjectsGallery />
    </main>
  );
}