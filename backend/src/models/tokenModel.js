import pool from "../config/db.js";
import { hashCode, hashesMatch } from "../utils/authTokens.js";

const MAX_ATTEMPTS = 5;

export async function createAuthTokensTable() {
  await pool.query("DROP TABLE IF EXISTS auth_tokens");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS auth_codes (
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type VARCHAR(10) NOT NULL CHECK (type IN ('verify', 'reset')),
      code_hash TEXT NOT NULL,
      attempts INT NOT NULL DEFAULT 0,
      expires_at TIMESTAMP NOT NULL,
      PRIMARY KEY (user_id, type)
    )
  `);
}

export async function saveCode(userId, type, code, ttlMinutes) {
  await pool.query(
    `INSERT INTO auth_codes (user_id, type, code_hash, attempts, expires_at)
     VALUES ($1, $2, $3, 0, NOW() + make_interval(mins => $4))
     ON CONFLICT (user_id, type)
     DO UPDATE SET code_hash = EXCLUDED.code_hash,
                   attempts = 0,
                   expires_at = EXCLUDED.expires_at`,
    [userId, type, hashCode(userId, code), ttlMinutes],
  );
}

export async function checkCode(userId, type, code) {
  const result = await pool.query(
    `SELECT code_hash, attempts FROM auth_codes
     WHERE user_id = $1 AND type = $2 AND expires_at > NOW()`,
    [userId, type],
  );
  const row = result.rows[0];
  if (!row || row.attempts >= MAX_ATTEMPTS) return false;

  if (!hashesMatch(row.code_hash, hashCode(userId, code))) {
    await pool.query(
      "UPDATE auth_codes SET attempts = attempts + 1 WHERE user_id = $1 AND type = $2",
      [userId, type],
    );
    return false;
  }

  await pool.query("DELETE FROM auth_codes WHERE user_id = $1 AND type = $2", [
    userId,
    type,
  ]);
  return true;
}