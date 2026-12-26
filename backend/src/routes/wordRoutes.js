import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { attachUser, requireAdmin } from "../middleware/roleMiddleware.js";
import { list, create, update, remove } from "../controllers/wordController.js";

const router = Router();
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.use(protect, wrap(attachUser), requireAdmin);

router.get("/", wrap(list));
router.post("/", wrap(create));
router.patch("/:id", wrap(update));
router.delete("/:id", wrap(remove));

export default router;