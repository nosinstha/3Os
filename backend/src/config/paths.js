import path from "node:path";
import fs from "node:fs";

export const UPLOAD_ROOT = path.resolve("uploads");

fs.mkdirSync(UPLOAD_ROOT, { recursive: true });