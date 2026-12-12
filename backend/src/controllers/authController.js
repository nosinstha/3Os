import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  findById,
  updateFullName,
  updateAvatar as saveAvatar,
} from "../models/userModel.js";

const PRESET_AVATARS = ["preset:fox", "preset:sleuth", "preset:panda"];
const MAX_AVATAR_LENGTH = 700000;

function publicUser(user) {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
    games_played: user.games_played,
    games_won: user.games_won,
    avatar_url: user.avatar_url,
    created_at: user.created_at,
  };
}

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) throw new AppError(error, 400);

  const fullName = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();

  if (await findByEmail(email)) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(fullName, email, passwordHash);
  res.status(201).json({ message: "Registered successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) throw new AppError(error, 400);

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  res.cookie(COOKIE_NAME, signToken(user.id), cookieOptions);
  res.json({ message: "Logged in successfully", user: publicUser(user) });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out" });
}

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) throw new AppError("User not found", 404);
  res.json({ user });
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
  const avatar = req.body?.avatar;

  if (avatar !== null) {
    const isPreset = PRESET_AVATARS.includes(avatar);
    const isImage =
      typeof avatar === "string" &&
      /^data:image\/(jpeg|png);base64,/.test(avatar) &&
      avatar.length <= MAX_AVATAR_LENGTH;
    if (!isPreset && !isImage) {
      throw new AppError("Invalid photo", 400);
    }
  }

  const user = await saveAvatar(req.userId, avatar);
  res.json({ message: "Photo updated", user });
}