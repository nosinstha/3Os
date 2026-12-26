import {
  addPlayer,
  createRoom,
  findActiveRoomForUser,
  findRoomByCode,
  isMember,
  listPublicRooms,
  removePlayer,
  setRoomStatus,
  updateRoom,
} from "../models/roomModel.js";
import { AppError } from "../utils/AppError.js";
import { loadRoom, toRoom } from "../utils/roomHelpers.js";

const CATEGORIES = ["food", "movies", "animals", "scifi", "travel", "history"];
const DIFFICULTIES = ["beginner", "balanced", "hardcore"];

function parseRoom(body) {
  const b = body ?? {};
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const totalRounds = Number(b.totalRounds);
  const imposters = Number(b.imposters);
  const maxPlayers = Number(b.maxPlayers);
  const categories = Array.isArray(b.categories)
    ? [...new Set(b.categories)].filter((c) => CATEGORIES.includes(c))
    : [];

  if (name.length < 3 || name.length > 40) {
    throw new AppError("Lobby name must be 3-40 characters", 400);
  }
  if (![3, 5, 7].includes(totalRounds)) {
    throw new AppError("Rounds must be 3, 5 or 7", 400);
  }
  if (![1, 2].includes(imposters)) {
    throw new AppError("Imposters must be 1 or 2", 400);
  }
  if (!Number.isInteger(maxPlayers) || maxPlayers < 4 || maxPlayers > 10) {
    throw new AppError("Players must be between 4 and 10", 400);
  }
  if (imposters === 2 && maxPlayers < 6) {
    throw new AppError("2 imposters need at least 6 players", 400);
  }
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

export async function listPublic(req, res) {
  const category = CATEGORIES.includes(req.query.category) ? req.query.category : null;
  const rooms = await listPublicRooms(category);
  res.json({ rooms: rooms.map(toRoom) });
}

export async function myRoom(req, res) {
  const room = await findActiveRoomForUser(req.currentUser.id);
  res.json({ room: room ?? null });
}

export async function create(req, res) {
  const user = req.currentUser;
  const active = await findActiveRoomForUser(user.id);
  if (active) throw new AppError(`You are already in room ${active.code}`, 409);

  const code = await createRoom(user.id, parseRoom(req.body));
  res.status(201).json({ code });
}

export async function join(req, res) {
  const user = req.currentUser;
  const code = typeof req.body?.code === "string" ? req.body.code.trim().toUpperCase() : "";

  if (!/^[A-Z0-9]{4,6}$/.test(code)) {
    throw new AppError("Enter a valid room code", 400);
  }

  const room = await findRoomByCode(code);
  if (!room || room.status === "closed") throw new AppError("Room not found", 404);
  if (await isMember(room.id, user.id)) return res.json({ code: room.code });

  const active = await findActiveRoomForUser(user.id);
  if (active) throw new AppError(`You are already in room ${active.code}`, 409);

  const outcome = await addPlayer(room.id, user.id);
  if (outcome === "full") throw new AppError("This room is full", 409);
  if (outcome === "started") throw new AppError("This game has already started", 409);
  if (outcome === "closed") throw new AppError("Room not found", 404);

  res.json({ code: room.code });
}

export async function update(req, res) {
  const room = await loadRoom(req.params.code);

  if (room.host_id !== req.currentUser.id) {
    throw new AppError("Only the host can edit this room", 403);
  }
  if (room.status !== "waiting") {
    throw new AppError("The room can only be edited while waiting", 409);
  }

  const data = parseRoom(req.body);
  if (data.maxPlayers < room.player_count) {
    throw new AppError(`Max players cannot be below the ${room.player_count} players inside`, 400);
  }

  await updateRoom(room.id, data);
  res.json({ room: toRoom(await findRoomByCode(room.code)) });
}

export async function leave(req, res) {
  const room = await loadRoom(req.params.code);

  if (room.host_id === req.currentUser.id) {
    throw new AppError("The host must close the room instead of leaving", 400);
  }

  await removePlayer(room.id, req.currentUser.id);
  res.json({ message: "Left the room" });
}

export async function start(req, res) {
  const room = await loadRoom(req.params.code);

  if (room.host_id !== req.currentUser.id) {
    throw new AppError("Only the host can start the game", 403);
  }
  if (room.status !== "waiting") {
    throw new AppError("The game cannot be started", 409);
  }

  const needed = room.imposters === 2 ? 6 : 4;
  if (room.player_count < needed) {
    throw new AppError(`You need at least ${needed} players to start`, 409);
  }

  await setRoomStatus(room.id, "in_game");
  res.json({ message: "Game started" });
}

export async function closeOwnRoom(req, res) {
  const room = await loadRoom(req.params.code);

  if (room.host_id !== req.currentUser.id) {
    throw new AppError("Only the host can close this room", 403);
  }
  if (room.status === "closed") {
    throw new AppError("This room is already closed", 409);
  }

  await setRoomStatus(room.id, "closed");
  res.json({ message: "Room closed" });
}