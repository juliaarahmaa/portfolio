import { site } from "@/lib/site";
import { CvButton } from "./CvButton";

const whatsappLink = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.whatsappMessage)}`;

export function Contact() {
  return (
    <section
      id="kontak"
      aria-labelledby="kontak-title"
      data-reveal=""
      className="on-ink bg-ink text-paper"
    >
      <div aria-hidden="true" className="stripe h-2 w-full" />
      <div className="mx-auto w-full max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/70">
          08 / Kontak
        </p>
        <h2
          id="kontak-title"
          className="mt-4 font-display text-[clamp(3rem,8vw,7rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.04em] text-paper"
        >
          Ada proyek?
          <br />
          <span className="text-pink-200">Kabari Julia.</span>
        </h2>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-paper/70">
          Untuk kolaborasi desain, konten sosial media, atau sekadar ngobrol soal visual.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a href={`mailto:${site.email}`} className="btn-brutal-light">
            Email <span aria-hidden="true">↗</span>
          </a>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 border-2 border-paper px-4 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-paper transition duration-[120ms] ease-snap hover:bg-paper hover:text-ink"
          >
            WhatsApp <span aria-hidden="true">↗</span>
          </a>
          <CvButton variant="inverseText" />
          <a
            href={site.portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-paper underline decoration-paper/40 decoration-1 underline-offset-4 transition-colors hover:text-pink-200"
          >
            Portofolio lengkap ↗
          </a>
        </div>

        <div className="mt-12 flex flex-wrap justify-between gap-4 border-t-2 border-paper/20 pt-5 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/70">
          <span>{site.location}</span>
          <span>Graphic & Social Media Designer</span>
          <span>Open to work / 2026</span>
        </div>
      </div>
    </section>
  );
}
