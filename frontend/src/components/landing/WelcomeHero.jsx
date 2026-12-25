import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Container from "../layout/Container";
import Button from "../ui/Button";
import LogoMark from "./LogoMark";
import GalaxyView from "./GalaxyView";
import StarField from "./StarField";
import { useAuth } from "../../hooks/useAuth";

gsap.registerPlugin(useGSAP);

const WIDE = "(min-width: 640px)";

// true on tablets and up, so phones never load the 3D model
function useWideScreen() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);

  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const update = () => setWide(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return wide;
}

export default function WelcomeHero({ ready }) {
  const root = useRef(null);
  const wide = useWideScreen();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".reveal", { opacity: 0, y: 24 });
        if (ready) gsap.to(".reveal", { opacity: 1, y: 0, duration: 0.6, stagger: 0.15 });
      });
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="home" className="home-plain relative isolate flex scroll-mt-16 items-center py-16 font-ui sm:py-6 lg:min-h-[calc(100vh-4rem)] lg:py-10">
      <StarField />
      <Container className="max-sm:px-8! grid items-center gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="order-2 px-2 text-center lg:order-1 lg:px-0 lg:text-left">
          <h1 className="text-slate-900">
            <span className="reveal block text-2xl font-bold tracking-[0.15em] sm:text-4xl lg:text-5xl">Welcome to</span>
            <span data-hero-logo className={`mt-2 block ${ready ? "" : "invisible"}`}>
              <LogoMark className="text-5xl sm:text-8xl lg:mx-0 lg:text-9xl" />
            </span>
          </h1>
          <p className="reveal mx-auto mt-5 max-w-[20ch] text-balance text-xl font-bold leading-snug text-slate-900 sm:max-w-lg sm:text-3xl lg:mx-0 lg:max-w-none lg:text-4xl">
            Catch the Imposter, be the detective of the day!
          </p>
          <p className="reveal mx-auto mt-4 max-w-[34ch] text-pretty text-sm leading-relaxed text-slate-600 sm:max-w-md sm:text-lg lg:mx-0">
            Drop clever one-word clues, spot who&apos;s bluffing, and vote out the Odd One Out in fast 30-second rounds.
          </p>
          <div className="reveal mx-auto mt-6 flex max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center lg:justify-start">
            {user ? (
              <Button as={Link} to={isAdmin ? "/admin/rooms" : "/play"} pill>
                {isAdmin ? "Go to Game Rooms" : "Go to Play"}
              </Button>
            ) : (
              <>
                <Button as={Link} to="/register" pill>Sign up</Button>
                <Button as={Link} to="/login" variant="outline" pill>Log in</Button>
              </>
            )}
          </div>
        </div>
        {wide && (
          <div className="order-1 lg:order-2">
            <GalaxyView />
          </div>
        )}
      </Container>
    </section>
  );
}