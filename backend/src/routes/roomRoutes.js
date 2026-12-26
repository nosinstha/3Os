import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { attachUser, requireAdmin, requirePlayer } from "../middleware/roleMiddleware.js";
import { getRoom, listMsgs, sendMsg } from "../controllers/sharedRoomController.js";
import { adminClose, adminOverview } from "../controllers/adminRoomController.js";
import {
  closeOwnRoom,
  create,
  join,
  leave,
  listPublic,
  myRoom,
  start,
  update,
} from "../controllers/playerRoomController.js";

const router = Router();

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.use(protect, wrap(attachUser));

// admin
router.get("/admin/overview", requireAdmin, wrap(adminOverview));

// player
router.get("/", requirePlayer, wrap(listPublic));
router.get("/mine", requirePlayer, wrap(myRoom));
router.post("/", requirePlayer, wrap(create));
router.post("/join", requirePlayer, wrap(join));
router.patch("/:code", requirePlayer, wrap(update));
router.post("/:code/leave", requirePlayer, wrap(leave));
router.post("/:code/start", requirePlayer, wrap(start));

// both
router.get("/:code", wrap(getRoom));
router.get("/:code/messages", wrap(listMsgs));
router.post("/:code/messages", wrap(sendMsg));
router.post("/:code/close", wrap((req, res) =>
  req.currentUser.role === "admin" ? adminClose(req, res) : closeOwnRoom(req, res),
));

export default router;