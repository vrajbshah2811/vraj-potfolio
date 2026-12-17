import { Playground } from "@/components/Playground";
import { RainbowText } from "@/components/RainbowText";
import { CuriosityExplorer } from "@/components/CuriosityExplorer";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "About",
  description: "Learn about Vraj Shah through his interactive curiosity page, creative technology experiments, and hands-on playground.",
  path: "/curiosity",
});

export default function CuriosityPage() {
  return (
    <main className="curiosity-page">
      <div className="curiosity-shell">
        <header className="curiosity-heading">
          <p className="section-kicker">A LITTLE PLAY AREA · AHMEDABAD, INDIA</p>
          <h1 className="page-title">Curiosity, <RainbowText>in motion.</RainbowText></h1>
          <p className="section-lead">A personal playground for the things I build, explore, and enjoy. Pick a key, grow a little, and look around.</p>
        </header>
        <Playground showIntro={false} />
        <div className="curiosity-extra">
          <CuriosityExplorer />
        </div>
      </div>
    </main>
  );
}