import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(10) NOT NULL DEFAULT 'player'
        CHECK (role IN ('admin', 'player')),
      games_played INT NOT NULL DEFAULT 0,
      games_won INT NOT NULL DEFAULT 0,
      avatar_url TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT",
  );
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT TRUE",
  );
  await pool.query(
    "ALTER TABLE users ALTER COLUMN email_verified SET DEFAULT FALSE",
  );
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT UNIQUE",
  );
  await pool.query(
    "ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL",
  );
}

const PUBLIC_COLUMNS =
  "id, full_name, email, role, games_played, games_won, avatar_url, email_verified, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function findByGoogleId(googleId) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE google_id = $1`,
    [googleId],
  );
  return result.rows[0];
}

export async function createUser(fullName, email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (full_name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, email, passwordHash],
  );
  return result.rows[0];
}

export async function createGoogleUser(fullName, email, googleId) {
  const result = await pool.query(
    `INSERT INTO users (full_name, email, google_id, email_verified)
     VALUES ($1, $2, $3, TRUE)
     RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, email, googleId],
  );
  return result.rows[0];
}

export async function linkGoogle(id, googleId) {
  const result = await pool.query(
    `UPDATE users
     SET google_id = $2,
         password_hash = CASE WHEN email_verified THEN password_hash ELSE NULL END,
         email_verified = TRUE
     WHERE id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id, googleId],
  );
  return result.rows[0];
}

export async function markEmailVerified(id) {
  await pool.query("UPDATE users SET email_verified = TRUE WHERE id = $1", [
    id,
  ]);
}

export async function updatePassword(id, passwordHash) {
  await pool.query(
    "UPDATE users SET password_hash = $2, email_verified = TRUE WHERE id = $1",
    [id, passwordHash],
  );
}

export async function updateFullName(id, fullName) {
  const result = await pool.query(
    `UPDATE users SET full_name = $2 WHERE id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id, fullName],
  );
  return result.rows[0];
}

export async function updateAvatar(id, avatarUrl) {
  const result = await pool.query(
    `UPDATE users SET avatar_url = $2 WHERE id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id, avatarUrl],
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