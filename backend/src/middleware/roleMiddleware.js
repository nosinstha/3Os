import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";

export async function attachUser(req, res, next) {
  const user = await findById(req.userId);
  if (!user) throw new AppError("User not found", 401);
  req.currentUser = user;
  next();
}

export function requirePlayer(req, res, next) {
  if (req.currentUser.role !== "player") {
    throw new AppError("Admins cannot create or join rooms", 403);
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (req.currentUser.role !== "admin") {
    throw new AppError("Admin access only", 403);
  }
  next();
}