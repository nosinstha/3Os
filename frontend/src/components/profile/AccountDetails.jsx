import CopyField from "./CopyField";

export default function AccountDetails({ email, id, onError }) {
  const playerId = `PLY-3OS-${String(id).padStart(4, "0")}`;

  return (
    <section className="order-2 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm lg:order-1">
      <h2 className="text-base sm:text-xl font-bold text-slate-900">Account Details</h2>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <CopyField
          label="Email"
          value={email}
          copyLabel="Copy email"
          valueClassName="break-all"
          onError={onError}
        />
        <CopyField
          label="Player ID"
          value={playerId}
          copyLabel="Copy Player ID"
          valueClassName="font-mono"
          onError={onError}
        />
      </div>
    </section>
  );
}