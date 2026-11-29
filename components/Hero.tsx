import Image from "next/image";
import type { CSSProperties } from "react";
import { site } from "@/lib/site";
import { CvButton } from "./CvButton";

const typeLine = (delay: string, duration: string) =>
  ({
    "--type-delay": delay,
    "--type-duration": duration,
  }) as CSSProperties;

const stats = [
  { value: "±90", label: "konten Ramadan 1447 H" },
  { value: "+42%", label: "tayangan Reels & postingan" },
  { value: "5", label: "organisasi" },
];

const marqueeItems = [
  "Graphic Design",
  "Social Media Design",
  "Visual Communication",
  "Layout & Typography",
  "Copywriting",
  "Content Planning",
  "Canva",
  "Figma",
];

export function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="mx-auto w-full max-w-[1320px] px-6 pt-8 sm:px-10 sm:pt-10"
    >
      <div className="flex flex-col gap-2 border-b-2 border-ink pb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <span>Portofolio / 2026</span>
        <span>{site.location}</span>
        <span className="text-ink">Open to work</span>
      </div>

      <div className="grid gap-12 pt-10 md:grid-cols-12 md:gap-8 lg:pt-14">
        <div className="md:col-span-7">
          <p className="hero-in font-mono text-[10px] uppercase tracking-[0.18em] text-purple-600">
            Halo, aku
          </p>
          <h1
            id="hero-title"
            className="hero-in hero-delay-1 mt-5 font-display text-[clamp(2.5rem,7vw,6.5rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.04em] text-ink sm:mt-6"
          >
            <span
              className="type-line type-line-a"
              style={typeLine("450ms", "770ms")}
            >
              Julia Rahma
            </span>
            <br />
            <span
              className="type-line type-line-b bg-pink-200 px-2"
              style={typeLine("1320ms", "400ms")}
            >
              Utami
            </span>
            <span
              className="type-dot text-purple-600"
              style={{ "--type-dot-delay": "1800ms" } as CSSProperties}
            >
              .
            </span>
          </h1>
          <div className="hero-in hero-delay-2 stripe mt-7 h-2 w-44 border border-ink" />
          <p className="hero-in hero-delay-2 mt-7 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            {site.tagline} Desainer visual yang suka bikin ide jadi konten yang rapi dan
            menyenangkan dilihat.
          </p>
          <div className="hero-in hero-delay-3 mt-8 flex flex-wrap items-center gap-6">
            <a href="#karya" className="btn-brutal">
              Lihat karya <span aria-hidden="true">↘</span>
            </a>
            <CvButton variant="text" />
          </div>
        </div>

        <div className="relative md:col-span-4 md:col-start-9">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -right-4 h-full w-full border-2 border-ink bg-lavender-300"
            />
            <div className="plate-in relative border-2 border-ink bg-surface">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src="/assets/photo/julia-portrait.jpeg"
                  alt="Julia Rahma Utami memegang ijazah kelulusan"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-[center_50%]"
                />
              </div>
              <div className="flex items-center justify-between border-t-2 border-ink bg-paper px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft">
                <span>Julia Rahma Utami</span>
                <span>2026</span>
              </div>
            </div>
            <div className="absolute -left-3 top-6 -rotate-3 border-2 border-ink bg-pink-200 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink shadow-hard-sm">
              Cum laude / 3.84
            </div>
          </div>
        </div>
      </div>

      <dl className="mt-14 grid grid-cols-3 border-2 border-ink">
        {stats.map((item, index) => (
          <div
            key={item.label}
            className={`p-4 sm:p-5 ${
              index === 1
                ? "bg-lavender-300/50"
                : index === 2
                  ? "bg-pink-200/50"
                  : "bg-surface"
            } ${index !== 0 ? "border-l-2 border-ink" : ""}`}
          >
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft">
              {item.label}
            </dt>
            <dd className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 overflow-hidden border-y-2 border-ink bg-pink-200 py-2 motion-reduce:hidden">
        <div
          className="marquee flex w-max gap-8 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] text-ink"
          aria-hidden="true"
        >
          {[...marqueeItems, ...marqueeItems].map((item, index) => (
            <span key={`${item}-${index}`} className="flex items-center gap-8">
              <span>{item}</span>
              <span className="text-purple-600">+</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
