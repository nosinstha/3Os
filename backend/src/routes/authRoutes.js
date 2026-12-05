import { Router } from "express";
import {
  register,
  login,
  logout,
  me,
  requireAuth,
} from "../controllers/authController.js";

const router = Router();

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.post("/register", wrap(register));
router.post("/login", wrap(login));
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;