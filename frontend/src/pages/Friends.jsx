import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import AddFriend from "../components/friends/AddFriend";
import PendingInvites from "../components/friends/PendingInvites";
import FriendList from "../components/friends/FriendList";
import { useAuth } from "../hooks/useAuth";
import * as friendsApi from "../api/friends";
import { friendTag } from "../utils/friends";

export default function Friends() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ friends: [], invites: [] });
  const [invited, setInvited] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      setData(await friendsApi.getFriends());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);

  // returns true when the action worked
  async function run(action) {
    setError("");
    setNotice("");
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  const add = (name) =>
    run(async () => {
      await friendsApi.addFriend(name);
      setNotice(`Friend request sent to ${name}`);
    });

  const invite = (id) =>
    run(async () => {
      await friendsApi.inviteFriend(id);
      setInvited((list) => [...list, id]);
    });

  const accept = (id) =>
    run(async () => {
      const { code } = await friendsApi.acceptInvite(id);
      if (code) navigate(`/room/${code}`);
      else await load();
    });

  const decline = (id) =>
    run(async () => {
      await friendsApi.declineInvite(id);
      await load();
    });

  const tag = friendTag(user.id);

  return (
    <Container className="py-8 max-sm:px-6!">
      <div className="flex flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold text-slate-900">Friends</h1>
            {data.invites.length > 0 && (
              <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-700">
                {data.invites.length} {data.invites.length === 1 ? "Invite" : "Invites"}
              </span>
            )}
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <AddFriend onAdd={add} />
            <button
              type="button"
              title="Copy your tag"
              onClick={() => run(async () => {
                await navigator.clipboard.writeText(tag);
                setNotice("Tag copied");
              })}
              className="flex h-11 cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 font-semibold text-slate-700"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {tag}
            </button>
          </div>
        </header>

        <Alert>{error}</Alert>
        {notice && <Alert type="success">{notice}</Alert>}

        <PendingInvites invites={data.invites} onAccept={accept} onDecline={decline} />
        <FriendList friends={data.friends} invited={invited} onInvite={invite} />
      </div>
    </Container>
  );
}