import { GamesClient } from "./GamesClient";
import { RainbowText } from "@/components/RainbowText";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Mini Games",
  description: "Play five lightweight browser games in Vraj Shah's portfolio, built for a quick and playful break.",
  path: "/games",
});

export default function GamesPage() {
  return (
    <main className="standard-page section-shell games-page">
      <header className="page-heading">
        <p className="section-kicker">THE MINI ARCADE</p>
        <h1 className="page-title">Take a <RainbowText>play break.</RainbowText></h1>
        <p className="section-lead">Five small games. No downloads, no leaderboard, just a quick reset.</p>
      </header>
      <GamesClient />
    </main>
  );
}