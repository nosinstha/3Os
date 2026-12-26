import { RotateCcw, Search } from "lucide-react";
import Button from "../ui/Button";
import { categoryLabel } from "../rooms/RoomParts";
import { CATEGORIES, DIFFICULTIES } from "../../utils/words";

const FIELD = "h-10 min-w-0 rounded-lg border border-slate-500/40 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-600";

export default function WordFilters({ filters, onChange, onReset }) {
  const set = (e) => onChange({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="grid grid-cols-[1fr_1fr_auto] gap-3 border-y border-slate-500/40 py-7 sm:py-8 lg:flex lg:py-10">
      <div className="relative col-span-3 lg:flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input name="q" value={filters.q} onChange={set} placeholder="Search words or hints..." aria-label="Search words or hints" className={`${FIELD} w-full pl-10!`} />
      </div>
      <select name="category" value={filters.category} onChange={set} aria-label="Category" className={`${FIELD} lg:w-48`}>
        <option value="">All Categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>{categoryLabel(c)}</option>
        ))}
      </select>
      <select name="difficulty" value={filters.difficulty} onChange={set} aria-label="Difficulty" className={`${FIELD} lg:w-48`}>
        <option value="">All Difficulties</option>
        {Object.entries(DIFFICULTIES).map(([value, d]) => (
          <option key={value} value={value}>{d.label}</option>
        ))}
      </select>
      <Button type="button" size="sm" variant="neutral" onClick={onReset} aria-label="Reset filters" className="min-h-10! px-3! py-1!">
        <RotateCcw className="h-4 w-4" />
        <span className="hidden sm:inline">Reset</span>
      </Button>
    </div>
  );
}