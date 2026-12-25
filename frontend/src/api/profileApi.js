import { api } from "./client";

export const updateName = (name) =>
  api("/profile", { method: "PATCH", body: { name } });

export function uploadAvatar(blob) {
  const form = new FormData();
  form.append("avatar", blob, "avatar.jpg");
  return api("/profile/avatar", { method: "PUT", body: form });
}

export const setPresetAvatar = (preset) =>
  api("/profile/avatar/preset", { method: "PATCH", body: { preset } });

export const removeAvatar = () =>
  api("/profile/avatar", { method: "DELETE" });
