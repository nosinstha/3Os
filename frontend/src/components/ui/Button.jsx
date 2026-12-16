const variants = {
  primary: "bg-brand-600 text-white hover:bg-brand-700",
  outline: "border border-brand-600 text-brand-700 hover:bg-brand-50",
  neutral: "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50",
  ghost: "text-slate-700 hover:bg-slate-100",
  light: "bg-white text-brand-700 hover:bg-brand-50",
  sky: "bg-sky-600 text-white hover:bg-sky-700",
  danger:
    "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400",
};

const sizes = {
  md: "min-h-11 px-5 text-base font-semibold",
  sm: "min-h-10 px-4 text-sm font-semibold",
  cta: "min-h-11 px-5 text-sm font-medium uppercase tracking-wide",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  pill = false,
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 transition-colors
disabled:cursor-not-allowed disabled:opacity-60 ${sizes[size]} ${
        pill ? "rounded-full" : "rounded-lg"
      } ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}