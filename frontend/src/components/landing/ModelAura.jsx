import { useEffect, useRef } from "react";

const RADIUS = 120;
const BURST = 190;
const ARMS = 4;
const WINGS = {
  light: [
    ["#0f172a", "#1e1b4b", "#312e81", "#1d4ed8"],
    ["#1e1b4b", "#4c1d95", "#3730a3", "#0369a1"],
  ],
  dark: [
    ["#ffffff", "#cbd5e1", "#60a5fa", "#2563eb"],
    ["#ffffff", "#c7d2fe", "#818cf8", "#4f46e5"],
  ],
};

const jitter = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

function paintGlow(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const glow = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([at, color]) => glow.addColorStop(at, color));
  g.fillStyle = glow;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export const sprite = (color) =>
  paintGlow([[0, color], [0.28, color], [0.4, `${color}44`], [1, `${color}00`]]);

const puff = (color) =>
  paintGlow([[0, `${color}66`], [0.5, `${color}22`], [1, `${color}00`]]);

export function fit(canvas, ctx) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [w, h];
}

export function animate(element, draw) {
  let frame = 0;
  const loop = (now) => {
    draw(now);
    frame = requestAnimationFrame(loop);
  };
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(loop);
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}

export function trackPointer() {
  const state = { x: 0, y: 0, on: false, tap: false };
  const at = (point) => {
    state.x = point.clientX;
    state.y = point.clientY;
    state.on = true;
  };
  const off = () => (state.on = false);
  const handlers = {
    pointerdown: (e) => {
      at(e);
      state.tap = true;
    },
    pointermove: (e) => e.pointerType !== "touch" && at(e),
    touchstart: (e) => at(e.touches[0]),
    touchmove: (e) => at(e.touches[0]),
    touchend: off,
    touchcancel: off,
  };
  Object.entries(handlers).forEach(([name, fn]) => window.addEventListener(name, fn, { passive: true }));
  document.documentElement.addEventListener("mouseleave", off);

  return {
    read(canvas, still) {
      const box = canvas.getBoundingClientRect();
      const local = { x: state.x - box.left, y: state.y - box.top, on: !still && state.on, tap: !still && state.tap };
      state.tap = false;
      return local;
    },
    stop() {
      Object.entries(handlers).forEach(([name, fn]) => window.removeEventListener(name, fn));
      document.documentElement.removeEventListener("mouseleave", off);
    },
  };
}

export function scatter(p, x, y, pointer, k) {
  const dx = x + p.ox - pointer.x;
  const dy = y + p.oy - pointer.y;
  const d = Math.hypot(dx, dy) || 1;
  let force = 0;
  if (pointer.on && d < RADIUS) force += (1 - d / RADIUS) ** 2 * 1.8 * k;
  if (pointer.tap && d < BURST) force += (1 - d / BURST) * 9;
  p.vx += (dx / d) * force - p.ox * 0.012 * k;
  p.vy += (dy / d) * force - p.oy * 0.012 * k;
  p.vx *= 0.9 ** k;
  p.vy *= 0.9 ** k;
  p.ox += p.vx * k;
  p.oy += p.vy * k;
}

function buildWings() {
  const scale = window.innerWidth < 640 ? 0.6 : 1;
  const make = (count, kind, spread, size, alpha) =>
    Array.from({ length: Math.round(count * scale) }, (_, i) => ({
      kind,
      arm: i % ARMS,
      u: Math.random(),
      across: jitter() * spread,
      lift: jitter(),
      size: size(),
      alpha,
      ox: 0, oy: 0, vx: 0, vy: 0,
    }));

  return [
    ...make(20, "puff", 0.3, () => 14 + Math.random() * 10, 0.18),
    ...make(600, "dot", 0.6, () => 1.1 + Math.random() * 1.6, 0.95),
    ...make(50, "dot", 1.6, () => 0.7 + Math.random() * 0.9, 0.4),
    ...make(12, "dot", 0.5, () => 3.5 + Math.random() * 1.5, 1),
  ];
}

export default function ModelAura() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = trackPointer();
    const paint = { puff, dot: sprite };
    const art = Object.fromEntries(
      Object.entries(WINGS).map(([theme, arms]) => [
        theme,
        arms.map((colors) =>
          Object.fromEntries(Object.entries(paint).map(([kind, fn]) => [kind, colors.map(fn)])),
        ),
      ]),
    );
    const particles = buildWings();
    let last = performance.now();
    let turn = 0;
    let boost = 0;

    function draw(now) {
      const k = Math.min((now - last) / 16.7, 2);
      last = now;
      const [w, h] = fit(canvas, ctx);
      const local = pointer.read(canvas, still);
      const isDark = document.documentElement.classList.contains("dark");
      const theme = isDark ? art.dark : art.light;
      const t = still ? 0 : now / 1000;
      const radius = (w / 1.6) * 0.75;

      if (local.tap) boost = Math.min(boost + 0.03, 0.06);
      boost *= 0.97 ** k;
      if (!still) turn += (0.0022 + boost) * k;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

      particles.forEach((p) => {
        const s = (p.u + t * 0.018) % 1;
        const u = s < 0.85 ? (s / 0.85) * (2 / 3) : 2 / 3 + ((s - 0.85) / 0.15) / 3;
        const tail = Math.max(0, u - 2 / 3) * 3;
        const r = 0.45 + u * 0.48 + p.across * (0.012 + u * 0.025);
        const angle = (p.arm / ARMS) * Math.PI * 2 + u * 2.8 - turn;
        const gx = Math.cos(angle) * r;
        const gz = Math.sin(angle) * r;
        const gy = gz * 0.4 + p.lift * 0.012;
        const depth = 1 + gz * 0.18;
        const x = w / 2 + (gx + gy * 0.1) * radius;
        const y = h * 0.6 + (gy - gx * 0.08) * radius;
        const size = p.size * depth * (1.15 - tail * 0.4);

        scatter(p, x, y, local, k);
        ctx.globalAlpha = p.alpha * Math.min(1, u * 8) * (1 - tail * 0.85);
        ctx.drawImage(theme[p.arm % 2][p.kind][Math.min(3, Math.floor(u * 4))], x + p.ox - size, y + p.oy - size, size * 2, size * 2);
      });
    }
    const stop = animate(canvas, draw);

    return () => {
      stop();
      pointer.stop();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute -left-[30%] -top-[35%] h-[170%] w-[160%]" />;
}