import { Users, Drama, Clock, ShieldCheck } from "lucide-react";
import Container from "../layout/Container";
import StepCard from "./StepCard";

const rules = [
  {
    icon: Users,
    title: "Room Size & Start",
    description:
      "Holds up to 10 players. Needs at least 4 players to start, and a 2-minute countdown starts automatically at 6 players. Hosts can kick or mute disruptive players.",
  },
  {
    icon: Drama,
    title: "Roles & Imposters",
    description:
      "1 to 3 Imposters depending on room size. Civilians get the secret word; Imposters get a hint.",
  },
  {
    icon: Clock,
    title: "Timers & Elimination",
    description:
      "Shuffled turn order each round with 30 seconds per clue and 60 seconds for discussion and voting. 4 or more votes eliminates a player to watch-only mode.",
  },
  {
    icon: ShieldCheck,
    title: "How to Win",
    description:
      "Civilians win if all Imposters are voted out before rounds finish. Imposters win if they survive all rounds or guess the secret word.",
  },
];

export default function GameRules() {
  return (
    <section id="rules" className="scroll-mt-16 border-t border-slate-200 py-16 sm:py-20">
      <Container>
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Game Rules
        </h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          Simple rules so everyone can jump right in.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {rules.map((rule) => (
            <StepCard
              key={rule.title}
              icon={rule.icon}
              title={rule.title}
              description={rule.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}