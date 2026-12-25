import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyField({ label, value, copyLabel, valueClassName, onError }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onError("Could not copy. Copy it manually instead.");
    }
  }

  return (
    <div className="rounded-xl bg-brand-50 p-4">
      <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className={`min-w-0 font-semibold text-slate-900 ${valueClassName}`}>{value}</p>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copyLabel}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-brand-700 hover:bg-brand-100"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}