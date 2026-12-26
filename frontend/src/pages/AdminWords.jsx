import { useCallback, useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import WordStats from "../components/adminPages/WordStats";
import WordHeader, { WordActions } from "../components/adminPages/WordHeader";
import WordFilters from "../components/adminPages/WordFilters";
import WordCard from "../components/adminPages/WordCard";
import WordFormModal from "../components/adminPages/WordFormModal";
import { getWords, deleteWord } from "../api/adminWordsApi";

const EMPTY_FILTERS = { q: "", category: "", difficulty: "" };

export default function AdminWords() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [duplicates, setDuplicates] = useState(false);
  const [words, setWords] = useState([]);
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await getWords({ ...filters, duplicates });
      setWords(data.words);
      setStats(data.stats);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, duplicates]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  async function handleDelete(word) {
    if (!window.confirm(`Delete "${word.word}"?`)) return;
    try {
      await deleteWord(word.id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleReset() {
    setFilters(EMPTY_FILTERS);
    setDuplicates(false);
  }

  return (
    <Container className="py-8 sm:py-10 max-sm:px-8! sm:px-10! lg:px-16!">
      <div className="mx-auto flex max-w-5xl flex-col gap-7 sm:gap-8 lg:gap-10">
        <WordHeader />
        <WordStats stats={stats} />
        <WordFilters filters={filters} onChange={setFilters} onReset={handleReset} />
        <div className="flex flex-col gap-4">
          <Alert>{error}</Alert>
          <WordActions
            duplicates={duplicates}
            onAudit={() => setDuplicates(!duplicates)}
            onAdd={() => setEditing({})}
          />
          {loading && <p className="text-slate-600">Loading words...</p>}
          {!loading && words.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-500/40 bg-white p-6 text-center text-slate-600">
              {duplicates ? "No duplicates found." : "No words found."}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {words.map((word) => (
              <WordCard key={word.id} word={word} onEdit={setEditing} onDelete={handleDelete} />
            ))}
          </div>
        </div>
      </div>
      {editing && (
        <WordFormModal
          word={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </Container>
  );
}