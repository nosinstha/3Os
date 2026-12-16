import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { KeyRound, Lightbulb, Plus, X } from "lucide-react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import RoomFormModal from "../components/rooms/RoomFormModal";
import {
  CATEGORIES,
  PlayerAvatar,
  categoryLabel,
} from "../components/rooms/RoomParts";
import { getMyRoom, joinRoom, listPublicRooms } from "../api/rooms";

const RULES = [
  "Join or create a room and wait for the host to start the game.",
  "Everyone gets the same secret word (e.g. Pizza), except the Imposter.",
  "The Imposter gets nothing or a fake clue (e.g. Burger).",
  "Take turns giving a one-word hint about the secret word.",
  "Spot who is bluffing, then vote them out before the 30 seconds run out.",
  "If the Imposter is voted out, the crew wins the round. If not, the Imposter wins.",
];

function RulesModal({ onClose }) {
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-center justify-between">
          <h2
            id="rules-title"
            className="text-2xl font-bold text-slate-900"
          >
            How to Play
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ol className="mt-5 flex flex-col gap-4">
          {RULES.map((rule, index) => (
            <li key={rule} className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                {index + 1}
              </span>

              <p className="pt-0.5 text-sm text-slate-700">{rule}</p>
            </li>
          ))}
        </ol>

        <Button onClick={onClose} className="mt-6 w-full">
          Got it
        </Button>
      </div>
    </div>
  );
}

function JoinCodeModal({ onClose }) {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const clean = code.trim().toUpperCase();

    if (!clean) {
      setError("Enter a room code");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await joinRoom(clean);
      navigate(`/room/${clean}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            Join with code
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <Alert>{error}</Alert>

          <Input
            id="join-code"
            label="Room code"
            placeholder="X7K92"
            maxLength={6}
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="font-mono uppercase tracking-widest"
          />

          <Button type="submit" disabled={busy}>
            {busy ? "Joining..." : "Join room"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function Play() {
  const navigate = useNavigate();
  const { hash, key } = useLocation();
  const [rooms, setRooms] = useState([]);
  const [category, setCategory] = useState("");
  const [myRoom, setMyRoom] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [joining, setJoining] = useState("");

  const load = useCallback(async () => {
    try {
      const [list, mine] = await Promise.all([
        listPublicRooms(category),
        getMyRoom(),
      ]);

      setRooms(list.rooms);
      setMyRoom(mine.room);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    load();

    const timer = setInterval(load, 5000);

    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (hash !== "#rules") return;

    document
      .getElementById("rules")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [hash, key]);

  async function handleJoin(code) {
    setError("");
    setJoining(code);

    try {
      await joinRoom(code);
      navigate(`/room/${code}`);
    } catch (err) {
      setError(err.message);
      setJoining("");
      load();
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="flex flex-col gap-10">
        <Alert>{error}</Alert>

        {myRoom && (
          <div className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-slate-800">
              You are in <strong>{myRoom.name}</strong> ({myRoom.code}).
            </p>

            <Button as={Link} to={`/room/${myRoom.code}`}>
              Return to your room
            </Button>
          </div>
        )}

        <section className="rounded-3xl border border-brand-100 bg-white p-8 shadow-sm">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Unmask the Imposter.
          </h1>

          <p className="mt-1 text-3xl font-extrabold text-brand-600">
            Think fast in 30 seconds!
          </p>

          <p className="mt-4 max-w-xl text-slate-600">
            Everyone gets the secret clue except the Odd One Out. Give subtle
            hints, vote them out before time runs out!
          </p>
        </section>

        <section
          id="rules"
          className="flex scroll-mt-24 flex-col gap-4 rounded-2xl border border-brand-100 bg-brand-50 p-5 sm:flex-row sm:items-center"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Lightbulb className="h-6 w-6" />
          </span>

          <div className="flex-1">
            <h2 className="font-bold text-slate-900">
              How 3Os Works (Rules in 10s)
            </h2>

            <p className="text-sm text-slate-600">
              Every player gets a secret word (e.g. Pizza). The Imposter gets
              nothing or a fake clue (e.g. Burger). Give a one-word hint, spot
              who is bluffing, and vote them out!
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowRules(true)}
          >
            Read the Rules
          </Button>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <Button
            pill
            size="cta"
            onClick={() => setShowCreate(true)}
            disabled={Boolean(myRoom)}
          >
            <Plus className="h-4 w-4" />
            Create Game Room
          </Button>

          <Button
            pill
            size="cta"
            variant="sky"
            onClick={() => setShowJoin(true)}
            disabled={Boolean(myRoom)}
          >
            <KeyRound className="h-4 w-4" />
            Join Game Room With Code
          </Button>
        </div>

        <section className="mt-2">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
              </span>

              <h2 className="whitespace-nowrap text-2xl font-bold text-slate-900">
                Live Public Lobbies
              </h2>

              <span className="whitespace-nowrap rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {rooms.length} Active
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategory("")}
                className={`inline-flex items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  category === ""
                    ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                All Topics
              </button>

              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    category === c.key
                      ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span>{c.emoji}</span>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <p className="mt-6 text-slate-600">
              Loading lobbies...
            </p>
          )}

          {!loading && rooms.length === 0 && (
            <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
              No public lobbies right now. Create one and invite your friends!
            </p>
          )}

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700">
                    {categoryLabel(room.categories[0])}
                    {room.categories.length > 1
                      ? ` +${room.categories.length - 1}`
                      : ""}
                  </span>

                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                    {room.playerCount} / {room.maxPlayers}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {room.name}
                </h3>

                <p className="text-xs text-slate-500">
                  Host:{" "}
                  <strong className="text-slate-700">
                    {room.hostName}
                  </strong>{" "}
                  • {room.totalRounds} rounds •{" "}
                  <span className="font-semibold text-red-600">
                    {room.imposters} Imposter
                    {room.imposters > 1 ? "s" : ""}
                  </span>
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex -space-x-2">
                    {room.preview.map((name, index) => (
                      <PlayerAvatar
                        key={`${room.id}-${index}`}
                        name={name}
                        size="h-8 w-8"
                        text="text-xs"
                      />
                    ))}
                  </div>

                  <Button
                    size="sm"
                    onClick={() => handleJoin(room.code)}
                    disabled={
                      Boolean(myRoom) ||
                      joining === room.code ||
                      room.playerCount >= room.maxPlayers
                    }
                  >
                    {room.playerCount >= room.maxPlayers
                      ? "Full"
                      : joining === room.code
                        ? "Joining..."
                        : "Join"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {showCreate && (
        <RoomFormModal
          mode="create"
          onClose={() => setShowCreate(false)}
        />
      )}

      {showJoin && (
        <JoinCodeModal onClose={() => setShowJoin(false)} />
      )}

      {showRules && (
        <RulesModal onClose={() => setShowRules(false)} />
      )}
    </Container>
  );
}