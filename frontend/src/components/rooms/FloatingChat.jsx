import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, X } from "lucide-react";
import Alert from "../ui/Alert";
import { getMessages, sendMessage } from "../../api/rooms";

const BTN = 56;
const MARGIN = 8;
const DRAG_THRESHOLD = 5;
const STORAGE_KEY = "chat-button-pos-v2";
const CLOSE_COOLDOWN_MS = 15000;

const ADMIN_PRESETS = [
  {
    key: "light",
    label: "Light warning",
    body: "⚠️ Admin notice: Please keep the chat respectful. Inappropriate messages are not allowed.",
    style: "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100",
  },
  {
    key: "last",
    label: "Last warning",
    body: "🚨 Final warning from admin: Continued inappropriate chat will result in this room being suspended.",
    style: "border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100",
  },
  {
    key: "suspension",
    label: "Suspension notice",
    body: "⛔ Admin notice: This room is being suspended due to inappropriate chat. It will be closed shortly.",
    style: "border-red-300 bg-red-50 text-red-800 hover:bg-red-100",
  },
];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function getBounds() {
  const header = document.querySelector("header");
  const footer = document.querySelector("footer");
  const viewH = window.innerHeight;

  let top = header ? Math.max(header.getBoundingClientRect().bottom, 0) : 0;
  let bottom = viewH;
  if (footer) {
    bottom = Math.min(bottom, footer.getBoundingClientRect().top);
  }

  if (bottom - top < BTN + MARGIN * 2) {
    top = Math.min(top, viewH - BTN - MARGIN * 2);
    bottom = top + BTN + MARGIN * 2;
  }

  return { top, bottom };
}

function clampPos(pos, w, bounds) {
  return {
    x: clamp(pos.x, MARGIN, w - BTN - MARGIN),
    y: clamp(pos.y, bounds.top + MARGIN, bounds.bottom - BTN - MARGIN),
  };
}

function loadPos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const pos = JSON.parse(raw);
    if (Number.isFinite(pos.x) && Number.isFinite(pos.y)) return pos;
  } catch {
    return null;
  }
  return null;
}

function savePos(pos) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pos));
  } catch {
    return;
  }
}

function defaultPos(w, bounds) {
  const free = bounds.bottom - bounds.top;
  return {
    x: w - BTN - 16,
    y: bounds.top + free * 0.7 - BTN / 2,
  };
}

function mergeMessages(current, incoming) {
  const map = new Map();
  [...current, ...incoming].forEach((m) => map.set(m.id, m));
  return [...map.values()].sort((a, b) => a.id - b.id);
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function presetBubbleStyle(preset) {
  if (preset === "suspension") return "border border-red-300 bg-red-50 text-red-900";
  if (preset === "last") return "border border-orange-300 bg-orange-50 text-orange-900";
  return "border border-amber-300 bg-amber-50 text-amber-900";
}

export default function FloatingChat({
  code,
  currentUserId,
  disabled = false,
  isAdmin = false,
  onCloseRoom,
  onCooldownChange,
}) {
  const [size, setSize] = useState({
    w: window.innerWidth,
    h: window.innerHeight,
  });
  const [bounds, setBounds] = useState(() => getBounds());
  const [pos, setPos] = useState(() => {
    const w = window.innerWidth;
    const b = getBounds();
    return clampPos(loadPos() ?? defaultPos(w, b), w, b);
  });
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [unread, setUnread] = useState(0);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const posRef = useRef(pos);
  const drag = useRef(null);
  const justDragged = useRef(false);
  const openRef = useRef(false);
  const lastId = useRef(0);
  const listRef = useRef(null);

  const isMobile = size.w < 640;

  // Cooldown is derived from the latest suspension notice in the chat,
  // so it survives refreshes and works for any admin viewing the room.
  const suspensionMsg = [...messages]
    .reverse()
    .find((m) => m.preset === "suspension");
  const suspensionTime = suspensionMsg
    ? new Date(suspensionMsg.createdAt).getTime()
    : NaN;
  const suspensionAt = Number.isFinite(suspensionTime) ? suspensionTime : null;
  const remainingSec =
    suspensionAt === null
      ? null
      : Math.max(0, Math.ceil((suspensionAt + CLOSE_COOLDOWN_MS - now) / 1000));
  const canClose = suspensionAt !== null && remainingSec === 0;

  function movePos(next) {
    posRef.current = next;
    setPos(next);
  }

  // Tick the clock while a cooldown is running
  useEffect(() => {
    if (suspensionAt === null) return undefined;
    const end = suspensionAt + CLOSE_COOLDOWN_MS;
    setNow(Date.now());
    if (Date.now() >= end) return undefined;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= end) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [suspensionAt]);

  // Report cooldown state to the parent so its Close button stays in sync
  useEffect(() => {
    onCooldownChange?.({
      unlocked: canClose,
      remainingSec,
      hasSuspension: suspensionAt !== null,
    });
  }, [canClose, remainingSec, suspensionAt, onCooldownChange]);

  useEffect(() => {
    function relayout() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const b = getBounds();
      setSize({ w, h });
      setBounds(b);
      const next = clampPos(posRef.current, w, b);
      if (next.x !== posRef.current.x || next.y !== posRef.current.y) {
        posRef.current = next;
        setPos(next);
      }
    }

    relayout();
    const frame = requestAnimationFrame(relayout);
    window.addEventListener("resize", relayout);
    window.addEventListener("scroll", relayout, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", relayout);
      window.removeEventListener("scroll", relayout);
    };
  }, []);

  useEffect(() => {
    openRef.current = open;
    if (open) setUnread(0);
  }, [open]);

  useEffect(() => {
    let stopped = false;
    let first = true;

    async function tick() {
      try {
        const data = await getMessages(code, lastId.current);
        if (stopped) return;
        const incoming = data.messages;
        if (incoming.length === 0) {
          first = false;
          return;
        }
        lastId.current = incoming[incoming.length - 1].id;
        setMessages((current) => mergeMessages(current, incoming));
        if (first) {
          first = false;
          return;
        }
        if (!openRef.current) {
          const fresh = incoming.filter((m) => m.userId !== currentUserId);
          if (fresh.length > 0) setUnread((n) => n + fresh.length);
        }
      } catch {
        return;
      }
    }

    tick();
    const timer = setInterval(tick, 2000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [code, currentUserId]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  function handlePointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest("[data-nodrag]")) return;
    justDragged.current = false;
    drag.current = {
      startX: e.clientX,
      startY: e.clientY,
      origin: posRef.current,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    d.moved = true;
    const b = getBounds();
    setBounds(b);
    movePos(
      clampPos({ x: d.origin.x + dx, y: d.origin.y + dy }, size.w, b),
    );
  }

  function handlePointerEnd() {
    const d = drag.current;
    drag.current = null;
    if (d && d.moved) {
      justDragged.current = true;
      savePos(posRef.current);
    }
  }

  function handleButtonClick() {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    setOpen((value) => !value);
  }

  // Regular players: free-text messages
  async function handleSend(e) {
    e.preventDefault();
    const body = text.trim();
    if (isAdmin || !body || sending || disabled) return;

    setSending(true);
    setError("");
    try {
      const data = await sendMessage(code, body);
      lastId.current = Math.max(lastId.current, data.message.id);
      setMessages((current) => mergeMessages(current, [data.message]));
      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  // Admin: preset notices only
  async function handleAdminPreset(preset) {
    if (!isAdmin || sending || disabled) return;

    setSending(true);
    setError("");
    try {
      const data = await sendMessage(code, preset.body, preset.key);
      lastId.current = Math.max(lastId.current, data.message.id);
      setMessages((current) => mergeMessages(current, [data.message]));
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function handleCloseRoomClick() {
    if (!canClose) return;
    if (window.confirm("Close this room because of inappropriate chat?")) {
      onCloseRoom?.();
    }
  }

  const panelW = isMobile ? size.w - 16 : Math.min(360, size.w - 16);
  const panelH = isMobile
    ? Math.min(Math.round(size.h * 0.7), 520)
    : Math.min(460, size.h - 16);

  let panelStyle;
  if (isMobile) {
    panelStyle = { left: 8, right: 8, bottom: 8, height: panelH };
  } else {
    const minTop = Math.max(8, bounds.top + 8);
    const left = clamp(pos.x + BTN - panelW, 8, size.w - panelW - 8);
    const above = pos.y - panelH - 8;
    const top =
      above >= minTop
        ? above
        : clamp(pos.y + BTN + 8, minTop, size.h - panelH - 8);
    panelStyle = { left, top, width: panelW, height: panelH };
  }

  const last = messages[messages.length - 1];

  let closeLabel = "Close room (send a suspension notice first)";
  if (suspensionAt !== null) {
    closeLabel = canClose ? "Close room" : `Close room (${remainingSec}s)`;
  }

  return (
    <>
      {open && (
        <div
          className="fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          style={panelStyle}
        >
          <div
            onPointerDown={isMobile ? undefined : handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className={`flex touch-none select-none items-center justify-between border-b border-slate-200 bg-brand-50 px-4 py-3 ${
              isMobile ? "" : "cursor-move"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <h2 className="text-base font-bold text-slate-900">Live Chat</h2>
            </div>
            <button
              type="button"
              data-nodrag
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            ref={listRef}
            className="flex flex-1 flex-col gap-3 overflow-y-auto bg-slate-50 p-4"
          >
            {messages.length === 0 && (
              <p className="m-auto text-sm text-slate-500">
                {isAdmin ? "No messages yet." : "No messages yet. Say hello!"}
              </p>
            )}
            {messages.map((m) => {
              const mine = m.userId === currentUserId;
              let bubble;
              if (m.preset) {
                bubble = presetBubbleStyle(m.preset);
              } else if (mine) {
                bubble = "bg-brand-600 text-white";
              } else {
                bubble = "border border-slate-200 bg-white text-slate-900";
              }
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    mine ? "items-end" : "items-start"
                  }`}
                >
                  <p className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {m.name}
                    </span>
                    {m.role === "admin" && (
                      <span className="rounded-full bg-brand-100 px-2 py-0.5 font-semibold text-brand-700">
                        Admin
                      </span>
                    )}
                    <span>{formatTime(m.createdAt)}</span>
                  </p>
                  <p
                    className={`max-w-[85%] break-words rounded-2xl px-4 py-2 text-sm ${bubble}`}
                  >
                    {m.body}
                  </p>
                </div>
              );
            })}
          </div>

          {isAdmin ? (
            <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 p-3">
              <Alert>{error}</Alert>
              <p className="text-center text-xs font-semibold text-slate-600">
                Admins can only send preset notices.
              </p>
              <div className="flex flex-col gap-2">
                {ADMIN_PRESETS.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => handleAdminPreset(preset)}
                    disabled={disabled || sending}
                    className={`min-h-10 rounded-lg border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${preset.style}`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              {onCloseRoom && !disabled && (
                <button
                  type="button"
                  onClick={handleCloseRoomClick}
                  disabled={!canClose}
                  className="min-h-11 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:hover:bg-slate-300"
                >
                  {closeLabel}
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2 border-t border-slate-200 p-3">
              <Alert>{error}</Alert>
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={300}
                  disabled={disabled}
                  placeholder={
                    disabled ? "Chat is closed" : "Type a message..."
                  }
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base outline-none focus:border-brand-600 disabled:bg-slate-100"
                />
                <button
                  type="submit"
                  disabled={disabled || sending || !text.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-5 w-5" />
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {!(open && isMobile) && (
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClick={handleButtonClick}
          aria-label={open ? "Close chat" : "Open chat"}
          title={
            last && !open
              ? `${last.name}: ${last.body}`
              : "Drag to move, click to chat"
          }
          className="fixed z-50 flex touch-none select-none items-center justify-center rounded-full bg-brand-600 text-white shadow-lg hover:bg-brand-700 active:scale-95"
          style={{ left: pos.x, top: pos.y, width: BTN, height: BTN }}
        >
          {open ? (
            <X className="h-6 w-6" />
          ) : (
            <MessageSquare className="h-6 w-6" />
          )}
          {!open && unread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      )}
    </>
  );
}