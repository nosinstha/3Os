import { useCallback, useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import RoomStats from "../components/adminPages/RoomStats";
import RoomFilters from "../components/adminPages/RoomFilters";
import RoomCard from "../components/adminPages/RoomCard";
import { closeRoom, getAdminOverview } from "../api/adminRoomsApi";
import { getCooldown } from "../utils/cooldown";

export default function AdminRooms() {
  const [stats, setStats] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [filters, setFilters] = useState({ q: "", status: "", visibility: "" });
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [closingRoom, setClosingRoom] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getAdminOverview({ ...filters, q: filters.q.trim() });
      setStats(data.stats);
      setRooms(data.rooms);
      setLoadError("");
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const delay = setTimeout(load, 250);
    const timer = setInterval(load, 2000);
    return () => {
      clearTimeout(delay);
      clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  async function handleClose(room) {
    if (!getCooldown(room, Date.now()).unlocked || closingRoom === room.id) return;
    if (!window.confirm(`Close "${room.name}" (${room.code}) for everyone?`)) return;

    try {
      setActionError("");
      setClosingRoom(room.id);
      await closeRoom(room.code);
    } catch (err) {
      setActionError(err.message);
    } finally {
      await load();
      setClosingRoom(null);
    }
  }

  return (
    <Container className="py-8 sm:py-10 max-sm:px-8! sm:px-10! lg:px-16!">
      <div className="mx-auto flex max-w-5xl flex-col gap-7 sm:gap-8 lg:gap-10">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Game Rooms</h1>
        <Alert>{actionError || loadError}</Alert>
        <RoomStats stats={stats} />
        <RoomFilters filters={filters} onChange={setFilters} />
        {loading && <p className="text-slate-600">Loading rooms...</p>}
        {!loading && rooms.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-500/40 bg-white p-6 text-center text-slate-600">
            No rooms match these filters.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              cooldown={getCooldown(room, now)}
              closing={closingRoom === room.id}
              onClose={handleClose}
            />
          ))}
        </div>
      </div>
    </Container>
  );
}