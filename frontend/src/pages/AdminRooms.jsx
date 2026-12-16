import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Gamepad2,
  Hourglass,
  RefreshCw,
  Search,
  Users,
  DoorOpen,
  Clock,
} from "lucide-react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { PlayerAvatar, StatusBadge } from "../components/rooms/RoomParts";
import { closeRoom, getAdminOverview } from "../api/rooms";

const CLOSE_COOLDOWN_MS = 15000;

function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs font-semibold text-slate-500">{hint}</p>
    </div>
  );
}

function getCooldown(room, now) {
  if (!room.latestSuspensionAt) {
    return {
      hasSuspension: false,
      remainingSec: null,
      progress: 0,
      unlocked: false,
    };
  }

  const suspensionTime = new Date(room.latestSuspensionAt).getTime();

  if (!Number.isFinite(suspensionTime)) {
    return {
      hasSuspension: false,
      remainingSec: null,
      progress: 0,
      unlocked: false,
    };
  }

  const elapsed = Math.max(0, now - suspensionTime);
  const remaining = Math.max(0, CLOSE_COOLDOWN_MS - elapsed);

  return {
    hasSuspension: true,
    remainingSec: Math.ceil(remaining / 1000),
    progress: Math.min(100, (elapsed / CLOSE_COOLDOWN_MS) * 100),
    unlocked: remaining <= 0,
  };
}

export default function AdminRooms() {
  const [stats, setStats] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [visibility, setVisibility] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [closingRoom, setClosingRoom] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getAdminOverview({
        q: q.trim(),
        status,
        visibility,
      });

      setStats(data.stats);
      setRooms(data.rooms);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [q, status, visibility]);

  useEffect(() => {
    const delay = setTimeout(load, 250);
    const timer = setInterval(load, 2000);

    return () => {
      clearTimeout(delay);
      clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => clearInterval(timer);
  }, []);

  async function handleClose(room) {
    const cooldown = getCooldown(room, Date.now());

    if (!cooldown.unlocked || closingRoom === room.id) {
      return;
    }

    if (!window.confirm(`Close "${room.name}" (${room.code}) for everyone?`)) {
      return;
    }

    try {
      setClosingRoom(room.id);
      await closeRoom(room.code);
      await load();
    } catch (err) {
      setError(err.message);
      await load();
    } finally {
      setClosingRoom(null);
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="flex flex-col gap-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Game Rooms</h1>

        <Alert>{error}</Alert>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Active Rooms"
            value={stats?.activeRooms ?? "-"}
            hint="Not closed"
            icon={DoorOpen}
            tone="bg-brand-50 text-brand-700"
          />
          <StatCard
            label="Players Online"
            value={stats?.playersOnline ?? "-"}
            hint="Inside rooms"
            icon={Users}
            tone="bg-sky-50 text-sky-700"
          />
          <StatCard
            label="Games In Progress"
            value={stats?.inGame ?? "-"}
            hint="● in-match"
            icon={Gamepad2}
            tone="bg-emerald-50 text-emerald-700"
          />
          <StatCard
            label="Waiting Rooms"
            value={stats?.waiting ?? "-"}
            hint="● Awaiting participants"
            icon={Hourglass}
            tone="bg-amber-50 text-amber-700"
          />
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search room name or room code..."
              className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-brand-600"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="waiting">Waiting</option>
            <option value="in_game">In Game</option>
          </select>

          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700"
          >
            <option value="">All Visibility</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>

          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
            Showing {rooms.length} of {stats?.activeRooms ?? 0} active sessions
          </p>

          <button
            type="button"
            onClick={load}
            aria-label="Refresh"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {loading && <p className="text-slate-600">Loading rooms...</p>}

        {!loading && rooms.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
            No rooms match these filters.
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => {
            const cooldown = getCooldown(room, now);
            const closeDisabled =
              !cooldown.unlocked || closingRoom === room.id;

            return (
              <div
                key={room.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-slate-900">
                      {room.name}
                    </h2>
                    <p className="font-mono text-sm font-semibold text-brand-700">
                      #{room.code}
                    </p>
                  </div>
                  <StatusBadge status={room.status} />
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                  <span className="text-xs font-bold uppercase text-slate-500">
                    Players capacity
                  </span>
                  <span className="font-bold text-slate-900">
                    {room.playerCount} / {room.maxPlayers}
                    {room.playerCount >= room.maxPlayers ? " (Full)" : ""}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div
                    className={`rounded-lg border p-3 ${
                      room.imposters > 1
                        ? "border-red-200 bg-red-50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <p className="text-xs font-bold uppercase text-slate-500">
                      Threat
                    </p>
                    <p className="font-semibold text-red-700">
                      {room.imposters} Imposter{room.imposters > 1 ? "s" : ""}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-bold uppercase text-slate-500">
                      Visibility
                    </p>
                    <p className="font-semibold text-slate-800">
                      {room.isPublic ? "Public" : "Private"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PlayerAvatar
                      name={room.hostName}
                      size="h-8 w-8"
                      text="text-xs"
                    />
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-500">
                        Host
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {room.hostName}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-slate-500">
                    {room.totalRounds} rounds
                  </p>
                </div>

                {cooldown.hasSuspension && !cooldown.unlocked && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-amber-700">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        Suspension cooldown
                      </span>
                      <span>{cooldown.remainingSec}s remaining</span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-amber-100">
                      <div
                        className="h-full rounded-full bg-amber-500 transition-[width] duration-200"
                        style={{ width: `${cooldown.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {!cooldown.hasSuspension && (
                  <p className="text-xs font-medium text-slate-500">
                    Send a suspension notice before closing this room.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    as={Link}
                    to={`/admin/rooms/${room.code}`}
                    variant="neutral"
                    size="sm"
                  >
                    Inspect
                  </Button>

                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => handleClose(room)}
                    disabled={closeDisabled}
                  >
                    {closingRoom === room.id
                      ? "Closing..."
                      : !cooldown.hasSuspension
                        ? "Close"
                        : !cooldown.unlocked
                          ? `Close (${cooldown.remainingSec}s)`
                          : "Close"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Container>
  );
}