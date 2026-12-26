import bcrypt from "bcryptjs";
import pool, { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable, findByEmail } from "../models/userModel.js";
import { createAuthTokensTable } from "../models/tokenModel.js";
import { createRoomTables } from "../models/roomModel.js";
import { adminUser } from "../data/userData.js";
import { createWordsTable } from "../models/wordModel.js";

async function ensureAdmin() {
  const hash = await bcrypt.hash(adminUser.password, 10);
  const existing = await findByEmail(adminUser.email);

  if (!existing) {
    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, email_verified)
       VALUES ($1, $2, $3, 'admin', TRUE)`,
      [adminUser.fullName, adminUser.email, hash],
    );
    console.log(`Admin created: ${adminUser.email}`);
  } else {
    await pool.query(
      `UPDATE users
       SET password_hash = $1, role = 'admin', email_verified = TRUE
       WHERE email = $2`,
      [hash, adminUser.email],
    );
  }
}

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createAuthTokensTable();
  await createRoomTables();
  await ensureAdmin();
  await createWordsTable();
}