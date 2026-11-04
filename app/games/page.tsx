import { GamesClient } from "./GamesClient";
import { RainbowText } from "@/components/RainbowText";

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