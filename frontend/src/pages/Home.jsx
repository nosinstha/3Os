import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import GameRules from "../components/landing/GameRules";

export default function Home() {
  return (
    <div className="bg-brand-50">
      <Hero />
      <HowItWorks />
      <GameRules />
    </div>
  );
}