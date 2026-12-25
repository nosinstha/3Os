export default function LogoMark({ className = "" }) {
  return (
    <span className={`logo-mark mx-auto flex w-fit items-center font-display font-bold leading-none ${className}`}>
      {[..."3Os"].map((letter, i) => (
        <span key={i} className="letter inline-block">{letter}</span>
      ))}
      <span className="orb ml-[0.15em] inline-block size-[0.4em] rounded-full border-[0.08em] border-brand-600 border-r-amber-400" />
      <span className="slash ml-[0.25em] inline-block h-[0.7em] w-[0.035em] rotate-45 bg-current" />
    </span>
  );
}