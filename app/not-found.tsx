import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="container py-24">
      <p>404</p>
      <h1>Halaman ini belum digambar.</h1>
      <Link prefetch={false} className="link" href="/#karya">
        Kembali ke karya Julia
      </Link>
    </main>
  );
}
