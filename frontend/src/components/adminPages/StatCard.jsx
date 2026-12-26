export default function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-500/40 bg-white p-3 shadow-sm sm:gap-3 sm:p-4">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-tight text-slate-900">{value}</p>
        <p className="text-xs font-medium text-slate-500">{label}</p>
      </div>
    </div>
  );
}