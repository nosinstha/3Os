import { Brain, Database, Smile, Zap } from "lucide-react";
import StatCard from "./StatCard";

const ITEMS = [
  { key: "total", label: "Active Bank", icon: Database, tone: "bg-brand-50 text-brand-700" },
  { key: "beginner", label: "Easy Pool", icon: Smile, tone: "bg-emerald-50 text-emerald-700" },
  { key: "balanced", label: "Medium Pool", icon: Zap, tone: "bg-amber-50 text-amber-700" },
  { key: "hardcore", label: "Hard Pool", icon: Brain, tone: "bg-red-50 text-red-700" },
];

export default function WordStats({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {ITEMS.map(({ key, ...item }) => (
        <StatCard key={key} {...item} value={stats?.[key] ?? "-"} />
      ))}
    </div>
  );
}