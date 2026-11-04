import { ProjectsGallery } from "@/components/ProjectsGallery";
import { RainbowText } from "@/components/RainbowText";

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