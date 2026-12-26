import { AppError } from "../utils/AppError.js";
import {
  listWords,
  getWordStats,
  insertWord,
  updateWordById,
  deleteWordById,
} from "../models/wordModel.js";

const CATEGORIES = ["food", "movies", "animals", "scifi", "travel", "history"];
const DIFFICULTIES = ["beginner", "balanced", "hardcore"];

function parseWord(body) {
  const word = String(body?.word ?? "").trim();
  const hint = String(body?.hint ?? "").trim();
  const { category, difficulty } = body ?? {};

  if (word.length < 2 || word.length > 60) throw new AppError("Word must be 2-60 characters", 400);
  if (hint.length < 2 || hint.length > 120) throw new AppError("Hint must be 2-120 characters", 400);
  if (!CATEGORIES.includes(category)) throw new AppError("Invalid category", 400);
  if (!DIFFICULTIES.includes(difficulty)) throw new AppError("Invalid difficulty", 400);

  return { word, hint, category, difficulty };
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError("Invalid word id", 400);
  return id;
}

export async function list(req, res) {
  const [words, stats] = await Promise.all([
    listWords({
      q: String(req.query.q ?? "").trim().slice(0, 60),
      category: String(req.query.category ?? ""),
      difficulty: String(req.query.difficulty ?? ""),
      duplicates: req.query.duplicates === "true",
    }),
    getWordStats(),
  ]);
  res.json({ words, stats });
}

export async function create(req, res) {
  res.status(201).json({ word: await insertWord(parseWord(req.body)) });
}

export async function update(req, res) {
  const word = await updateWordById(parseId(req.params.id), parseWord(req.body));
  if (!word) throw new AppError("Word not found", 404);
  res.json({ word });
}

export async function remove(req, res) {
  if (!(await deleteWordById(parseId(req.params.id)))) {
    throw new AppError("Word not found", 404);
  }
  res.json({ message: "Word deleted" });
}