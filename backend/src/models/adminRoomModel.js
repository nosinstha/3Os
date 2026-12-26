import pool from "../config/db.js";
import { ROOM_SELECT } from "./roomModel.js";

export async function listAdminRooms({ q, status, visibility }) {
  const where = ["r.status <> 'closed'"];
  const params = [];

  if (q) {
    params.push(`%${q}%`);
    where.push(`(r.name ILIKE $${params.length} OR r.code ILIKE $${params.length})`);
  }
  if (status === "waiting" || status === "in_game") {
    params.push(status);
    where.push(`r.status = $${params.length}`);
  }
  if (visibility === "public") where.push("r.is_public = TRUE");
  if (visibility === "private") where.push("r.is_public = FALSE");

  const result = await pool.query(
    `${ROOM_SELECT} WHERE ${where.join(" AND ")} ORDER BY r.created_at DESC LIMIT 100`,
    params,
  );
  return result.rows;
}

export async function getRoomStats() {
  const result = await pool.query(`
    SELECT
      COUNT(*) FILTER (WHERE status <> 'closed')::int AS active_rooms,
      COUNT(*) FILTER (WHERE status = 'in_game')::int AS in_game,
      COUNT(*) FILTER (WHERE status = 'waiting')::int AS waiting,
      (SELECT COUNT(*)::int FROM room_players rp
       JOIN rooms r2 ON r2.id = rp.room_id
       WHERE r2.status <> 'closed') AS players_online
    FROM rooms
  `);
  return result.rows[0];
}

export async function getLatestSuspension(roomId) {
  const result = await pool.query(
    `SELECT id, created_at FROM room_messages
     WHERE room_id = $1 AND preset = 'suspension'
     ORDER BY id DESC LIMIT 1`,
    [roomId],
  );
  return result.rows[0] ?? null;
}

export async function getCooldownRemaining(since, seconds) {
  const result = await pool.query(
    `SELECT GREATEST(0, CEIL(
       $2::numeric - EXTRACT(EPOCH FROM (NOW()::timestamp - $1::timestamp))
     ))::int AS remaining`,
    [since, seconds],
  );
  return result.rows[0].remaining;
}