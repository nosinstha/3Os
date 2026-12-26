import { api } from "./client";

export const getWords = (filters) =>
  api(`/words?${new URLSearchParams(filters)}`);

export const saveWord = (id, data) =>
  api(id ? `/words/${id}` : "/words", { method: id ? "PATCH" : "POST", body: data });

export const deleteWord = (id) => api(`/words/${id}`, { method: "DELETE" });