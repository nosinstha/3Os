import { Clock } from "lucide-react";

export default function CooldownBar({ remainingSec, progress }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold text-amber-700">
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          Suspension cooldown
        </span>
        <span>{remainingSec}s remaining</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-amber-100">
        <div className="h-full rounded-full bg-amber-500 transition-[width] duration-200" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}