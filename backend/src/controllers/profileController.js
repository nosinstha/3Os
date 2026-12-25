import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";
import {
  findById,
  updateFullName,
  updateAvatar as saveAvatar,
} from "../models/userModel.js";

const PRESET_AVATARS = ["preset:fox", "preset:sleuth", "preset:panda"];

async function replaceAvatar(userId, value) {
  const current = await findById(userId);
  if (!current) throw new AppError("User not found", 404);
  const user = await saveAvatar(userId, value);
  await removeUpload(current.avatar_url);
  return user;
}

export async function updateProfile(req, res) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (name.length < 2 || name.length > 100) {
    throw new AppError("Full name must be 2-100 characters", 400);
  }
  const user = await updateFullName(req.userId, name);
  res.json({ message: "Profile updated", user });
}

export async function updateAvatar(req, res) {
  if (!req.file) throw new AppError("Choose an image to upload", 400);
  const newPath = `/uploads/avatars/${req.file.filename}`;
  try {
    const user = await replaceAvatar(req.userId, newPath);
    res.json({ message: "Photo updated", user });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

export async function setPresetAvatar(req, res) {
  const preset = req.body?.preset;
  if (!PRESET_AVATARS.includes(preset)) {
    throw new AppError("Invalid avatar", 400);
  }
  const user = await replaceAvatar(req.userId, preset);
  res.json({ message: "Photo updated", user });
}

export async function deleteAvatar(req, res) {
  const user = await replaceAvatar(req.userId, null);
  res.json({ message: "Photo removed", user });
}
