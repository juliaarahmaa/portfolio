import Link from "next/link";

export const metadata = {
  title: "404 · Halaman tidak ditemukan",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main" className="container py-24">
      <h1>Halaman ini tidak tersedia.</h1>
      <Link prefetch={false} className="link" href="/">
        Buka portofolio Julia
      </Link>
    </main>
  );
}
