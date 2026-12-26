import { PlayerAvatar } from "../rooms/RoomParts";

export default function PendingInvites({ invites, onAccept, onDecline }) {
  if (invites.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700">Pending invites</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {invites.map((invite) => (
          <div key={invite.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <PlayerAvatar name={invite.fromName} avatar={invite.avatar} size="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-slate-900">{invite.fromName}</p>
              <p className="truncate text-slate-500">{invite.roomName}</p>
            </div>
            <button type="button" onClick={() => onDecline(invite.id)} className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100">
              Decline
            </button>
            <button type="button" onClick={() => onAccept(invite.id)} className="cursor-pointer rounded-full bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-700">
              Accept
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}