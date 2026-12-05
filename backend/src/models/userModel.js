import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(20) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(10) NOT NULL DEFAULT 'player'
        CHECK (role IN ('admin', 'player')),
      games_played INT NOT NULL DEFAULT 0,
      games_won INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const PUBLIC_COLUMNS =
  "id, username, email, role, games_played, games_won, created_at";

export async function findByUsername(username) {
  const result = await pool.query(
    "SELECT * FROM users WHERE username = $1",
    [username],
  );
  return result.rows[0];
}

export async function findByEmail(email) {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email],
  );
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function createUser(username, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING ${PUBLIC_COLUMNS}`,
    [username, email, passwordHash],
  );
  return result.rows[0];
}

export async function recordGameResult(id, won) {
  const result = await pool.query(
    `UPDATE users
     SET games_played = games_played + 1,
         games_won = games_won + $2
     WHERE id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id, won ? 1 : 0],
  );
  return result.rows[0];
}