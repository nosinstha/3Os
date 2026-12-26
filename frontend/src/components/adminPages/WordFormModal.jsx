import { useState } from "react";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Input from "../ui/Input";
import { categoryLabel } from "../rooms/RoomParts";
import { CATEGORIES, DIFFICULTIES } from "../../utils/words";
import { saveWord } from "../../api/adminWordsApi";

const FIELD = "min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-slate-900";

export default function WordFormModal({ word, onClose, onSaved }) {
  const [form, setForm] = useState({
    word: word.word ?? "",
    hint: word.hint ?? "",
    category: word.category ?? "food",
    difficulty: word.difficulty ?? "beginner",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveWord(word.id, form);
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
      <Card className="max-h-full w-full max-w-md overflow-y-auto">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <h2 className="text-lg font-bold text-slate-900">{word.id ? "Edit Word" : "Add Word"}</h2>
          <Alert>{error}</Alert>
          <Input id="word" name="word" label="Word" value={form.word} onChange={set} required minLength={2} maxLength={60} />
          <Input id="hint" name="hint" label="Hint" value={form.hint} onChange={set} required minLength={2} maxLength={120} />
          <select name="category" value={form.category} onChange={set} aria-label="Category" className={FIELD}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{categoryLabel(c)}</option>
            ))}
          </select>
          <select name="difficulty" value={form.difficulty} onChange={set} aria-label="Difficulty" className={FIELD}>
            {Object.entries(DIFFICULTIES).map(([value, d]) => (
              <option key={value} value={value}>{d.label}</option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="neutral" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}