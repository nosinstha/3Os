// one clickable rule card
export default function GameRulesCard({ icon: Icon, title, text, active, progress, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex cursor-pointer flex-col items-start rounded-xl border p-3 sm:rounded-2xl sm:p-4 text-left transition ${
        active ? "-translate-y-1 border-brand-600 bg-brand-50" : "border-brand-100"
      }`}
    >
      {/* progress bar */}
      <span className="mb-2 h-1 sm:mb-3 w-full overflow-hidden rounded-full bg-brand-100">
        <span
          className="block h-full bg-brand-600 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </span>

      <Icon className="size-5 text-brand-600 sm:size-6" />
      <span className="mt-1.5 font-hero text-sm font-bold sm:mt-2 sm:text-base">{title}</span>
      <span className="mt-1 hidden text-sm text-slate-600 sm:block">{text}</span>
    </button>
  );
}