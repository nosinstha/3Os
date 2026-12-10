import { LogIn, IdCard, Timer, Vote } from "lucide-react";
import Container from "../layout/Container";
import StepCard from "./StepCard";

const steps = [
  {
    icon: LogIn,
    title: "Log In & Hop Into a Room",
    description:
      "Sign in or create an account, then start or join a public/private room using a 6-digit code, link, or friend invite.",
  },
  {
    icon: IdCard,
    title: "Get Your Secret Word or Hint",
    description:
      "Civilians receive the secret word; Imposters get a hint. Chat has a word-leak filter so nobody accidentally spoils it.",
  },
  {
    icon: Timer,
    title: "Drop a Clue in 30 Seconds",
    description:
      "Take turns in a shuffled order typing a one-word clue—specific enough to show you know it, tricky enough not to hand it to the Imposter.",
  },
  {
    icon: Vote,
    title: "Chat, Vote & Win Together",
    description:
      "Talk it out in chat with emojis and vote within 60 seconds. Players with 4+ votes become spectators. Civilians win by catching all Imposters; Imposters win by surviving all rounds or guessing the word.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 border-t border-slate-200 py-16 sm:py-20">
      <Container>
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          How It Works
        </h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          Jump in with friends in just a few simple steps.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <StepCard
              key={step.title}
              icon={step.icon}
              step={index + 1}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}