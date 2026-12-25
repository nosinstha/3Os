const grid = {
  backgroundImage: `
    linear-gradient(rgb(132 80 232 / 0.18) 1px, transparent 1px),
    linear-gradient(90deg, rgb(132 80 232 / 0.18) 1px, transparent 1px)
  `,
  backgroundSize: "32px 32px",
};

export default function HowItWorksCard({ number, title, text, demo }) {
  return (
    <>
      <div aria-live="polite" className="min-h-24 text-center lg:min-h-32 lg:self-end lg:text-left">
        <h3 className="font-hero text-lg font-extrabold sm:text-3xl">
          {number}. {title}
        </h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed sm:text-base text-slate-600 dark:text-slate-400 lg:mx-0">
          {text}
        </p>
      </div>

      <div
        style={grid}
        className="relative isolate mx-auto flex h-44 w-full max-w-md items-center justify-center overflow-hidden rounded-2xl border sm:rounded-3xl border-[#8450E8]/30 bg-white px-3 shadow-sm dark:border-[#9B78E8]/35 dark:bg-black sm:h-60 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
      >
        {demo}
      </div>
    </>
  );
}