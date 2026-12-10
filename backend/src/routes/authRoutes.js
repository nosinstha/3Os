import { Router } from "express";
import {
  register,
  login,
  logout,
  me,
} from "../controllers/authController.js";
import {protect} from "../middleware/authMiddleware.js"

const router = Router();

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.post("/register", wrap(register));
router.post("/login", wrap(login));
router.post("/logout", logout);
router.get("/me", protect , me);

export default router;