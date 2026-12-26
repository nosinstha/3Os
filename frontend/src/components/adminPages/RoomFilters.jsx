import { RotateCcw, Search } from "lucide-react";
import Button from "../ui/Button";

const FIELD = "h-10 min-w-0 rounded-lg border border-slate-500/40 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-600";

export default function RoomFilters({ filters, onChange }) {
  const set = (e) => onChange({ ...filters, [e.target.name]: e.target.value });
  const reset = () => onChange({ q: "", status: "", visibility: "" });

  return (
    <div className="grid grid-cols-[1fr_1fr_auto] gap-3 border-y border-slate-500/40 py-7 sm:py-8 lg:flex lg:py-10">
      <div className="relative col-span-3 lg:flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input name="q" value={filters.q} onChange={set} placeholder="Search rooms..." aria-label="Search rooms" className={`${FIELD} w-full pl-10!`} />
      </div>
      <select name="status" value={filters.status} onChange={set} aria-label="Status" className={`${FIELD} lg:w-48`}>
        <option value="">All Statuses</option>
        <option value="waiting">Waiting</option>
        <option value="in_game">In Game</option>
      </select>
      <select name="visibility" value={filters.visibility} onChange={set} aria-label="Visibility" className={`${FIELD} lg:w-48`}>
        <option value="">All Visibility</option>
        <option value="public">Public</option>
        <option value="private">Private</option>
      </select>
      <Button type="button" size="sm" variant="neutral" onClick={reset} aria-label="Reset filters" className="min-h-10! px-3! py-1!">
        <RotateCcw className="h-4 w-4" />
        <span className="hidden sm:inline">Reset</span>
      </Button>
    </div>
  );
}