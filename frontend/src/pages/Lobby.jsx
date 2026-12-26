import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Clock, Copy, Hourglass, Share2 } from "lucide-react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import FloatingChat from "../components/rooms/FloatingChat";
import RoomFormModal from "../components/rooms/RoomFormModal";
import {
  PlayerAvatar,
  StatusBadge,
  categoryLabel,
} from "../components/rooms/RoomParts";
import { useAuth } from "../hooks/useAuth";
import { closeRoom, getRoom, leaveRoom, startRoom } from "../api/rooms";

const COOLDOWN_SEC = 15;

// shared button style: small on phones, lifts on hover, presses on tap
const actionBtn =
  "transition-all! enabled:hover:-translate-y-0.5 enabled:hover:shadow-md enabled:active:scale-95 max-sm:min-h-11 max-sm:px-2 max-sm:text-sm";

export default function Lobby() {
  const { code } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user.role === "admin";
  const backPath = isAdmin ? "/admin/rooms" : "/play";

  const [data, setData] = useState(null);
  const [fatal, setFatal] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [closeState, setCloseState] = useState({
    unlocked: false,
    remainingSec: null,
    hasSuspension: false,
  });

  const load = useCallback(async () => {
    try {
      const result = await getRoom(code);
      setData(result);
      setFatal("");
    } catch (err) {
      if (err.status) setFatal(err.message);
    }
  }, [code]);

  // refresh the room every 3 seconds
  useEffect(() => {
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [load]);

  // run a room action and show any error
  async function run(action, after) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await action();
      if (after) after();
      else await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleLeave() {
    if (!window.confirm("Leave this room?")) return;
    run(() => leaveRoom(code), () => navigate("/play"));
  }

  function handleClose() {
    if (isAdmin && !closeState.unlocked) return;
    if (!window.confirm("Close this room for everyone?")) return;
    run(() => closeRoom(code), () => navigate(backPath));
  }

  function handleCloseFromChat() {
    if (isAdmin && !closeState.unlocked) return;
    run(() => closeRoom(code), () => navigate(backPath));
  }

  function handleStart() {
    run(() => startRoom(code));
  }

  async function copyText(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(message);
    } catch {
      setError("Could not copy. Copy it manually instead.");
    }
  }

  function inviteLink() {
    return `${window.location.origin}/join/${code}`;
  }

  async function handleInvite() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join my 3Os room",
          text: `Join my 3Os room with code ${code}`,
          url: inviteLink(),
        });
      } catch {
        // user closed the share menu
      }
      return;
    }

    copyText(inviteLink(), "Invite link copied");
  }

  // message card for errors and closed rooms
  function messageCard(title, text) {
    return (
      <Container className="py-5 sm:py-10 max-sm:px-8! max-sm:pt-10! max-sm:pb-16!">
        <Card className="mx-auto max-w-lg text-center">
          <h1 className="text-base sm:text-xl font-bold text-slate-900">{title}</h1>
          <p className="mt-2 text-slate-600">{text}</p>
          <Button as={Link} to={backPath} className="mt-5">
            Back
          </Button>
        </Card>
      </Container>
    );
  }

  if (fatal) return messageCard("Cannot open room", fatal);

  if (!data) {
    return <p className="p-10 text-center text-slate-600">Loading room...</p>;
  }

  const { room, players, viewer } = data;

  if (room.status === "closed") {
    return messageCard("Room closed", `${room.name} (${room.code}) has been closed.`);
  }

  const MIN_PLAYERS = room.imposters === 2 ? 6 : 4;
  const slots = Math.max(room.maxPlayers - players.length, 0);
  const ready = players.length >= MIN_PLAYERS;
  const needed = MIN_PLAYERS - players.length;
  const copied = notice === "Invite link copied";

  return (
    <Container className="py-8 max-sm:px-8! max-sm:pt-10! max-sm:pb-16!">
      <div className="flex flex-col gap-10 pb-24 sm:gap-8">
        <Link
          to={backPath}
          className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          {isAdmin ? "Back to Game Rooms" : "Back to Play"}
        </Link>

        <Alert>{error}</Alert>
        {notice && <Alert type="success">{notice}</Alert>}

        {isAdmin && (
          <div className="rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-slate-700">
            <strong>Admin inspection mode.</strong>
            <span className="max-sm:hidden">
              {" "}You can read the chat and send preset warnings. To close the
              room, send a suspension notice first, then the Close room button
              unlocks after 15 seconds.
            </span>
          </div>
        )}

        {room.status === "in_game" && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            The game has started. The game screen is coming in the next sprint.
          </div>
        )}

        {/* room code card */}
        <Card className="p-3.5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Room code
                </p>
                <StatusBadge status={room.status} />
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="font-mono text-xl font-extrabold tracking-widest text-brand-700 sm:text-4xl">
                  {room.code}
                </span>

                <button
                  type="button"
                  onClick={() => copyText(inviteLink(), "Invite link copied")}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-100 active:scale-95"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied!" : "Copy Link"}
                </button>
              </div>

              <p className="mt-3 text-sm text-slate-600 max-sm:hidden">
                {room.name} • Host {room.hostName} •{" "}
                {room.isPublic ? "Public" : "Private"}
              </p>
            </div>

            <dl className="max-sm:hidden grid grid-cols-3 gap-3 rounded-xl bg-brand-50 p-4 text-sm sm:gap-4">
              <div>
                <dt className="text-xs font-bold uppercase text-slate-500">Players</dt>
                <dd className="font-bold text-slate-900">
                  {players.length} / {room.maxPlayers}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase text-slate-500">Imposters</dt>
                <dd className="font-bold text-red-700">{room.imposters}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase text-slate-500">Category</dt>
                <dd className="font-bold text-slate-900">
                  {categoryLabel(room.categories[0])}
                  {room.categories.length > 1 ? ` +${room.categories.length - 1}` : ""}
                </dd>
              </div>
            </dl>
          </div>
        </Card>

        {/* action buttons */}
        {isAdmin ? (
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-3">
              {closeState.hasSuspension && !closeState.unlocked && (
                <span
                  role="timer"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200"
                >
                  <Clock className="h-3.5 w-3.5" />
                  Unlocks in {closeState.remainingSec}s
                </span>
              )}

              <Button
                variant="neutral"
                onClick={handleClose}
                disabled={busy || !closeState.unlocked}
                className={actionBtn}
              >
                Close room
              </Button>
            </div>

            {closeState.hasSuspension && !closeState.unlocked && (
              <div className="h-1.5 w-48 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, ((closeState.remainingSec ?? 0) / COOLDOWN_SEC) * 100)}%`,
                  }}
                />
              </div>
            )}

            {!closeState.unlocked && (
              <p className="text-xs text-slate-500">
                {closeState.hasSuspension
                  ? "Suspension notice sent. Close room unlocks after the cool-off."
                  : "Send a suspension notice from the chat to unlock."}
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:justify-end">
            <Button variant="outline" onClick={handleInvite} className={actionBtn}>
              <Share2 className="h-4 w-4" />
              Invite Friends
            </Button>

            {viewer.isHost ? (
              <>
                {room.status === "waiting" && (
                  <Button
                    variant="neutral"
                    onClick={() => setEditing(true)}
                    disabled={busy}
                    className={actionBtn}
                  >
                    Edit Room
                  </Button>
                )}

                <Button
                  variant="neutral"
                  onClick={handleClose}
                  disabled={busy}
                  className={actionBtn}
                >
                  Close the room
                </Button>

                <Button
                  onClick={handleStart}
                  disabled={busy || !ready || room.status !== "waiting"}
                  className={actionBtn}
                >
                  Start Game ({players.length}/{room.maxPlayers}) →
                </Button>
              </>
            ) : (
              <Button variant="neutral" onClick={handleLeave} disabled={busy} className={actionBtn}>
                Leave room
              </Button>
            )}
          </div>
        )}

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Connected players
            </h2>
            <span className={`text-xs font-semibold ${ready ? "text-emerald-700" : "text-amber-700"}`}>
              {ready
                ? `● Room Ready (Min. ${MIN_PLAYERS})`
                : `● Need ${needed} more player${needed > 1 ? "s" : ""}`}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md"
              >
                <PlayerAvatar name={player.fullName} avatar={player.avatar} size="h-11 w-11" />

                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold text-slate-900">
                    <span className="truncate">{player.fullName}</span>
                    {player.isHost && (
                      <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        HOST
                      </span>
                    )}
                  </p>
                  <p className="text-xs font-semibold text-emerald-700">Ready</p>
                </div>
              </div>
            ))}

            {Array.from({ length: slots }).map((_, index) => (
              <div
                key={`slot-${index}`}
                className="flex items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-slate-400"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100">
                  <Hourglass className="h-5 w-5 motion-safe:animate-pulse" />
                </span>
                <div>
                  <p className="text-sm italic">Waiting for player...</p>
                  <p className="text-xs">Open</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <FloatingChat
          code={room.code}
          currentUserId={viewer.id}
          disabled={room.status === "closed"}
          isAdmin={isAdmin}
          onCloseRoom={isAdmin ? handleCloseFromChat : undefined}
          onCooldownChange={isAdmin ? setCloseState : undefined}
        />
      </div>

      {editing && (
        <RoomFormModal
          mode="edit"
          room={room}
          playerCount={players.length}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            setNotice("Room updated");
            load();
          }}
        />
      )}
    </Container>
  );
}