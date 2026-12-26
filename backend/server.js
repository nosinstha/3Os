import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";
import { UPLOAD_ROOT } from "./src/config/paths.js";
import authRoutes from "./src/routes/authRoutes.js";
import roomRoutes from "./src/routes/roomRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import wordRoutes from "./src/routes/wordRoutes.js";

const app = express();
const PORT = 5000;
const app_origin = "http://localhost:5173";

app.use(cors({ origin: app_origin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(logger);
app.use("/uploads", express.static(UPLOAD_ROOT));

app.get("/", (req, res) => {
  res.send("backend says hello");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/words", wordRoutes);

app.get("/api/about", (req, res) => {
  res.json({
    project: "class",
    version: "v1.1.0",
  });
});

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server", error.message);
  }
}
start();