import pool from "../config/db.js";
try {
  const result = await pool.query(
    "SELECT id, full_name, email, role, games_played, games_won, created_at FROM users ORDER BY id",
  );
  console.table(result.rows);
} finally {
  await pool.end();
}