const ORDER = { online: 0, in_match: 0, offline: 1 };

export const sortFriends = (list) =>
  [...list].sort((a, b) => ORDER[a.status] - ORDER[b.status]);

export const countOnline = (list) =>
  list.filter((f) => f.status !== "offline").length;

export const friendTag = (id) => `#ODD-${String(id).padStart(4, "0")}`;

function timeAgo(date) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(date)) / 60000));
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}

export function statusText({ status, lastSeen }) {
  if (status === "online") return "Online";
  if (status === "in_match") return "In Match";
  return lastSeen ? `Offline (${timeAgo(lastSeen)})` : "Offline";
}

export const demoData = {
  friends: [
    { id: 1, fullName: "Alex", status: "online" },
    { id: 2, fullName: "Maya", status: "in_match" },
    { id: 3, fullName: "Leo", status: "online" },
    { id: 4, fullName: "Sam", status: "in_match" },
    { id: 5, fullName: "Chloe", status: "offline", lastSeen: new Date(Date.now() - 7200000) },
  ],
  invites: [
    { id: 1, fromName: "Raven", roomName: "Midnight Detectives" },
    { id: 2, fromName: "ChefDan", roomName: "The Secret Kitchen" },
  ],
};