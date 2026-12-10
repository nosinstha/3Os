import Card from "../ui/Card";

export default function StepCard({ icon: Icon, step, title, description }) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg
bg-brand-100 text-brand-600"
        >
          <Icon className="h-4 w-4" />
        </div>
        {step && (
          <span className="text-xs font-semibold text-brand-600">Step {step}</span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </Card>
  );
}