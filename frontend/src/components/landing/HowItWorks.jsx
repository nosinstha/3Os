import { useEffect, useState } from "react";
import Container from "../layout/Container";
import { Divider } from "./GameRules";
import HowItWorksCard from "./HowItWorksCard";

const tile =
  "relative z-10 rounded-2xl border border-[#8450E8]/30 bg-white px-3 py-2 text-center shadow-sm dark:border-[#9B78E8]/40 dark:bg-black sm:px-8 sm:py-6";


const steps = [
  {
    title: "Join a room",
    text: "Sign in, then create or join a room with a 6-digit code, link or friend invite.",
    demo: (
      <div className="relative z-10 text-center">
        <p className="mb-5 text-sm font-medium text-slate-500 dark:text-slate-400 sm:text-base">
          Room code
        </p>
        <div className="flex gap-1.5 sm:gap-2.5">
          {[..."482913"].map((digit, i) => (
            <span
              key={i}
              className="relative z-10 flex h-11 w-8 items-center justify-center rounded-lg border border-[#8450E8]/35 bg-white text-lg font-bold text-slate-900 shadow-sm dark:border-[#9B78E8]/40 dark:bg-black dark:text-white sm:h-20 sm:w-14 sm:text-4xl"
            >
              {digit}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Get your word",
    text: "Civilians receive the secret word. Imposters only get a hint.",
    demo: (
      <div className="relative z-10 flex gap-3 sm:gap-5">
        <div className={tile}>
          <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">Civilian sees</p>
          <p className="mt-1 font-hero text-lg font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Pizza
          </p>
        </div>
        <div className={`${tile} border-dashed`}>
          <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">Imposter sees</p>
          <p className="mt-1 font-hero text-lg font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            Food
          </p>
        </div>
      </div>
    ),
  },
  {
    title: "Drop a clue",
    text: "You have 30 seconds to type a one-word clue without giving the word away.",
    demo: (
      <div className="relative z-10 flex w-52 flex-col items-center gap-3 sm:w-80 sm:gap-4">
        <p className={`${tile} w-full font-hero text-lg font-extrabold sm:text-4xl`}>Cheesy</p>
        <div className="h-2 w-full overflow-hidden rounded-full bg-brand-100 dark:bg-slate-700">
          <div className="h-full w-2/3 rounded-full bg-brand-600" />
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">20 seconds left</p>
      </div>
    ),
  },
  {
    title: "Vote and win",
    text: "Chat and vote within 60 seconds. 4 or more votes eliminates a player.",
    demo: (
      <div className="relative z-10 flex w-56 flex-col gap-3 sm:w-96 sm:gap-4">
        {[["Player 3", 4], ["Player 1", 1], ["Player 5", 1]].map(([name, votes]) => (
          <div
            key={name}
            className="flex items-center gap-3 text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base"
          >
            <span className="w-20">{name}</span>
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-brand-100 dark:bg-slate-700">
              <span
                className="block h-full rounded-full bg-brand-600"
                style={{ width: `${votes * 25}%` }}
              />
            </span>
            <span className="w-4">{votes}</span>
          </div>
        ))}
      </div>
    ),
  },
];

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const [hint, setHint] = useState(null);
  const { title, text, demo } = steps[active];

  // scroll to the section if the link has #how or #rules
  useEffect(() => {
    const { hash } = window.location;
    if (hash !== "#how" && hash !== "#rules") return;

    const id = setTimeout(
      () => document.getElementById(hash.slice(1))?.scrollIntoView(),
      300
    );

    return () => clearTimeout(id);
  }, []);

  // left half goes back, right half goes forward
  function sideOf(e) {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    return e.clientX - left < width / 2 ? "prev" : "next";
  }

  function turn(e) {
    const step = sideOf(e) === "next" ? 1 : -1;
    setActive((i) => (i + step + steps.length) % steps.length);
  }

  // show the Next/Prev label beside the mouse
  function track(e) {
    const side = e.pointerType === "mouse" && !e.target.closest("button") && sideOf(e);
    if (!side) return setHint(null);
    const box = e.currentTarget.getBoundingClientRect();
    setHint({ side, x: e.clientX - box.left, y: e.clientY - box.top });
  }

  function select(e, i) {
    e.stopPropagation(); // don't also turn the page
    setActive(i);
  }

  return (
    <section
      onClick={turn}
      onPointerMove={track}
      onPointerLeave={() => setHint(null)}
      className={`${hint ? "cursor-pointer" : ""} home-plain relative select-none py-14 font-ui text-slate-900 dark:text-slate-100 sm:py-20`}
    >
      {hint && (
        <span
          aria-hidden="true"
          style={{ left: hint.x, top: hint.y }}
          className={`pointer-events-none absolute z-20 mt-4 whitespace-nowrap rounded-full bg-brand-600 px-3 py-1 text-sm font-bold text-white shadow-lg ${
            hint.side === "next" ? "-translate-x-full" : ""
          }`}
        >
          {hint.side === "next" ? "Next →" : "← Prev"}
        </span>
      )}

      <Container className="max-sm:px-8!">
        <div id="how" className="scroll-mt-24">
          <Divider />
        </div>

        <h2 className="text-center font-hero text-xl font-extrabold tracking-wide sm:text-4xl lg:text-5xl">
          How it works
        </h2>

        <div className="mx-auto mt-8 grid max-w-4xl gap-3 sm:mt-14 lg:grid-cols-2 lg:gap-x-12">
          <HowItWorksCard number={active + 1} title={title} text={text} demo={demo} />

          {/* step number buttons */}
          <div className="flex items-center justify-center gap-2 lg:self-start lg:justify-start">
            {steps.map((step, i) => (
              <button
                key={step.title}
                type="button"
                onClick={(e) => select(e, i)}
                aria-label={`Step ${i + 1}: ${step.title}`}
                aria-pressed={i === active}
                className={`size-9 cursor-pointer sm:size-10 rounded-full border text-sm font-bold transition ${
                  i === active
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-[#8450E8]/30 bg-white text-slate-900 hover:border-brand-500 dark:border-[#9B78E8]/40 dark:bg-black dark:text-slate-100 dark:hover:border-brand-400"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}