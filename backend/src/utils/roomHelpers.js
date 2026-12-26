import { findRoomByCode, isMember } from "../models/roomModel.js";
import { AppError } from "./AppError.js";

export function toRoom(r) {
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

export async function loadRoom(code) {
  const room = await findRoomByCode(String(code).toUpperCase());
  if (!room) throw new AppError("Room not found", 404);
  return room;
}

export async function accessRoom(req) {
  const room = await loadRoom(req.params.code);
  const user = req.currentUser;

  if (user.role !== "admin" && !(await isMember(room.id, user.id))) {
    throw new AppError("You are not in this room", 403);
  }
  return room;
}