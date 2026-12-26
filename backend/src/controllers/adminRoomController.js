import { setRoomStatus } from "../models/roomModel.js";
import {
  getCooldownRemaining,
  getLatestSuspension,
  getRoomStats,
  listAdminRooms,
} from "../models/adminRoomModel.js";
import { AppError } from "../utils/AppError.js";
import { loadRoom, toRoom } from "../utils/roomHelpers.js";

const CLOSE_COOLDOWN_SEC = 15;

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

export async function adminClose(req, res) {
  const room = await loadRoom(req.params.code);

  if (room.status === "closed") {
    throw new AppError("This room is already closed", 409);
  }

  const suspension = await getLatestSuspension(room.id);
  if (!suspension) {
    throw new AppError("Send a suspension notice before closing the room", 403);
  }

  const remaining = await getCooldownRemaining(suspension.created_at, CLOSE_COOLDOWN_SEC);
  if (remaining > 0) {
    throw new AppError(`You must wait ${remaining} more seconds before closing this room`, 409);
  }

  await setRoomStatus(room.id, "closed");
  res.json({ message: "Room closed" });
}