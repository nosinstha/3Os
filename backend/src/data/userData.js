import "dotenv/config";

export const adminUser = {
  username: process.env.ADMIN_USERNAME || "admin",
  email: (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase(),
  password: process.env.ADMIN_PASSWORD || "Admin1234!",
  role: "admin",
};