import Link from "next/link";
import { RoomIcon } from "./RoomIcon";

export function Navbar() {
  return (
    <header className="nav-glass sticky top-0 z-50">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex max-w-6xl items-center gap-5 px-5 py-3 font-semibold sm:gap-8"
      >
        <Link
          href="/"
          className="mr-auto inline-flex min-h-11 items-center gap-2 font-display text-lg font-extrabold tracking-tight"
        >
          <RoomIcon name="back" /> Kamar Julia
        </Link>
        <Link
          href="/#karya"
          className="hidden min-h-11 items-center hover:text-purple-600 sm:inline-flex"
        >
          Karya
        </Link>
        <Link
          href="/#kontak"
          className="hidden min-h-11 items-center hover:text-purple-600 sm:inline-flex"
        >
          Kontak
        </Link>
      </nav>
    </header>
  );
}
