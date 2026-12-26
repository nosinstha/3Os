import { Film, Landmark, PawPrint, Pencil, Pizza, Plane, Rocket, Trash2 } from "lucide-react";
import Button from "../ui/Button";
import { categoryLabel } from "../rooms/RoomParts";
import { DIFFICULTIES } from "../../utils/words";

const ICONS = { food: Pizza, movies: Film, animals: PawPrint, scifi: Rocket, travel: Plane, history: Landmark };
const BUTTON = "min-h-8! py-1! text-xs!";

export default function WordCard({ word, onEdit, onDelete }) {
  const Icon = ICONS[word.category] ?? Landmark;
  const difficulty = DIFFICULTIES[word.difficulty];

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-slate-500/40 bg-white p-3 shadow-sm">
      <div className="flex justify-between gap-2 text-[11px] font-bold">
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">{categoryLabel(word.category)}</span>
        <span className={`rounded-full px-2 py-0.5 ${difficulty.badge}`}>● {difficulty.label}</span>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-slate-900">{word.word}</h2>
          <p className="text-[11px] text-slate-500">ID: #WB-{1000 + word.id}</p>
        </div>
      </div>
      <p className="break-words rounded-lg bg-slate-50 px-2.5 py-1.5 text-sm text-slate-700">
        <span className="mr-2 text-xs font-medium text-slate-500">Hint</span>
        {word.hint}
      </p>
      <div className="mt-auto flex gap-2">
        <Button size="sm" variant="neutral" className={`flex-1 ${BUTTON}`} onClick={() => onEdit(word)}>
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>
        <Button size="sm" variant="ghost" className={BUTTON} aria-label={`Delete ${word.word}`} onClick={() => onDelete(word)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}