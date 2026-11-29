import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-screen flex-col justify-center px-6 py-16 sm:px-10">
      <div className="hero-in mx-auto w-full max-w-[1320px]">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
          Error / 404
        </p>
        <p className="mt-2 font-display text-[clamp(6rem,22vw,18rem)] font-extrabold leading-[0.75] tracking-[-0.06em] text-ink">
          404
        </p>
        <div className="stripe mt-4 h-2 w-full border-y border-ink" />
        <h1 className="mt-6 font-display text-3xl font-extrabold uppercase leading-[0.95] text-ink sm:text-4xl">
          Halaman ini belum digambar.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
          Sepertinya tautannya salah atau halamannya sudah dipindah. Balik ke beranda untuk lihat
          karya Julia.
        </p>
        <Link href="/" className="btn-brutal mt-8">
          Balik ke beranda <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </main>
  );
}
