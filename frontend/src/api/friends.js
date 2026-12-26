import { api } from "./client";
import { demoData } from "../utils/friends";

const DEMO = true;

let invites = demoData.invites;
const dropInvite = (id) => {
  invites = invites.filter((i) => i.id !== id);
  return Promise.resolve({});
};

export const getFriends = () =>
  DEMO ? Promise.resolve({ friends: demoData.friends, invites }) : api("/friends");

export const addFriend = (username) =>
  DEMO ? Promise.resolve({}) : api("/friends", { method: "POST", body: { username } });

export const inviteFriend = (id) =>
  DEMO ? Promise.resolve({}) : api(`/friends/${id}/invite`, { method: "POST" });

export const acceptInvite = (id) =>
  DEMO ? dropInvite(id) : api(`/friends/invites/${id}/accept`, { method: "POST" });

export const declineInvite = (id) =>
  DEMO ? dropInvite(id) : api(`/friends/invites/${id}`, { method: "DELETE" });