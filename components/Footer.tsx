import Link from "next/link";
import { site } from "@/lib/site";
import { PixelStage } from "./PixelStage";

export function Footer() {
  return (
    <footer
      data-reveal=""
      className="on-ink relative overflow-hidden border-t-2 border-paper/20 bg-ink text-paper"
    >
      <div className="mx-auto flex w-full max-w-[1320px] flex-col px-6 pt-10 sm:px-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-paper/20 pb-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-paper/70">
            Julia Rahma Utami © 2026
          </p>
          <ul className="flex flex-wrap gap-5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/70">
            <li>
              <Link
                href="/#karya"
                className="inline-flex min-h-11 items-center transition-colors hover:text-pink-200"
              >
                Karya
              </Link>
            </li>
            <li>
              <Link
                href="/#pengalaman"
                className="inline-flex min-h-11 items-center transition-colors hover:text-pink-200"
              >
                Pengalaman
              </Link>
            </li>
            <li>
              <Link
                href="/#pendidikan"
                className="inline-flex min-h-11 items-center transition-colors hover:text-pink-200"
              >
                Pendidikan
              </Link>
            </li>
            <li>
              <a
                href={site.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center transition-colors hover:text-pink-200"
              >
                Portofolio ↗
              </a>
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 py-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-paper/70">
            Graphic & Social Media Designer / Bogor
          </p>
          <a
            href="#main"
            className="inline-flex min-h-11 items-center font-mono text-[10px] uppercase tracking-[0.14em] text-paper/70 transition-colors hover:text-pink-200"
          >
            Kembali ke atas ↑
          </a>
        </div>
      </div>

      <PixelStage />
    </footer>
  );
}
