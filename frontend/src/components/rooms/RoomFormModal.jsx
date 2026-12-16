import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Gamepad2, X } from "lucide-react";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { useAuth } from "../../hooks/useAuth";
import { createRoom, updateRoom } from "../../api/rooms";
import { CATEGORIES, DIFFICULTIES } from "./RoomParts";

function Choice({ active, onClick, children, tone = "brand" }) {
  const activeStyle =
    tone === "danger"
      ? "border-red-300 bg-red-50 text-red-700"
      : "border-brand-300 bg-brand-50 text-brand-700";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
        active
          ? activeStyle
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}

function Section({ title, children }) {
  return (
    <section className="border-b border-slate-100 pb-6 last:border-b-0 last:pb-0">
      <h3 className="mb-4 text-sm font-semibold text-slate-900">{title}</h3>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  );
}

function Field({ label, htmlFor, children }) {
  return (
    <div className="flex flex-col gap-2">
      {htmlFor ? (
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium text-slate-600"
        >
          {label}
        </label>
      ) : (
        <p className="text-sm font-medium text-slate-600">{label}</p>
      )}
      {children}
    </div>
  );
}

export default function RoomFormModal({
  mode,
  room,
  playerCount = 1,
  onClose,
  onSaved,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const editing = mode === "edit";

  const [form, setForm] = useState(() =>
    editing
      ? {
          name: room.name,
          isPublic: room.isPublic,
          totalRounds: room.totalRounds,
          imposters: room.imposters,
          maxPlayers: room.maxPlayers,
          categories: room.categories,
          difficulty: room.difficulty,
        }
      : {
          name: `${user.full_name.split(" ")[0]}'s Squad`,
          isPublic: false,
          totalRounds: 5,
          imposters: 1,
          maxPlayers: 8,
          categories: ["food", "movies"],
          difficulty: "balanced",
        },
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const minPlayers = editing ? Math.max(4, playerCount) : 4;
  const playerOptions = [4, 5, 6, 7, 8, 9, 10].filter((n) => n >= minPlayers);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleCategory(key) {
    setForm((current) => ({
      ...current,
      categories: current.categories.includes(key)
        ? current.categories.filter((c) => c !== key)
        : [...current.categories, key],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const name = form.name.trim();
    if (name.length < 3 || name.length > 40) {
      setError("Lobby name must be 3-40 characters");
      return;
    }
    if (form.categories.length === 0) {
      setError("Pick at least one category");
      return;
    }
    if (form.imposters === 2 && form.maxPlayers < 6) {
      setError("2 imposters need at least 6 players");
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, name };
      if (editing) {
        const data = await updateRoom(room.code, payload);
        onSaved(data.room);
      } else {
        const data = await createRoom(payload);
        navigate(`/room/${data.code}`);
      }
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 sm:p-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 px-6 pb-4 pt-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Gamepad2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {editing ? "Edit room" : "Create room"}
              </h2>
              <p className="text-sm text-slate-500">
                Set the rules, players, and topics.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto border-t border-slate-100 px-6 py-6">
          <Alert>{error}</Alert>

          <Section title="Room">
            <Input
              id="room-name"
              label="Lobby name"
              value={form.name}
              maxLength={40}
              onChange={(e) => set("name", e.target.value)}
            />

            <Field label="Privacy">
              <div className="flex flex-wrap gap-2">
                <Choice
                  active={!form.isPublic}
                  onClick={() => set("isPublic", false)}
                >
                  🔒 Private
                </Choice>
                <Choice
                  active={form.isPublic}
                  onClick={() => set("isPublic", true)}
                >
                  🌐 Public
                </Choice>
              </div>
              <p className="text-xs text-slate-400">
                {form.isPublic
                  ? "Shown in the public lobby list."
                  : "Players can only join with the room code."}
              </p>
            </Field>
          </Section>

          <Section title="Match">
            <Field label="Rounds">
              <div className="flex flex-wrap gap-2">
                {[3, 5, 7].map((n) => (
                  <Choice
                    key={n}
                    active={form.totalRounds === n}
                    onClick={() => set("totalRounds", n)}
                  >
                    {n} rounds
                  </Choice>
                ))}
              </div>
            </Field>

            <Field label="Imposters">
              <div className="flex flex-wrap gap-2">
                <Choice
                  tone="danger"
                  active={form.imposters === 1}
                  onClick={() => set("imposters", 1)}
                >
                  1 · Classic
                </Choice>
                <Choice
                  tone="danger"
                  active={form.imposters === 2}
                  onClick={() => set("imposters", 2)}
                >
                  2 · Double agent
                </Choice>
              </div>
            </Field>

            <Field label="Max players" htmlFor="max-players">
              <select
                id="max-players"
                value={form.maxPlayers}
                onChange={(e) => set("maxPlayers", Number(e.target.value))}
                className="min-h-10 w-40 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-brand-400"
              >
                {playerOptions.map((n) => (
                  <option key={n} value={n}>
                    {n} players
                  </option>
                ))}
              </select>
            </Field>
          </Section>

          <Section title="Topics">
            <Field label="Categories">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                  <Choice
                    key={category.key}
                    active={form.categories.includes(category.key)}
                    onClick={() => toggleCategory(category.key)}
                  >
                    {category.emoji} {category.label}
                  </Choice>
                ))}
              </div>
            </Field>

            <Field label="Clue difficulty">
              <div className="flex flex-wrap gap-2">
                {DIFFICULTIES.map((d) => (
                  <Choice
                    key={d.key}
                    active={form.difficulty === d.key}
                    onClick={() => set("difficulty", d.key)}
                  >
                    {d.label}
                  </Choice>
                ))}
              </div>
            </Field>
          </Section>
        </div>

        <div className="flex shrink-0 flex-col gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            {form.maxPlayers} players · {form.imposters} imposter
            {form.imposters > 1 ? "s" : ""} · {form.totalRounds} rounds ·{" "}
            {form.categories.length} topic
            {form.categories.length === 1 ? "" : "s"}
          </p>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="neutral"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editing
                  ? "Save changes"
                  : "Create room"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}