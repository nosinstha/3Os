const variants = {
  primary: "bg-brand-600 text-white hover:bg-brand-700",
  outline: "border border-brand-600 text-brand-700 hover:bg-brand-50",
 
  neutral: "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50",
  ghost: "text-slate-700 hover:bg-slate-100",
  light: "bg-white text-brand-700 hover:bg-brand-50",
};
export default function Button({
  as: Component = "button",
  variant = "primary",
  pill = false, 
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-11 items-center justify-center gap-2 px-5
text-base font-semibold transition-colors disabled:cursor-not-allowed
disabled:opacity-60 ${pill ? "rounded-full" : "rounded-lg"} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}