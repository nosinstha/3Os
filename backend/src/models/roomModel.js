import pool from "../config/db.js";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateCode() {
  let code = "";

  for (let i = 0; i < 5; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }

  return code;
}

const ROOM_SELECT = `
  SELECT
    r.id,
    r.code,
    r.name,
    r.host_id,
    r.is_public,
    r.total_rounds,
    r.imposters,
    r.max_players,
    r.categories,
    r.difficulty,
    r.status,
    r.created_at,
    u.full_name AS host_name,
    (
      SELECT COUNT(*)::int
      FROM room_players rp
      WHERE rp.room_id = r.id
    ) AS player_count,
    ARRAY(
      SELECT pu.full_name
      FROM room_players rp2
      JOIN users pu ON pu.id = rp2.user_id
      WHERE rp2.room_id = r.id
      ORDER BY rp2.joined_at
      LIMIT 4
    ) AS preview,
    (
      SELECT rm.created_at
      FROM room_messages rm
      WHERE rm.room_id = r.id
        AND rm.preset = 'suspension'
      ORDER BY rm.id DESC
      LIMIT 1
    ) AS latest_suspension_at
  FROM rooms r
  JOIN users u ON u.id = r.host_id
`;

export async function createRoomTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS rooms (
      id SERIAL PRIMARY KEY,
      code VARCHAR(6) UNIQUE NOT NULL,
      name VARCHAR(40) NOT NULL,
      host_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      is_public BOOLEAN NOT NULL DEFAULT FALSE,
      total_rounds INT NOT NULL DEFAULT 5,
      imposters INT NOT NULL DEFAULT 1,
      max_players INT NOT NULL DEFAULT 8,
      categories TEXT[] NOT NULL DEFAULT '{}',
      difficulty VARCHAR(10) NOT NULL DEFAULT 'balanced',
      status VARCHAR(10) NOT NULL DEFAULT 'waiting'
        CHECK (status IN ('waiting', 'in_game', 'closed')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS room_players (
      room_id INT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      joined_at TIMESTAMP NOT NULL DEFAULT NOW(),
      PRIMARY KEY (room_id, user_id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS room_messages (
      id SERIAL PRIMARY KEY,
      room_id INT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body VARCHAR(300) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE room_messages
    ADD COLUMN IF NOT EXISTS preset VARCHAR(20)
  `);
}

export async function createRoom(hostId, d) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let created;

    for (let i = 0; i < 10 && !created; i++) {
      const result = await client.query(
        `INSERT INTO rooms
          (code, name, host_id, is_public, total_rounds, imposters,
           max_players, categories, difficulty)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (code) DO NOTHING
         RETURNING id, code`,
        [
          generateCode(),
          d.name,
          hostId,
          d.isPublic,
          d.totalRounds,
          d.imposters,
          d.maxPlayers,
          d.categories,
          d.difficulty,
        ],
      );

      created = result.rows[0];
    }

    if (!created) {
      throw new Error("Could not generate a room code");
    }

    await client.query(
      "INSERT INTO room_players (room_id, user_id) VALUES ($1, $2)",
      [created.id, hostId],
    );

    await client.query("COMMIT");

    return created.code;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function findRoomByCode(code) {
  const result = await pool.query(
    `${ROOM_SELECT} WHERE r.code = $1`,
    [code],
  );

  return result.rows[0];
}

export async function listPublicRooms(category) {
  const result = await pool.query(
    `${ROOM_SELECT}
     WHERE r.is_public = TRUE
       AND r.status = 'waiting'
       AND ($1::text IS NULL OR $1 = ANY(r.categories))
     ORDER BY r.created_at DESC
     LIMIT 50`,
    [category],
  );

  return result.rows;
}

export async function listAdminRooms({ q, status, visibility }) {
  const where = ["r.status <> 'closed'"];
  const params = [];

  if (q) {
    params.push(`%${q}%`);
    where.push(
      `(r.name ILIKE $${params.length} OR r.code ILIKE $${params.length})`,
    );
  }

  if (status === "waiting" || status === "in_game") {
    params.push(status);
    where.push(`r.status = $${params.length}`);
  }

  if (visibility === "public") {
    where.push("r.is_public = TRUE");
  }

  if (visibility === "private") {
    where.push("r.is_public = FALSE");
  }

  const result = await pool.query(
    `${ROOM_SELECT}
     WHERE ${where.join(" AND ")}
     ORDER BY r.created_at DESC
     LIMIT 100`,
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
      (
        SELECT COUNT(*)::int
        FROM room_players rp
        JOIN rooms r2 ON r2.id = rp.room_id
        WHERE r2.status <> 'closed'
      ) AS players_online
    FROM rooms
  `);

  return result.rows[0];
}

export async function getPlayers(roomId) {
  const result = await pool.query(
    `SELECT
       u.id,
       u.full_name,
       CASE
         WHEN u.avatar_url LIKE 'preset:%' THEN u.avatar_url
         ELSE NULL
       END AS avatar,
       rp.joined_at
     FROM room_players rp
     JOIN users u ON u.id = rp.user_id
     WHERE rp.room_id = $1
     ORDER BY rp.joined_at`,
    [roomId],
  );

  return result.rows;
}

export async function isMember(roomId, userId) {
  const result = await pool.query(
    "SELECT 1 FROM room_players WHERE room_id = $1 AND user_id = $2",
    [roomId, userId],
  );

  return result.rowCount > 0;
}

export async function findActiveRoomForUser(userId) {
  const result = await pool.query(
    `SELECT r.code, r.name, r.status
     FROM room_players rp
     JOIN rooms r ON r.id = rp.room_id
     WHERE rp.user_id = $1
       AND r.status <> 'closed'
     LIMIT 1`,
    [userId],
  );

  return result.rows[0];
}

export async function addPlayer(roomId, userId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const found = await client.query(
      "SELECT max_players, status FROM rooms WHERE id = $1 FOR UPDATE",
      [roomId],
    );

    const room = found.rows[0];
    let outcome = "ok";

    if (!room || room.status === "closed") {
      outcome = "closed";
    } else if (room.status !== "waiting") {
      outcome = "started";
    } else {
      const count = await client.query(
        "SELECT COUNT(*)::int AS n FROM room_players WHERE room_id = $1",
        [roomId],
      );

      if (count.rows[0].n >= room.max_players) {
        outcome = "full";
      } else {
        await client.query(
          `INSERT INTO room_players (room_id, user_id)
           VALUES ($1, $2)
           ON CONFLICT DO NOTHING`,
          [roomId, userId],
        );
      }
    }

    await client.query("COMMIT");

    return outcome;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function removePlayer(roomId, userId) {
  await pool.query(
    "DELETE FROM room_players WHERE room_id = $1 AND user_id = $2",
    [roomId, userId],
  );
}

export async function updateRoom(id, d) {
  await pool.query(
    `UPDATE rooms
     SET name = $2,
         is_public = $3,
         total_rounds = $4,
         imposters = $5,
         max_players = $6,
         categories = $7,
         difficulty = $8
     WHERE id = $1`,
    [
      id,
      d.name,
      d.isPublic,
      d.totalRounds,
      d.imposters,
      d.maxPlayers,
      d.categories,
      d.difficulty,
    ],
  );
}

export async function setRoomStatus(id, status) {
  await pool.query(
    "UPDATE rooms SET status = $2 WHERE id = $1",
    [id, status],
  );
}

export async function addMessage(roomId, userId, body, preset = null) {
  const inserted = await pool.query(
    `INSERT INTO room_messages (room_id, user_id, body, preset)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [roomId, userId, body, preset],
  );

  const result = await pool.query(
    `SELECT
       m.id,
       m.body,
       m.preset,
       m.created_at,
       u.id AS user_id,
       u.full_name,
       u.role
     FROM room_messages m
     JOIN users u ON u.id = m.user_id
     WHERE m.id = $1`,
    [inserted.rows[0].id],
  );

  return result.rows[0];
}

export async function listMessages(roomId, afterId) {
  const result = await pool.query(
    `SELECT *
     FROM (
       SELECT
         m.id,
         m.body,
         m.preset,
         m.created_at,
         u.id AS user_id,
         u.full_name,
         u.role
       FROM room_messages m
       JOIN users u ON u.id = m.user_id
       WHERE m.room_id = $1
         AND m.id > $2
       ORDER BY m.id DESC
       LIMIT 100
     ) t
     ORDER BY t.id ASC`,
    [roomId, afterId],
  );

  return result.rows;
}

export async function getLatestSuspension(roomId) {
  const result = await pool.query(
    `SELECT id, created_at
     FROM room_messages
     WHERE room_id = $1
       AND preset = 'suspension'
     ORDER BY id DESC
     LIMIT 1`,
    [roomId],
  );

  return result.rows[0] ?? null;
}
