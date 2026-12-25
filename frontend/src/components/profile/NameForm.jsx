import { useState } from "react";

export default function NameForm({ initialName, saving, onSave, onCancel }) {
  const [name, setName] = useState(initialName);

  function handleSubmit(e) {
    e.preventDefault();
    onSave(name);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={100}
        autoFocus
        className="min-h-11 rounded-lg border border-slate-300 px-3 text-base sm:text-lg outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      />

      <button
        type="submit"
        disabled={saving}
        className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save"}
      </button>

      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-100"
      >
        Cancel
      </button>
    </form>
  );
}