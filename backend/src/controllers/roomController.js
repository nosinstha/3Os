import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import {
  addMessage,
  addPlayer,
  createRoom,
  findActiveRoomForUser,
  findRoomByCode,
  getLatestSuspension,
  getPlayers,
  getRoomStats,
  isMember,
  listAdminRooms,
  listMessages,
  listPublicRooms,
  removePlayer,
  setRoomStatus,
  updateRoom,
} from "../models/roomModel.js";

const CATEGORIES = ["food", "movies", "animals", "scifi", "travel", "history"];
const DIFFICULTIES = ["beginner", "balanced", "hardcore"];
const MIN_PLAYERS_TO_START = 4;
const CLOSE_COOLDOWN_SEC = 15;
const ADMIN_PRESETS = ["light", "last", "suspension"];

function toRoom(r) {
  return {
    id: r.id,
    code: r.code,
    name: r.name,
    hostId: r.host_id,
    hostName: r.host_name,
    isPublic: r.is_public,
    totalRounds: r.total_rounds,
    imposters: r.imposters,
    maxPlayers: r.max_players,
    categories: r.categories,
    difficulty: r.difficulty,
    status: r.status,
    playerCount: r.player_count,
    preview: r.preview ?? [],
    createdAt: r.created_at,
    latestSuspensionAt: r.latest_suspension_at,
  };
}

function toMessage(m) {
  return {
    id: m.id,
    body: m.body,
    preset: m.preset ?? null,
    createdAt: m.created_at,
    userId: m.user_id,
    name: m.full_name,
    role: m.role,
  };
}

function parseRoom(body) {
  const b = body ?? {};
  const name = typeof b.name === "string" ? b.name.trim() : "";

  if (name.length < 3 || name.length > 40) {
    throw new AppError("Lobby name must be 3-40 characters", 400);
  }

  const totalRounds = Number(b.totalRounds);

  if (![3, 5, 7].includes(totalRounds)) {
    throw new AppError("Rounds must be 3, 5 or 7", 400);
  }

  const imposters = Number(b.imposters);

  if (![1, 2].includes(imposters)) {
    throw new AppError("Imposters must be 1 or 2", 400);
  }

  const maxPlayers = Number(b.maxPlayers);

  if (!Number.isInteger(maxPlayers) || maxPlayers < 4 || maxPlayers > 10) {
    throw new AppError("Players must be between 4 and 10", 400);
  }

  if (imposters === 2 && maxPlayers < 6) {
    throw new AppError("2 imposters need at least 6 players", 400);
  }

  const categories = Array.isArray(b.categories)
    ? [...new Set(b.categories)].filter((c) => CATEGORIES.includes(c))
    : [];

  if (categories.length === 0) {
    throw new AppError("Pick at least one category", 400);
  }

  if (!DIFFICULTIES.includes(b.difficulty)) {
    throw new AppError("Invalid difficulty", 400);
  }

  return {
    name,
    isPublic: b.isPublic === true,
    totalRounds,
    imposters,
    maxPlayers,
    categories,
    difficulty: b.difficulty,
  };
}

async function loadRoom(code) {
  const room = await findRoomByCode(String(code).toUpperCase());

  if (!room) {
    throw new AppError("Room not found", 404);
  }

  return room;
}

async function accessRoom(req) {
  const room = await loadRoom(req.params.code);
  const user = req.currentUser;

  if (user.role !== "admin" && !(await isMember(room.id, user.id))) {
    throw new AppError("You are not in this room", 403);
  }

  return room;
}

export async function listPublic(req, res) {
  const category = CATEGORIES.includes(req.query.category)
    ? req.query.category
    : null;

  const rooms = await listPublicRooms(category);

  res.json({
    rooms: rooms.map(toRoom),
  });
}

export async function myRoom(req, res) {
  const room = await findActiveRoomForUser(req.currentUser.id);

  res.json({
    room: room ?? null,
  });
}

export async function adminOverview(req, res) {
  const q = String(req.query.q ?? "").trim().slice(0, 40);
  const status = String(req.query.status ?? "");
  const visibility = String(req.query.visibility ?? "");

  const [rooms, stats] = await Promise.all([
    listAdminRooms({ q, status, visibility }),
    getRoomStats(),
  ]);

  res.json({
    stats: {
      activeRooms: stats.active_rooms,
      playersOnline: stats.players_online,
      inGame: stats.in_game,
      waiting: stats.waiting,
    },
    rooms: rooms.map(toRoom),
  });
}

export async function create(req, res) {
  const user = req.currentUser;
  const active = await findActiveRoomForUser(user.id);

  if (active) {
    throw new AppError(`You are already in room ${active.code}`, 409);
  }

  const code = await createRoom(user.id, parseRoom(req.body));

  res.status(201).json({ code });
}

export async function join(req, res) {
  const user = req.currentUser;

  const code =
    typeof req.body?.code === "string"
      ? req.body.code.trim().toUpperCase()
      : "";

  if (!/^[A-Z0-9]{4,6}$/.test(code)) {
    throw new AppError("Enter a valid room code", 400);
  }

  const room = await findRoomByCode(code);

  if (!room || room.status === "closed") {
    throw new AppError("Room not found", 404);
  }

  if (await isMember(room.id, user.id)) {
    return res.json({ code: room.code });
  }

  const active = await findActiveRoomForUser(user.id);

  if (active) {
    throw new AppError(`You are already in room ${active.code}`, 409);
  }

  const outcome = await addPlayer(room.id, user.id);

  if (outcome === "full") {
    throw new AppError("This room is full", 409);
  }

  if (outcome === "started") {
    throw new AppError("This game has already started", 409);
  }

  if (outcome === "closed") {
    throw new AppError("Room not found", 404);
  }

  res.json({ code: room.code });
}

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

export async function update(req, res) {
  const user = req.currentUser;
  const room = await loadRoom(req.params.code);

  if (room.host_id !== user.id) {
    throw new AppError("Only the host can edit this room", 403);
  }

  if (room.status !== "waiting") {
    throw new AppError("The room can only be edited while waiting", 409);
  }

  const data = parseRoom(req.body);

  if (data.maxPlayers < room.player_count) {
    throw new AppError(
      `Max players cannot be below the ${room.player_count} players inside`,
      400,
    );
  }

  await updateRoom(room.id, data);

  const fresh = await findRoomByCode(room.code);

  res.json({
    room: toRoom(fresh),
  });
}

export async function leave(req, res) {
  const user = req.currentUser;
  const room = await loadRoom(req.params.code);

  if (room.host_id === user.id) {
    throw new AppError("The host must close the room instead of leaving", 400);
  }

  await removePlayer(room.id, user.id);

  res.json({
    message: "Left the room",
  });
}

export async function start(req, res) {
  const user = req.currentUser;
  const room = await loadRoom(req.params.code);

  if (room.host_id !== user.id) {
    throw new AppError("Only the host can start the game", 403);
  }

  if (room.status !== "waiting") {
    throw new AppError("The game cannot be started", 409);
  }

  if (room.player_count < MIN_PLAYERS_TO_START) {
    throw new AppError(
      `You need at least ${MIN_PLAYERS_TO_START} players to start`,
      409,
    );
  }

  await setRoomStatus(room.id, "in_game");

  res.json({
    message: "Game started",
  });
}

export async function close(req, res) {
  const user = req.currentUser;
  const room = await loadRoom(req.params.code);

  if (user.role !== "admin" && room.host_id !== user.id) {
    throw new AppError("Only the host can close this room", 403);
  }

  if (room.status === "closed") {
    throw new AppError("This room is already closed", 409);
  }

  if (user.role === "admin") {
    const suspension = await getLatestSuspension(room.id);

    if (!suspension) {
      throw new AppError(
        "Send a suspension notice before closing the room",
        403,
      );
    }

    const result = await pool.query(
      `SELECT GREATEST(
         0,
         CEIL(
           $2::numeric -
           EXTRACT(EPOCH FROM (NOW()::timestamp - $1::timestamp))
         )
       )::int AS remaining`,
      [suspension.created_at, CLOSE_COOLDOWN_SEC],
    );

    const remaining = result.rows[0].remaining;

    if (remaining > 0) {
      throw new AppError(
        `You must wait ${remaining} more seconds before closing this room`,
        409,
      );
    }
  }

  await setRoomStatus(room.id, "closed");

  res.json({
    message: "Room closed",
  });
}

export async function listMsgs(req, res) {
  const room = await accessRoom(req);
  const after = Number.parseInt(req.query.after, 10);

  const messages = await listMessages(
    room.id,
    Number.isNaN(after) ? 0 : after,
  );

  res.json({
    messages: messages.map(toMessage),
  });
}

export async function sendMsg(req, res) {
  const user = req.currentUser;
  const room = await accessRoom(req);

  if (room.status === "closed") {
    throw new AppError("This room is closed", 409);
  }

  const body =
    typeof req.body?.body === "string"
      ? req.body.body.trim()
      : "";

  if (body.length < 1 || body.length > 300) {
    throw new AppError("Message must be 1-300 characters", 400);
  }

  const requestedPreset = req.body?.preset ?? null;

  if (requestedPreset !== null) {
    if (user.role !== "admin") {
      throw new AppError("Only admins can send preset notices", 403);
    }

    if (!ADMIN_PRESETS.includes(requestedPreset)) {
      throw new AppError("Invalid admin notice", 400);
    }
  }

  const message = await addMessage(
    room.id,
    user.id,
    body,
    requestedPreset,
  );

  res.status(201).json({
    message: toMessage(message),
  });
}
