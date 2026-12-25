import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Gamepad2,
  Hourglass,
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

function StatCard({ label, short, value, icon: Icon, tone }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center rounded-2xl border border-slate-200 bg-white p-4 shadow-sm max-sm:flex max-sm:flex-col-reverse max-sm:rounded-none max-sm:border-y-0 max-sm:border-l-0 max-sm:last:border-r-0 max-sm:bg-transparent! max-sm:p-0 max-sm:shadow-none sm:items-start sm:p-5">
      <p className="col-start-1 row-start-2 text-xs font-medium text-slate-500 sm:row-start-1 sm:text-sm sm:text-slate-600">
        <span className="sm:hidden">{short}</span>
        <span className="hidden sm:inline">{label}</span>
      </p>
      <span
        className={`max-sm:hidden! col-start-2 row-span-2 row-start-1 flex h-10 w-10 items-center justify-center rounded-xl sm:row-span-1 sm:rounded-lg ${tone}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <p className="col-start-1 row-start-1 text-2xl font-bold text-slate-900 sm:row-start-2 sm:mt-2 sm:text-3xl">
        {value}
      </p>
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
    <Container className="py-8 sm:py-10 max-sm:px-8! max-sm:pt-10! max-sm:pb-16!">
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Game Rooms</h1>

        <Alert>{error}</Alert>

        <div className="grid grid-cols-4 divide-x divide-slate-200 rounded-lg border border-slate-200 py-3 sm:grid-cols-2 sm:gap-4 sm:divide-x-0 sm:border-0 sm:py-0 lg:grid-cols-4">
          <StatCard
            label="Active Rooms"
            short="Rooms"
            value={stats?.activeRooms ?? "-"}
            icon={DoorOpen}
            tone="bg-brand-50 text-brand-700"
          />
          <StatCard
            label="Players Online"
            short="Players"
            value={stats?.playersOnline ?? "-"}
            icon={Users}
            tone="bg-sky-50 text-sky-700"
          />
          <StatCard
            label="Games In Progress"
            short="Live"
            value={stats?.inGame ?? "-"}
            icon={Gamepad2}
            tone="bg-emerald-50 text-emerald-700"
          />
          <StatCard
            label="Waiting Rooms"
            short="Waiting"
            value={stats?.waiting ?? "-"}
            icon={Hourglass}
            tone="bg-amber-50 text-amber-700"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-col sm:gap-3 sm:rounded-2xl sm:border sm:border-slate-200 sm:bg-white sm:p-3 sm:shadow-sm lg:flex-row lg:items-center">
          <div className="relative col-span-2 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search rooms..."
              className="h-9 w-full rounded-lg sm:h-11 border border-slate-200 bg-white pl-10 pr-3 text-xs outline-none sm:text-sm focus:border-brand-600"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 sm:h-11 sm:px-3 sm:text-sm sm:font-semibold"
          >
            <option value="">All Statuses</option>
            <option value="waiting">Waiting</option>
            <option value="in_game">In Game</option>
          </select>

          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 sm:h-11 sm:px-3 sm:text-sm sm:font-semibold"
          >
            <option value="">All Visibility</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>

        </div>

        {loading && <p className="text-slate-600">Loading rooms...</p>}

        {!loading && rooms.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 sm:p-8 text-center text-slate-600">
            No rooms match these filters.
          </p>
        )}

        <div className="grid sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => {
            const cooldown = getCooldown(room, now);
            const closeDisabled =
              !cooldown.unlocked || closingRoom === room.id;

            return (
              <div
                key={room.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm max-sm:rounded-none max-sm:border-x-0 max-sm:border-t-0 max-sm:bg-transparent! max-sm:px-0 max-sm:py-6 max-sm:shadow-none max-sm:last:border-b-0 sm:gap-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-base sm:text-lg font-bold text-slate-900">
                      {room.name}
                    </h2>
                    <p className="font-mono text-sm font-semibold text-brand-700">
                      #{room.code}
                    </p>
                  </div>
                  <StatusBadge status={room.status} />
                </div>

                <p className="text-sm text-slate-500">
                  {room.playerCount}/{room.maxPlayers} players •{" "}
                  {room.imposters} imposter{room.imposters > 1 ? "s" : ""} •{" "}
                    {room.isPublic ? "Public" : "Private"}
                </p>

                <div className="hidden items-center justify-between sm:flex">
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

                <div className="flex gap-2 sm:grid sm:grid-cols-2 sm:gap-3">
                  <Button
                    as={Link}
                    to={`/admin/rooms/${room.code}`}
                    variant="neutral"
                    size="sm"
                    className="max-sm:min-h-10! max-sm:flex-1 max-sm:text-xs!"
                  >
                    Inspect
                  </Button>

                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => handleClose(room)}
                    disabled={closeDisabled}
                    title={
                      cooldown.hasSuspension
                        ? undefined
                        : "Send a suspension notice first"
                    }
                    className={`max-sm:min-h-10! max-sm:flex-1 max-sm:text-xs! ${
                      cooldown.hasSuspension ? "" : "max-sm:hidden!"
                    }`}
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