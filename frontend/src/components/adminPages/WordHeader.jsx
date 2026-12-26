import { Plus, SlidersHorizontal } from "lucide-react";
import Button from "../ui/Button";

const BUTTON = "min-h-9! px-3.5! py-1.5! text-[13px]!";

export default function WordHeader() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Word Bank</h1>
      <p className="mt-1 text-sm text-slate-600">
        Manage words, hints, and categories used across active 3Os match sessions.
      </p>
    </div>
  );
}

export function WordActions({ duplicates, onAudit, onAdd }) {
  return (
    <div className="flex justify-end gap-2">
      <Button size="sm" variant={duplicates ? "outline" : "neutral"} aria-pressed={duplicates} onClick={onAudit} className={BUTTON}>
        <SlidersHorizontal className="h-4 w-4" />
        {duplicates ? "Show All" : "Audit Duplicates"}
      </Button>
      <Button size="sm" onClick={onAdd} className={BUTTON}>
        <Plus className="h-4 w-4" />
        Add Word
      </Button>
    </div>
  );
}