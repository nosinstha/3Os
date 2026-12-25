import { BookOpen, Clapperboard, PawPrint, Pizza, Plane, Rocket, UserSearch } from "lucide-react";

export const CATEGORIES = [
  { key: "food", label: "Food & Snacks", icon: Pizza },
  { key: "movies", label: "Movies & Shows", icon: Clapperboard },
  { key: "animals", label: "Wild Animals", icon: PawPrint },
  { key: "scifi", label: "Sci-Fi & Gaming", icon: Rocket },
  { key: "travel", label: "World Travel", icon: Plane },
  { key: "history", label: "History", icon: BookOpen },
];

export const DIFFICULTIES = [
  { key: "beginner", label: "Beginner" },
  { key: "balanced", label: "Balanced" },
  { key: "hardcore", label: "Hardcore" },
];

export function categoryLabel(key) {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

// fox face drawing
function Fox({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M3 4l9 5h8l9-5-1 14-12 11L4 18z" fill="#f97316" />
      <path d="M4 18l8 1 4 10zM28 18l-8 1-4 10z" fill="#fff7ed" />
      <circle cx="11" cy="16" r="1.7" fill="#1c1917" />
      <circle cx="21" cy="16" r="1.7" fill="#1c1917" />
      <circle cx="16" cy="27" r="2" fill="#1c1917" />
    </svg>
  );
}

// panda face drawing
function Panda({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="7" cy="8" r="5" fill="#1c1917" />
      <circle cx="25" cy="8" r="5" fill="#1c1917" />
      <circle cx="16" cy="17" r="12" fill="#fff" stroke="#1c1917" strokeWidth="1" />
      <ellipse cx="11" cy="15" rx="3" ry="4" transform="rotate(35 11 15)" fill="#1c1917" />
      <ellipse cx="21" cy="15" rx="3" ry="4" transform="rotate(-35 21 15)" fill="#1c1917" />
      <circle cx="11.5" cy="14.5" r="1.1" fill="#fff" />
      <circle cx="20.5" cy="14.5" r="1.1" fill="#fff" />
      <ellipse cx="16" cy="21" rx="2.2" ry="1.6" fill="#1c1917" />
    </svg>
  );
}

const PRESETS = {
  "preset:fox": { Icon: Fox, bg: "bg-orange-100" },
  "preset:sleuth": { Icon: UserSearch, bg: "bg-sky-100 text-sky-700" },
  "preset:panda": { Icon: Panda, bg: "bg-emerald-100" },
};

export function PlayerAvatar({ name, avatar, size = "h-10 w-10", text = "text-base" }) {
  const preset = PRESETS[avatar];

  if (preset) {
    return (
      <span className={`${size} ${preset.bg} flex shrink-0 items-center justify-center rounded-full`}>
        <preset.Icon className="h-3/5 w-3/5" />
      </span>
    );
  }

  return (
    <span className={`${size} ${text} flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700`}>
      {name ? name.charAt(0).toUpperCase() : "?"}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    waiting: "bg-amber-50 text-amber-700 border-amber-200",
    in_game: "bg-emerald-50 text-emerald-700 border-emerald-200",
    closed: "bg-slate-100 text-slate-600 border-slate-200",
  };
  const labels = { waiting: "Waiting", in_game: "In Game", closed: "Closed" };

  return (
    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}