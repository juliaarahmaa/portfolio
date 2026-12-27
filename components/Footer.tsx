import Link from "next/link";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="on-ink bg-purple-600 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-5 py-6">
        <span className="mr-auto font-display text-xl font-bold">{site.name}</span>
        <Link className="inline-flex min-h-11 items-center underline" href="/#kontak">
          Hubungi Julia
        </Link>
        <a
          className="inline-flex min-h-11 items-center underline"
          href={site.cvPath}
          download="CV-Julia-Rahma-Utami.pdf"
        >
          Unduh CV
        </a>
      </div>
    </footer>
  );
}
