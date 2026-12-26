import pool from "../config/db.js";

const COLUMNS = "id, word, hint, category, difficulty";
const NORMALIZED = "regexp_replace(LOWER(word), '[[:space:][:punct:]]', '', 'g')";

export async function createWordsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS words (
      id SERIAL PRIMARY KEY,
      word VARCHAR(60) NOT NULL,
      hint VARCHAR(120) NOT NULL,
      category VARCHAR(20) NOT NULL,
      difficulty VARCHAR(10) NOT NULL
        CHECK (difficulty IN ('beginner', 'balanced', 'hardcore')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query("CREATE UNIQUE INDEX IF NOT EXISTS words_word_unique ON words (LOWER(word))");
}

export async function listWords({ q, category, difficulty, duplicates }) {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM words
     WHERE ($1::text = '' OR word ILIKE '%' || $1 || '%' OR hint ILIKE '%' || $1 || '%')
       AND ($2::text = '' OR category = $2)
       AND ($3::text = '' OR difficulty = $3)
       AND (NOT $4::boolean OR ${NORMALIZED} IN (
         SELECT ${NORMALIZED} FROM words GROUP BY 1 HAVING COUNT(*) > 1
       ))
     ORDER BY id DESC`,
    [q, category, difficulty, duplicates],
  );
  return result.rows;
}

export async function getWordStats() {
  const result = await pool.query(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE difficulty = 'beginner')::int AS beginner,
      COUNT(*) FILTER (WHERE difficulty = 'balanced')::int AS balanced,
      COUNT(*) FILTER (WHERE difficulty = 'hardcore')::int AS hardcore
    FROM words
  `);
  return result.rows[0];
}

export async function insertWord(d) {
  const result = await pool.query(
    `INSERT INTO words (word, hint, category, difficulty)
     VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
    [d.word, d.hint, d.category, d.difficulty],
  );
  return result.rows[0];
}

export async function updateWordById(id, d) {
  const result = await pool.query(
    `UPDATE words SET word = $2, hint = $3, category = $4, difficulty = $5
     WHERE id = $1 RETURNING ${COLUMNS}`,
    [id, d.word, d.hint, d.category, d.difficulty],
  );
  return result.rows[0];
}

export async function deleteWordById(id) {
  const result = await pool.query("DELETE FROM words WHERE id = $1", [id]);
  return result.rowCount > 0;
}