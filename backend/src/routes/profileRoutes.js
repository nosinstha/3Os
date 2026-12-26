import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { attachUser, requirePlayer } from "../middleware/roleMiddleware.js";
import { uploadAvatar } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import {
  updateProfile,
  updateAvatar,
  setPresetAvatar,
  deleteAvatar,
} from "../controllers/profileController.js";

const router = Router();

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.use(protect, wrap(attachUser), requirePlayer);

router.patch("/", wrap(updateProfile));
router.put("/avatar", uploadAvatar, wrap(checkFileSignature), wrap(updateAvatar));
router.patch("/avatar/preset", wrap(setPresetAvatar));
router.delete("/avatar", wrap(deleteAvatar));

export default router;