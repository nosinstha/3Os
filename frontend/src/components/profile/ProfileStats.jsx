function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-xl sm:text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function ProfileStats({ played = 0, won = 0 }) {
  const winRate = played > 0 ? Math.round((won / played) * 100) : 0;

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      <StatCard label="Played" value={played} />
      <StatCard label="Win rate" value={`${winRate}%`} />
      <StatCard label="Won" value={won} />
    </div>
  );
}