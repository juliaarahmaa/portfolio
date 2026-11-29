import Image from "next/image";
import { SectionHeading } from "./SectionHeading";

const facts = ["Agribisnis ke desain", "Canva-lover", "Terbuka untuk masukan"];

export function About() {
  return (
    <section
      id="tentang"
      aria-labelledby="tentang-title"
      data-reveal=""
      className="mx-auto w-full max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28"
    >
      <SectionHeading id="tentang-title" index="01" title="Tentang" />

      <div className="mt-10 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="font-display text-2xl font-extrabold uppercase leading-[1.02] tracking-[-0.02em] text-ink sm:text-3xl">
            <span className="text-highlight">
              Lulusan agribisnis yang jatuh cinta pada desain visual.
            </span>
          </p>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-soft">
            <p>
              Lulusan S1 Agribisnis UIN Syarif Hidayatullah Jakarta dengan IPK 3,84 dan predikat
              Cum Laude. Berpengalaman membuat desain komunikasi visual dan materi publikasi
              digital lewat organisasi mahasiswa dan program YBM BRILiaN.
            </p>
            <p>
              Terbiasa mengembangkan ide, mencari referensi, menyusun konsep visual, dan mengolah
              informasi menjadi konten grafis. Sedang terus belajar Figma dan Adobe Illustrator
              lewat pelatihan dan latihan mandiri.
            </p>
            <p>Terbuka pada masukan dan senang bekerja dalam tim.</p>
          </div>

          <dl className="mt-8 border-t-2 border-ink pt-5">
            <div>
              <dt className="meta-label">Fokus</dt>
              <dd className="mt-1 font-display text-lg font-extrabold uppercase leading-tight text-ink">
                Visual & Konten
              </dd>
              <dd className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                Desain grafis / sosial media / komunikasi visual
              </dd>
            </div>
          </dl>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
            {facts.map((fact) => (
              <li key={fact}>+ {fact}</li>
            ))}
          </ul>
        </div>

        <figure className="md:col-span-4 md:col-start-9">
          <div className="border-2 border-ink bg-surface shadow-hard">
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image
                src="/assets/photo/julia-graduation.jpeg"
                alt="Julia Rahma Utami di acara kelulusan"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-[center_58%]"
              />
            </div>
            <figcaption className="border-t-2 border-ink bg-paper px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft">
              Foto kelulusan / 2026
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}
