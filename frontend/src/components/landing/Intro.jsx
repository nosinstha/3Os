import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import LogoMark from "./LogoMark";

gsap.registerPlugin(useGSAP);

const KEY = "3os-intro-seen";

function shouldSkip() {
  return sessionStorage.getItem(KEY) === "yes" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Intro({ onDone }) {
  const [done, setDone] = useState(shouldSkip);
  const root = useRef(null);

  useEffect(() => {
    if (done) onDone(true);
  }, [done, onDone]);

  useGSAP(
    () => {
      if (done) return;
      const mark = root.current.querySelector(".logo-mark");
      const target = () => document.querySelector("[data-hero-logo] .logo-mark").getBoundingClientRect();
      const start = () => mark.getBoundingClientRect();

      gsap
        .timeline({
          onComplete: () => {
            sessionStorage.setItem(KEY, "yes");
            setDone(true);
          },
        })
        .from(".letter", { opacity: 0, y: 12, duration: 0.25, stagger: 0.12 })
        .from(".orb", { scale: 0, rotation: -180, duration: 0.5, ease: "back.out(2)" }, "-=0.2")
        .from(".slash", { scaleY: 0, duration: 0.25 }, "-=0.3")
        .to(mark, {
          x: () => target().left - start().left,
          y: () => target().top - start().top,
          scale: () => target().width / start().width,
          transformOrigin: "top left",
          duration: 0.9,
          ease: "power3.inOut",
        }, "+=0.4")
        .to(".veil", { opacity: 0, duration: 0.7, ease: "power1.inOut" }, "<0.2");
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div ref={root} aria-hidden="true" className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="veil absolute inset-0 bg-white" />
      <div className="relative">
        <LogoMark className="text-6xl text-slate-900 sm:text-8xl" />
      </div>
    </div>
  );
}