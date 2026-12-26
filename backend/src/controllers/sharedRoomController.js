import { addMessage, getPlayers, listMessages } from "../models/roomModel.js";
import { AppError } from "../utils/AppError.js";
import { accessRoom, toRoom } from "../utils/roomHelpers.js";

const ADMIN_PRESETS = ["light", "last", "suspension"];

const toMessage = (m) => ({
  id: m.id,
  body: m.body,
  preset: m.preset ?? null,
  createdAt: m.created_at,
  userId: m.user_id,
  name: m.full_name,
  role: m.role,
});

export async function getRoom(req, res) {
  const user = req.currentUser;
  const room = await accessRoom(req);
  const players = await getPlayers(room.id);

  res.json({
    room: toRoom(room),
    players: players.map((p) => ({
      id: p.id,
      fullName: p.full_name,
      avatar: p.avatar,
      isHost: p.id === room.host_id,
    })),
    viewer: {
      id: user.id,
      role: user.role,
      isHost: room.host_id === user.id,
      isMember: players.some((p) => p.id === user.id),
    },
  });
}

export async function listMsgs(req, res) {
  const room = await accessRoom(req);
  const after = Number.parseInt(req.query.after, 10);
  const messages = await listMessages(room.id, Number.isNaN(after) ? 0 : after);

  res.json({ messages: messages.map(toMessage) });
}

export async function sendMsg(req, res) {
  const user = req.currentUser;
  const room = await accessRoom(req);

  if (room.status === "closed") throw new AppError("This room is closed", 409);

  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  if (body.length < 1 || body.length > 300) {
    throw new AppError("Message must be 1-300 characters", 400);
  }

  const preset = req.body?.preset ?? null;
  if (preset !== null) {
    if (user.role !== "admin") {
      throw new AppError("Only admins can send preset notices", 403);
    }
    if (!ADMIN_PRESETS.includes(preset)) {
      throw new AppError("Invalid admin notice", 400);
    }
  }

  const message = await addMessage(room.id, user.id, body, preset);
  res.status(201).json({ message: toMessage(message) });
}