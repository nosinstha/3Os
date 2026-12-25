import { useEffect, useRef } from "react";
import { animate, fit, scatter, sprite, trackPointer } from "./ModelAura";

const LIGHT = ["#1e1b4b", "#3730a3", "#1d4ed8"];
const DARK = ["#ffffff", "#cbd5e1", "#93c5fd"];

export default function StarField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = trackPointer();
    const light = LIGHT.map(sprite);
    const dark = DARK.map(sprite);
    const count = window.innerWidth < 640 ? 30 : 60;
    const stars = Array.from({ length: count }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: i % 9 === 0 ? 7 : 2.5 + Math.random() * 2.5,
      speed: 8 + Math.random() * 16,
      color: i % 3,
      ox: 0, oy: 0, vx: 0, vy: 0,
    }));
    let last = performance.now();

    function draw(now) {
      const k = Math.min((now - last) / 16.7, 2);
      last = now;
      const [w, h] = fit(canvas, ctx);
      const local = pointer.read(canvas, still);
      const colors = document.documentElement.classList.contains("dark") ? dark : light;
      const t = still ? 0 : now / 1000;
      ctx.clearRect(0, 0, w, h);

      stars.forEach((s, i) => {
        const x = s.x * w + Math.sin(t * 0.6 + i) * 14;
        const y = ((s.y * h + t * s.speed) % (h + 20)) - 10;
        scatter(s, x, y, local, k);
        ctx.globalAlpha = 0.55 + Math.sin(t * 1.5 + i) * 0.2;
        ctx.drawImage(colors[s.color], x + s.ox - s.size, y + s.oy - s.size, s.size * 2, s.size * 2);
      });
    }
    const stop = animate(canvas, draw);

    return () => {
      stop();
      pointer.stop();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}