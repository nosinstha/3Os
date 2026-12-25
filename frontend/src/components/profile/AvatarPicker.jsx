import { useRef } from "react";
import Avatar from "../ui/Avatar";
import { PRESETS } from "../../utils/avatars";

export default function AvatarPicker({
  selected,
  saving,
  hasPending,
  onPick,
  onBrowse,
  onFileSelect,
  onReset,
  onDiscard,
  onSave,
}) {
  const fileRef = useRef(null);

  function handleBrowse() {
    onBrowse();
    fileRef.current?.click();
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onFileSelect(file);
  }

  return (
    <section className="order-1 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm lg:order-2">
      <h2 className="text-base sm:text-xl font-bold text-slate-900">Profile Picture</h2>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            disabled={saving}
            onClick={() => onPick(preset.key)}
            className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 ${
              selected === preset.key ? "border-brand-600 bg-brand-50" : "border-slate-200"
            }`}
          >
            <Avatar value={preset.key} name={preset.label} size="h-14 w-14" />
            {preset.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={handleBrowse}
          disabled={saving}
          className="min-h-11 rounded-lg bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          Change Photo
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={saving || !selected}
          className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      {hasPending && (
        <div className="mt-5 flex gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onDiscard}
            disabled={saving}
            className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-4 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
          >
            Discard
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="min-h-11 flex-1 rounded-lg bg-brand-600 px-4 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileChange}
        className="hidden"
      />
    </section>
  );
}