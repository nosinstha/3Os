import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  register,
  login,
  logout,
  me,
  updateProfile,
  updateAvatar,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  googleLogin,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function limiter(limit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, try again later" },
  });
}

const emailLimiter = limiter(10);
const codeLimiter = limiter(30);

router.post("/register", wrap(register));
router.post("/login", wrap(login));
router.post("/logout", logout);
router.post("/google", wrap(googleLogin));
router.post("/verify-email", codeLimiter, wrap(verifyEmail));
router.post("/resend-verification", emailLimiter, wrap(resendVerification));
router.post("/forgot-password", emailLimiter, wrap(forgotPassword));
router.post("/reset-password", codeLimiter, wrap(resetPassword));
router.get("/me", protect, wrap(me));
router.patch("/profile", protect, wrap(updateProfile));
router.patch("/avatar", protect, wrap(updateAvatar));

export default router;