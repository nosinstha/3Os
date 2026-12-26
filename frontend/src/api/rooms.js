import { api } from "./client";

const room = (code) => `/rooms/${encodeURIComponent(code)}`;

export const listPublicRooms = (category) =>
  api(category ? `/rooms?category=${category}` : "/rooms");
export const getMyRoom = () => api("/rooms/mine");
export const getAdminOverview = (filters = {}) =>
  api(`/rooms/admin/overview?${new URLSearchParams(filters)}`);
export const createRoom = (body) => api("/rooms", { method: "POST", body });
export const joinRoom = (code) =>
  api("/rooms/join", { method: "POST", body: { code } });
export const getRoom = (code) => api(room(code));
export const updateRoom = (code, body) => api(room(code), { method: "PATCH", body });
export const leaveRoom = (code) => api(`${room(code)}/leave`, { method: "POST" });
export const startRoom = (code) => api(`${room(code)}/start`, { method: "POST" });
export const closeRoom = (code) => api(`${room(code)}/close`, { method: "POST" });
export const getMessages = (code, after = 0) =>
  api(`${room(code)}/messages?after=${after}`);
export const sendMessage = (code, body, preset) =>
  api(`${room(code)}/messages`, { method: "POST", body: { body, preset } });