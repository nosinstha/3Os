import { useEffect, useRef, useState } from "react";
import { Users, Drama, Clock, Trophy, Search, Play, Pause, Volume2, VolumeX } from "lucide-react";
import Container from "../layout/Container";
import StarPile from "./StarPile";
import GameRulesCard from "./GameRulesCard";

const rules = [
  {
    at: 0,
    icon: Users,
    title: "Room size",
    text: "4 to 10 players. A 2-minute countdown starts at 6. Hosts can kick or mute.",
  },
  {
    at: 2,
    icon: Clock,
    title: "Timers",
    text: "30s per clue, 60s to discuss and vote. 4 or more votes eliminates a player.",
  },
  {
    at: 4,
    icon: Drama,
    title: "Roles",
    text: "1 to 3 Imposters. Civilians get the secret word; Imposters get a hint.",
  },
  {
    at: 6,
    icon: Trophy,
    title: "Winning",
    text: "Civilians vote out all Imposters. Imposters survive every round or guess the word.",
  },
];

// line with a search icon between sections
export function Divider() {
  const line = (angle) => ({
    backgroundImage: `linear-gradient(${angle}deg, transparent, #8450e8)`,
  });

  return (
    <div aria-hidden="true" className="mb-8 flex items-center gap-4 sm:mb-16">
      <span className="h-px flex-1" style={line(90)} />
      <span className="flex size-10 items-center sm:size-12 justify-center rounded-full border-2 border-brand-600">
        <Search className="size-5 text-brand-600" />
      </span>
      <span className="h-px flex-1" style={line(270)} />
    </div>
  );
}

export default function GameRules() {
  const video = useRef(null);
  const stopped = useRef(false); // true if the user paused it

  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const active = rules.findLastIndex((rule) => time >= rule.at);

  // play only while the video is on screen
  useEffect(() => {
    const el = video.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          el.pause();
        } else if (!still && !stopped.current) {
          el.play().catch(() => {});
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // play or pause
  function toggle() {
    const el = video.current;
    stopped.current = !el.paused;

    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }

  // jump to the chosen rule in the video
  function jump(at) {
    stopped.current = false;
    video.current.currentTime = at;
    setTime(at);
    video.current.play().catch(() => {});
  }

  // progress bar value for each card
  function progress(i) {
    if (i < active) return 100;
    if (i > active) return 0;

    const end = rules[i + 1]?.at ?? 8;
    return Math.min(100, ((time - rules[i].at) / (end - rules[i].at)) * 100);
  }

  const control =
    "flex size-11 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur";

  return (
    <section className="home-plain relative pt-6 font-ui text-slate-900 sm:pt-20">
      <Container className="max-sm:px-8!">
        <Divider />

        <h2
          id="rules"
          className="scroll-mt-24 text-center font-hero text-xl font-extrabold tracking-wide sm:text-4xl lg:text-5xl"
        >
          Game rules
        </h2>

        <div className="relative mx-auto mt-8 max-w-4xl overflow-hidden rounded-2xl shadow-2xl sm:rounded-3xl shadow-brand-700/30">
          <video
            ref={video}
            src="/videos/3OsIntroVid.mp4"
            muted={muted}
            loop
            playsInline
            preload="metadata"
            aria-label="A team works out who the imposter is"
            onClick={toggle}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            className="block h-40 w-full cursor-pointer object-cover object-[50%_35%] sm:h-64 lg:h-80"
          />

          <div className="absolute bottom-3 right-3 flex gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? "Pause video" : "Play video"}
              className={control}
            >
              {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
            </button>

            <button
              type="button"
              onClick={() => setMuted(!muted)}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              className={control}
            >
              {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </button>
          </div>
        </div>

        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-3 sm:mt-14 lg:grid-cols-4">
          {rules.map(({ at, icon, title, text }, i) => (
            <GameRulesCard
              key={title}
              icon={icon}
              title={title}
              text={text}
              active={i === active}
              progress={progress(i)}
              onClick={() => jump(at)}
            />
          ))}
        </div>

        <p aria-live="polite" className="mt-4 min-h-12 text-center text-sm text-slate-600 sm:hidden">
          {rules[active].text}
        </p>
      </Container>

      <StarPile />
    </section>
  );
}