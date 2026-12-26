import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { PlayerAvatar, StatusBadge } from "../rooms/RoomParts";
import CooldownBar from "./CooldownBar";

const BUTTON = "min-h-9! py-1! text-xs! max-sm:flex-1";

export default function RoomCard({ room, cooldown, closing, onClose }) {
  const waiting = cooldown.hasSuspension && !cooldown.unlocked;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-500/40 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-slate-900">{room.name}</h2>
          <p className="font-mono text-xs font-semibold text-brand-700">#{room.code}</p>
        </div>
        <StatusBadge status={room.status} />
      </div>
      <p className="text-xs text-slate-500">
        {room.playerCount}/{room.maxPlayers} players • {room.imposters} imposter
        {room.imposters > 1 ? "s" : ""} • {room.isPublic ? "Public" : "Private"}
      </p>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <PlayerAvatar name={room.hostName} size="h-7 w-7" text="text-xs" />
          <p className="truncate text-xs text-slate-500">
            Host <span className="font-semibold text-slate-900">{room.hostName}</span>
          </p>
        </div>
        <p className="shrink-0 text-xs text-slate-500">{room.totalRounds} rounds</p>
      </div>
      {waiting && <CooldownBar remainingSec={cooldown.remainingSec} progress={cooldown.progress} />}
      <div className="mt-auto flex gap-2 sm:grid sm:grid-cols-2">
        <Button as={Link} to={`/admin/rooms/${room.code}`} variant="neutral" size="sm" className={BUTTON}>
          Inspect
        </Button>
        <Button
          type="button"
          variant="danger"
          size="sm"
          onClick={() => onClose(room)}
          disabled={!cooldown.unlocked || closing}
          title={cooldown.hasSuspension ? undefined : "Send a suspension notice first"}
          className={`${BUTTON} ${cooldown.hasSuspension ? "" : "max-sm:hidden!"}`}
        >
          {closing ? "Closing..." : waiting ? `Close (${cooldown.remainingSec}s)` : "Close"}
        </Button>
      </div>
    </div>
  );
}