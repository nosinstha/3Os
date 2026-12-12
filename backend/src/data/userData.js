import "dotenv/config";

export const adminUser = {
  fullName: process.env.ADMIN_FULL_NAME || "Admin",
  email: (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase(),
  password: process.env.ADMIN_PASSWORD || "Admin1234!",
  role: "admin",
};