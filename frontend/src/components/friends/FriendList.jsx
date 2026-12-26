import { PlayerAvatar } from "../rooms/RoomParts";
import { countOnline, sortFriends, statusText } from "../../utils/friends";

export default function FriendList({ friends, invited, onInvite }) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700">
        Friend list ({countOnline(friends)} online)
      </h2>

      <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {friends.length === 0 && (
          <li className="p-8 text-center text-slate-500">No friends yet. Add one by username.</li>
        )}

        {sortFriends(friends).map((friend) => {
          const offline = friend.status === "offline";
          const online = friend.status === "online";
          const sent = invited.includes(friend.id);

          return (
            <li key={friend.id} className={`flex items-center gap-4 p-4 sm:px-5 ${offline ? "opacity-50" : ""}`}>
              <span className="relative">
                <PlayerAvatar name={friend.fullName} avatar={friend.avatar} size="h-12 w-12" />
                <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full ${offline ? "bg-slate-400" : "bg-emerald-500"}`} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-slate-900">{friend.fullName}</p>
                <p className={online ? "text-emerald-700" : "text-slate-500"}>{statusText(friend)}</p>
              </div>

              {offline ? (
                <span className="px-3 text-sm text-slate-500">Offline</span>
              ) : (
                <button
                  type="button"
                  disabled={sent}
                  onClick={() => onInvite(friend.id)}
                  className={`cursor-pointer rounded-full px-5 py-2 font-semibold disabled:cursor-default disabled:opacity-60 ${
                    online ? "bg-brand-50 text-brand-700 hover:bg-brand-100" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {sent ? "Sent" : online ? "Invite" : "Pre-Invite"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}