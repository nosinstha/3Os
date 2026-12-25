import { useState } from "react";
import Intro from "../components/landing/Intro";
import StarField from "../components/landing/StarField";
import WelcomeHero from "../components/landing/WelcomeHero";
import HowItWorks from "../components/landing/HowItWorks";
import GameRules from "../components/landing/GameRules";

export default function Home() {
  const [ready, setReady] = useState(false);

  return (
    <div className="home-page relative isolate overflow-clip bg-white">
      <Intro onDone={setReady} />
      <StarField />
      <WelcomeHero ready={ready} />
      <HowItWorks />
      <GameRules />
    </div>
  );
}