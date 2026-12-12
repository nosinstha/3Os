import bcrypt from "bcryptjs";
import pool, { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable, findByEmail } from "../models/userModel.js";
import { adminUser } from "../data/userData.js";

async function ensureAdmin() {
  const hash = await bcrypt.hash(adminUser.password, 10);
  const existing = await findByEmail(adminUser.email);

  if (!existing) {
    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')`,
      [adminUser.fullName, adminUser.email, hash],
    );
    console.log(`Admin created: ${adminUser.email}`);
  } else {
    await pool.query(
      `UPDATE users SET password_hash = $1, role = 'admin' WHERE email = $2`,
      [hash, adminUser.email],
    );
  }
}

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await ensureAdmin();
}