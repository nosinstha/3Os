import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { AppError } from "../utils/AppError.js";
import {
  validateRegister,
  validateLogin,
  validatePassword,
} from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { generateCode } from "../utils/authTokens.js";
import { sendVerificationEmail, sendResetEmail } from "../utils/mailer.js";
import { saveCode, checkCode } from "../models/tokenModel.js";
import {
  createUser,
  createGoogleUser,
  linkGoogle,
  findByEmail,
  findById,
  findByGoogleId,
  markEmailVerified,
  updatePassword,
  updateFullName,
  updateAvatar as saveAvatar,
} from "../models/userModel.js";

const PRESET_AVATARS = ["preset:fox", "preset:sleuth", "preset:panda"];
const MAX_AVATAR_LENGTH = 700000;
const VERIFY_TTL_MINUTES = 30;
const RESET_TTL_MINUTES = 15;
const CODE_REGEX = /^\d{6}$/;

let googleClient;

function getGoogleClient() {
  if (!googleClient) {
    googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }
  return googleClient;
}

function normalizeEmail(value) {
  return String(value ?? "").trim().toLowerCase();
}

function normalizeCode(value) {
  const code = String(value ?? "").trim();
  return CODE_REGEX.test(code) ? code : "";
}

function publicUser(user) {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
    games_played: user.games_played,
    games_won: user.games_won,
    avatar_url: user.avatar_url,
    email_verified: user.email_verified,
    created_at: user.created_at,
  };
}

async function issueVerification(user) {
  const code = generateCode();
  await saveCode(user.id, "verify", code, VERIFY_TTL_MINUTES);
  await sendVerificationEmail(user.email, user.full_name, code);
}

async function issueReset(user) {
  const code = generateCode();
  await saveCode(user.id, "reset", code, RESET_TTL_MINUTES);
  await sendResetEmail(user.email, user.full_name, code);
}

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) throw new AppError(error, 400);

  const fullName = req.body.name.trim();
  const email = normalizeEmail(req.body.email);

  if (await findByEmail(email)) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(fullName, email, passwordHash);

  try {
    await issueVerification(user);
  } catch (err) {
    console.error("Verification email failed:", err.message);
  }

  res.status(201).json({
    message: "Registered. Enter the code we emailed you to verify your account.",
    user,
  });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) throw new AppError(error, 400);

  const email = normalizeEmail(req.body.email);
  const user = await findByEmail(email);

  if (user && !user.password_hash) {
    throw new AppError(
      "This account uses Google sign-in. Continue with Google, or use Forgot password to set a password.",
      400,
    );
  }

  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.email_verified) {
    throw new AppError(
      "Please verify your email before logging in",
      403,
      "EMAIL_NOT_VERIFIED",
    );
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

export async function verifyEmail(req, res) {
  const email = normalizeEmail(req.body?.email);
  const code = normalizeCode(req.body?.code);
  const user = email ? await findByEmail(email) : null;

  if (!user || !code || !(await checkCode(user.id, "verify", code))) {
    throw new AppError("Invalid or expired code", 400);
  }

  await markEmailVerified(user.id);
  res.json({ message: "Email verified. You can log in now." });
}

export async function resendVerification(req, res) {
  const email = normalizeEmail(req.body?.email);
  const user = email ? await findByEmail(email) : null;

  if (user && !user.email_verified) {
    try {
      await issueVerification(user);
    } catch (err) {
      console.error("Resend failed:", err.message);
    }
  }

  res.json({
    message: "If that account needs verification, we've sent a new code.",
  });
}

export async function forgotPassword(req, res) {
  const email = normalizeEmail(req.body?.email);
  const user = email ? await findByEmail(email) : null;

  if (user) {
    try {
      await issueReset(user);
    } catch (err) {
      console.error("Reset email failed:", err.message);
    }
  }

  res.json({
    message: "If an account exists for that email, a code is on its way.",
  });
}

export async function resetPassword(req, res) {
  const email = normalizeEmail(req.body?.email);
  const code = normalizeCode(req.body?.code);
  const passwordError = validatePassword(req.body?.password);
  if (passwordError) throw new AppError(passwordError, 400);

  const user = email ? await findByEmail(email) : null;

  if (!user || !code || !(await checkCode(user.id, "reset", code))) {
    throw new AppError("Invalid or expired code", 400);
  }

  await updatePassword(user.id, await bcrypt.hash(req.body.password, 10));
  res.json({ message: "Password updated. You can log in now." });
}

export async function googleLogin(req, res) {
  const credential = req.body?.credential;
  if (typeof credential !== "string" || !credential) {
    throw new AppError("Missing Google credential", 400);
  }

  let payload;
  try {
    const ticket = await getGoogleClient().verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw new AppError("Google sign-in failed", 401);
  }

  if (!payload?.email || !payload.email_verified) {
    throw new AppError("Your Google email is not verified", 401);
  }

  const email = payload.email.toLowerCase();
  let user = await findByGoogleId(payload.sub);

  if (!user) {
    const existing = await findByEmail(email);
    if (existing) {
      user = await linkGoogle(existing.id, payload.sub);
    } else {
      const name = (payload.name || email.split("@")[0]).trim().slice(0, 100);
      user = await createGoogleUser(
        name.length >= 2 ? name : "Player",
        email,
        payload.sub,
      );
    }
  }

  res.cookie(COOKIE_NAME, signToken(user.id), cookieOptions);
  res.json({ message: "Logged in successfully", user: publicUser(user) });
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