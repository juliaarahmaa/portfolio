import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import { InteractiveBackground } from "@/components/InteractiveBackground";
import { site } from "@/lib/site";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const bodyFont = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const description =
  "Portofolio Julia Rahma Utami, graphic & social media designer asal Bogor. Lihat karya campaign sosial, edukasi, event, dan cetak, lalu hubungi Julia.";

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: "Julia Rahma Utami - Graphic & Social Media Designer",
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
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Portofolio Julia Rahma Utami",
    title: "Julia Rahma Utami - Graphic & Social Media Designer",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Julia Rahma Utami - Graphic & Social Media Designer",
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fdfaff",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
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
  sameAs: [site.portfolioUrl],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${bodyFont.variable} ${mono.variable}`}
    >
      <body>
        <a href="#main" className="skip-link">
          Lewati ke konten
        </a>
        <InteractiveBackground />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
