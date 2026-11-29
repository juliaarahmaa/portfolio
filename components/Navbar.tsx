"use client";

import { useEffect, useState } from "react";

const links = [
  { href: "#tentang", label: "Tentang" },
  { href: "#karya", label: "Karya" },
  { href: "#pengalaman", label: "Pengalaman" },
  { href: "#pendidikan", label: "Pendidikan" },
  { href: "#skill", label: "Skill" },
];

const sectionIds = ["tentang", "karya", "pengalaman", "pendidikan", "skill", "kontak"];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    let frame = 0;

    const update = () => {
      const probe = window.innerHeight * 0.35;
      let current = "";

      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= probe) {
          current = `#${id}`;
        }
      }

      setActive(current);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="nav-glass hero-in sticky top-0 z-50">
      <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between px-6 sm:px-10">
        <a
          href="#hero"
          className="font-display text-sm font-extrabold uppercase tracking-[-0.02em] text-ink"
        >
          Julia Rahma Utami<span className="text-purple-600">.</span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden md:block">
          <ul className="flex items-center gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setActive(link.href)}
                  aria-current={active === link.href ? "true" : undefined}
                  className={`inline-flex min-h-11 items-center px-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] transition-colors duration-[120ms] ${
                    active === link.href
                      ? "bg-ink text-paper"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#kontak"
            onClick={() => setActive("#kontak")}
            aria-current={active === "#kontak" ? "true" : undefined}
            className={`hidden min-h-11 items-center border-2 border-ink px-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-paper shadow-hard-sm transition duration-[120ms] ease-snap hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-purple-600 hover:shadow-none sm:inline-flex ${
              active === "#kontak" ? "bg-purple-600" : "bg-ink"
            }`}
          >
            Kontak ↗
          </a>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border-2 border-ink text-ink transition-colors duration-150 hover:bg-ink hover:text-paper md:hidden"
          >
            {open ? (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="square"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="square"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="menu-panel absolute inset-x-0 top-full border-t-2 border-ink bg-surface md:hidden">
          <ul className="mx-auto max-w-[1320px] px-6 py-2">
            {[...links, { href: "#kontak", label: "Kontak" }].map((link) => (
              <li key={link.href} className="border-b border-rule last:border-0">
                <a
                  href={link.href}
                  onClick={() => {
                    setActive(link.href);
                    setOpen(false);
                  }}
                  className="flex min-h-11 w-full cursor-pointer items-center border-l-2 border-transparent px-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors duration-150 hover:border-purple-600 hover:bg-lavender-300/40 hover:text-purple-600"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
