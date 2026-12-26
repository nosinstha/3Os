import { DoorOpen, Gamepad2, Hourglass, Users } from "lucide-react";
import StatCard from "./StatCard";

const ITEMS = [
  { key: "activeRooms", label: "Active Rooms", icon: DoorOpen, tone: "bg-brand-50 text-brand-700" },
  { key: "playersOnline", label: "Players Online", icon: Users, tone: "bg-sky-50 text-sky-700" },
  { key: "inGame", label: "Live Games", icon: Gamepad2, tone: "bg-emerald-50 text-emerald-700" },
  { key: "waiting", label: "Waiting Rooms", icon: Hourglass, tone: "bg-amber-50 text-amber-700" },
];

export default function RoomStats({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {ITEMS.map(({ key, ...item }) => (
        <StatCard key={key} {...item} value={stats?.[key] ?? "-"} />
      ))}
    </div>
  );
}