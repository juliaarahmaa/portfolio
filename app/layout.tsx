import { employer, position } from "@/content/room";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/site";
import "./globals.css";

const display = localFont({
  src: "./bricolage.woff2",
  weight: "200 800",
  variable: "--bricolage",
  display: "swap",
  preload: false,
});
const text = localFont({
  src: "./instrument.woff2",
  weight: "400 700",
  variable: "--instrument",
  display: "swap",
  preload: false,
});

const description =
  "Portofolio Julia Rahma Utami, graphic & social media designer asal Bogor. Lihat karya campaign sosial, edukasi, event, dan cetak, lalu hubungi Julia.";

const preview = "/portfolio-julia.png";
const previewAlt = "Meja kerja Julia Rahma Utami dengan portofolio di layar MacBook";

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: "Julia Rahma Utami — Graphic & Social Media Designer",
    template: "%s - Julia Rahma Utami",
  },
  description,
  applicationName: "Portofolio Julia Rahma Utami",
  authors: [{ name: site.name }],
  creator: site.name,
  keywords: [
    "Julia Rahma Utami",
    "graphic designer",
    "social media designer",
    "portofolio",
    "desain grafis",
    "Bogor",
  ],
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/clover-96.png", sizes: "96x96", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    images: [{ url: preview, width: 1200, height: 630, alt: previewAlt }],
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Portofolio Julia Rahma Utami",
    title: "Julia Rahma Utami — Graphic & Social Media Designer",
    description,
  },
  twitter: {
    card: "summary_large_image",
    images: [preview],
    title: "Julia Rahma Utami — Graphic & Social Media Designer",
    description,
  },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
};

export const viewport: Viewport = {
  themeColor: "#faf9f7",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  image: new URL("/julia.webp", site.siteUrl).href,
  jobTitle: [site.role, position],
  worksFor: { "@type": "Organization", name: employer },
  email: `mailto:${site.email}`,
  url: site.siteUrl,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bogor",
    addressCountry: "ID",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "UIN Syarif Hidayatullah Jakarta",
  },
  sameAs: [site.linkedin, site.github, site.portfolioUrl],
};

const pageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  url: site.siteUrl,
  name: "Portofolio Julia Rahma Utami",
  primaryImageOfPage: {
    "@type": "ImageObject",
    url: new URL(preview, site.siteUrl).href,
    width: 1200,
    height: 630,
    caption: previewAlt,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${display.variable} ${text.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Lewati ke konten
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([personJsonLd, pageJsonLd]) }}
        />
      </body>
    </html>
  );
}
