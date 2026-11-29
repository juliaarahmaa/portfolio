type SectionHeadingProps = {
  id: string;
  index: string;
  title: string;
  description?: string;
};

export function SectionHeading({ id, index, title, description }: SectionHeadingProps) {
  return (
    <header className="border-t-2 border-ink pt-4">
      <div className="grid gap-4 md:grid-cols-12 md:gap-6">
        <p className="md:col-span-2">
          <span className="inline-block border border-ink bg-ink px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-paper">
            {index}
          </span>
        </p>
        <h2
          id={id}
          className={`font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-ink md:text-4xl lg:text-5xl ${
            description ? "md:col-span-5" : "md:col-span-10"
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p className="max-w-prose text-sm leading-relaxed text-ink-soft md:col-span-4 md:col-start-9">
            {description}
          </p>
        ) : null}
      </div>
    </header>
  );
}
