import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_ROOT } from "../config/paths.js";

export async function removeUpload(value) {
  if (!value?.startsWith("/uploads/avatars/")) return;
  const file = path.join(UPLOAD_ROOT, "avatars", path.basename(value));
  await fs.rm(file, { force: true }).catch((err) => console.error(err.message));
}
