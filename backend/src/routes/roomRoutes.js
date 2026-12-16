import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  attachUser,
  requireAdmin,
  requirePlayer,
} from "../middleware/roleMiddleware.js";
import {
  adminOverview,
  close,
  create,
  getRoom,
  join,
  leave,
  listMsgs,
  listPublic,
  myRoom,
  sendMsg,
  start,
  update,
} from "../controllers/roomController.js";

const router = Router();

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.use(protect, wrap(attachUser));

router.get("/", requirePlayer, wrap(listPublic));
router.get("/mine", requirePlayer, wrap(myRoom));
router.get("/admin/overview", requireAdmin, wrap(adminOverview));
router.post("/", requirePlayer, wrap(create));
router.post("/join", requirePlayer, wrap(join));

router.get("/:code", wrap(getRoom));
router.patch("/:code", requirePlayer, wrap(update));
router.post("/:code/leave", requirePlayer, wrap(leave));
router.post("/:code/start", requirePlayer, wrap(start));
router.post("/:code/close", wrap(close));
router.get("/:code/messages", wrap(listMsgs));
router.post("/:code/messages", wrap(sendMsg));

export default router;