import { useEffect, useRef } from "react";
import { animate, fit, scatter, sprite, trackPointer } from "./ModelAura";

const CELL = 10;
const LIGHT = ["#1e1b4b", "#3730a3", "#1d4ed8"];
const DARK = ["#ffffff", "#cbd5e1", "#93c5fd"];

export default function StarPile() {
  const ref = useRef(null);
  const tap = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const pointer = trackPointer();
    const light = LIGHT.map(sprite);
    const dark = DARK.map(sprite);

    let flakes = [];
    let heights = [];
    let width = 0;
    let flying = false;
    let shining = false;
    let shineAt = 0;
    let burstPoint = null;
    let due = 0;
    let appear = 0;
    let last = performance.now();

    const make = (w, y) => ({
      x: Math.random() * w,
      y,
      fall: 0.15 + Math.random() * 0.3,
      size: Math.random() < 0.14 ? 7 : 2.5 + Math.random() * 3,
      color: Math.floor(Math.random() * 3),
      phase: Math.random() * 6,
      rest: false,
      life: 1,
      wait: 0,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      fx: 0,
      fy: 0,
    });

    function settle(f, h) {
      let col = Math.min(
        heights.length - 1,
        Math.max(0, Math.floor(f.x / CELL))
      );

      for (
        let c = Math.max(0, col - 2);
        c <= Math.min(heights.length - 1, col + 2);
        c++
      ) {
        if (heights[c] < heights[col]) col = c;
      }

      const floor = h - 8 - heights[col];

      if (f.y < floor) return;

      f.x = col * CELL + Math.random() * CELL;
      f.y = floor;
      f.rest = true;
      heights[col] += 1.2;
    }

    function fill(w, h) {
      heights = Array(Math.ceil(w / CELL)).fill(0);
      flakes = [];

      const initialCount = Math.round(w * 0.06);

      for (let i = 0; i < initialCount; i++) {
        const f = make(w, h);
        settle(f, h);
        flakes.push(f);
      }

      appear = 0;
      due = 0;
    }

    function startBurst(x, y) {
      flying = true;
      burstPoint = null;

      flakes.forEach((f) => {
        const dx = f.x - x;
        const dy = f.y - y;
        const d = Math.hypot(dx, dy) || 1;
        const near = Math.max(0, 1 - d / 420);

        f.wait = Math.min(35, d / 13);
        f.fx = (dx / d) * (0.5 + near * 2);
        f.fy = (dy / d) * 0.5 - (1 + near * 2 + Math.random() * 0.8);
      });
    }

    function draw(now) {
      const k = Math.min((now - last) / 16.7, 2);
      last = now;

      const [w, h] = fit(canvas, ctx);
      const read = pointer.read(canvas, false);

      const local = {
        ...read,
        tap: false,
        on: read.on && !flying && !shining,
      };

      if (w !== width) {
        width = w;
        flying = false;
        shining = false;
        tap.current = null;
        fill(w, h);
      }

      const max = Math.min(900, Math.round(w * 0.7));

      appear = Math.min(1, appear + 0.01 * k);

      if (tap.current && !flying && !shining) {
        shining = true;
        shineAt = now;
        burstPoint = { ...tap.current };
      }

      tap.current = null;

      if (shining && now - shineAt >= 450) {
        shining = false;
        startBurst(
          burstPoint?.x ?? w / 2,
          burstPoint?.y ?? h / 2
        );
      }

      if (flying) {
        flakes = flakes.filter((f) => f.life > 0);

        if (!flakes.length) {
          flying = false;
          fill(w, h);
        }
      } else if (!shining) {
        due += (max / 6000) * k;

        while (due >= 1) {
          due -= 1;

          if (flakes.length < max) {
            flakes.push(make(w, -10));
          }
        }
      }

      const isDark = document.documentElement.classList.contains("dark");
      const colors = isDark ? dark : light;

      const shineProgress = shining
        ? Math.max(0, 1 - (now - shineAt) / 450)
        : 0;

      ctx.clearRect(0, 0, w, h);

      flakes.forEach((f, i) => {
        if (flying) {
          if (f.wait > 0) {
            f.wait -= k;
          } else {
            f.fx *= 0.98 ** k;
            f.fy += (-0.5 - f.fy) * 0.025 * k;
            f.x += (f.fx + Math.sin(now / 500 + f.phase) * 0.3) * k;
            f.y += f.fy * k;
            f.life -= 0.008 * k;
          }
        } else if (!f.rest) {
          f.x = Math.max(
            0,
            Math.min(
              w - 1,
              f.x + Math.sin(now / 1600 + f.phase) * 0.2 * k
            )
          );

          f.y += f.fall * k;
          settle(f, h);
        }

        scatter(f, f.x, f.y, local, k);

        const x = f.x + f.ox;
        const y = f.y + f.oy;

        const edge = flying
          ? Math.max(0, Math.min(1, y / 40))
          : 1;

        const twinkle = 0.55 + Math.sin(now / 670 + i) * 0.2;

        ctx.globalAlpha = Math.max(
          0,
          twinkle * appear * f.life * edge
        );

        const glow = shineProgress * (
          12 + Math.sin(now / 35 + i) * 5
        );

        ctx.shadowColor = isDark ? "#ffffff" : LIGHT[f.color];
        ctx.shadowBlur = glow;

        const scale = shining
          ? 1 + shineProgress * 0.35
          : 1;

        ctx.drawImage(
          colors[f.color],
          x - f.size * scale,
          y - f.size * scale,
          f.size * 2 * scale,
          f.size * 2 * scale
        );

        ctx.shadowBlur = 0;
      });

      ctx.globalAlpha = 1;
    }

    const stop = animate(canvas, draw);

    return () => {
      stop();
      pointer.stop();
    };
  }, []);

  function scatterAll(e) {
    const box = e.currentTarget.getBoundingClientRect();

    tap.current = {
      x: e.clientX - box.left,
      y: e.clientY - box.top,
    };
  }

  return (
    <div className="mt-16 motion-reduce:hidden sm:mt-24">
      <p className="text-center text-sm text-slate-500">
        Tap to send the stars flying
      </p>

      <canvas
        ref={ref}
        aria-hidden="true"
        onClick={scatterAll}
        className="block h-36 w-full cursor-pointer sm:h-48"
      />
    </div>
  );
}
