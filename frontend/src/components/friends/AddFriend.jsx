import { useState } from "react";
import { Search } from "lucide-react";

export default function AddFriend({ onAdd }) {
  const [name, setName] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (name.trim() && (await onAdd(name.trim()))) setName("");
  }

  return (
    <form onSubmit={handleSubmit} className="relative w-full sm:w-88">
      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label="Add friend by username"
        placeholder="Add friend by username..."
        className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 outline-none focus:border-brand-500"
      />
    </form>
  );
}