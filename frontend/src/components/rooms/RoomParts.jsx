export const CATEGORIES = [
  { key: "food", label: "Food & Snacks", emoji: "🍕" },
  { key: "movies", label: "Movies & Shows", emoji: "🎬" },
  { key: "animals", label: "Wild Animals", emoji: "🦁" },
  { key: "scifi", label: "Sci-Fi & Gaming", emoji: "🚀" },
  { key: "travel", label: "World Travel", emoji: "✈️" },
  { key: "history", label: "History", emoji: "📚" },
];

export const DIFFICULTIES = [
  { key: "beginner", label: "Beginner" },
  { key: "balanced", label: "Balanced" },
  { key: "hardcore", label: "Hardcore" },
];

export function categoryLabel(key) {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

const PRESETS = {
  "preset:fox": { emoji: "🦊", bg: "bg-orange-100" },
  "preset:sleuth": { emoji: "🕵️", bg: "bg-sky-100" },
  "preset:panda": { emoji: "🐼", bg: "bg-emerald-100" },
};

export function PlayerAvatar({
  name,
  avatar,
  size = "h-10 w-10",
  text = "text-base",
}) {
  const preset = PRESETS[avatar];

  if (preset) {
    return (
      <span
        className={`${size} ${preset.bg} flex shrink-0 items-center justify-center rounded-full ${text}`}
      >
        {preset.emoji}
      </span>
    );
  }

  return (
    <span
      className={`${size} ${text} flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700`}
    >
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
  const labels = {
    waiting: "Waiting",
    in_game: "In Game",
    closed: "Closed",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}