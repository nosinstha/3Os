import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  verifyToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  findByUsername,
  findById,
} from "../models/userModel.js";

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) throw new AppError(error, 400);

  const username = req.body.username.trim();
  const email = req.body.email.trim().toLowerCase();

  if (await findByEmail(email)) throw new AppError("Email already registered", 409);
  if (await findByUsername(username)) throw new AppError("Username already taken", 409);

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(username, email, passwordHash);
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
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out" });
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) throw new AppError("Not authenticated", 401);

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new AppError("Invalid or expired token", 401);
    }

    const user = await findById(payload.id);
    if (!user) throw new AppError("User no longer exists", 401);

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function me(req, res) {
  res.json({ user: req.user });
}