import { api } from "./client";

export function listPublicRooms(category) {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  return api(`/rooms${query}`);
}

export function getMyRoom() {
  return api("/rooms/mine");
}

export function createRoom(data) {
  return api("/rooms", { method: "POST", body: data });
}

export function joinRoom(code) {
  return api("/rooms/join", { method: "POST", body: { code } });
}

export function getRoom(code) {
  return api(`/rooms/${code}`);
}

export function updateRoom(code, data) {
  return api(`/rooms/${code}`, { method: "PATCH", body: data });
}

export function leaveRoom(code) {
  return api(`/rooms/${code}/leave`, { method: "POST" });
}

export function startRoom(code) {
  return api(`/rooms/${code}/start`, { method: "POST" });
}

export function closeRoom(code) {
  return api(`/rooms/${code}/close`, { method: "POST" });
}

export function getMessages(code, after = 0) {
  return api(`/rooms/${code}/messages?after=${after}`);
}

export function sendMessage(code, text, preset = null) {
  return api(`/rooms/${code}/messages`, {
    method: "POST",
    body: {
      body: text,
      preset,
    },
  });
}

export function getAdminOverview({ q, status, visibility }) {
  const params = new URLSearchParams();

  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (visibility) params.set("visibility", visibility);

  return api(`/rooms/admin/overview?${params.toString()}`);
}
