// TODO: [ISI] Konfirmasi izin publikasi tiap karya organisasi dan bukti Instagram Insights.
// TODO: [ISI] Sampul serta galeri untuk template live report dan perlengkapan acara GDGoC.
export const destinations = {
  karya: "Karya",
  tentang: "Tentang Julia",
  pengalaman: "Pengalaman",
  pendidikan: "Pendidikan",
  pencapaian: "Pencapaian",
  skill: "Keahlian",
  sertifikasi: "Sertifikasi",
  cv: "CV Julia",
  kontak: "Kontak",
} as const;

export type Destination = keyof typeof destinations;
export const sections = Object.keys(destinations) as Destination[];
export const certificates: Record<string, string> = {
  "canva-design": "/assets/sertifikat/CANVA FOR DESIGN.pdf",
  "graphic-design-fundamental": "/assets/sertifikat/GRAPHIC DESIGN FUNDAMENTAL.pdf",
  "pemasaran-digital": "/assets/sertifikat/Sertifikat Marketing Julia Rahma Utami.pdf",
};

export const exploreHint = "Click my laptop or scroll to explore ->";

export const employer = "Kika Al Safar Tour & Travel";

export const position = "Admin";

export const graduationSession = {
  caption: "Photoshoot wisuda",
  prints: [
    { src: "/wisuda.webp", width: 666, alt: "Julia mengenakan toga saat pemotretan wisuda" },
    { src: "/julia.webp", width: 563, alt: "Julia memegang ijazah saat pemotretan wisuda" },
  ],
} as const;

export const journal = {
  title: "Tentang Julia",
  paragraphs: [
    `Saya Julia, desainer grafis asal Bogor. Saat ini saya bekerja sebagai ${position} di ${employer}.`,
    "Saya membuat konten edukasi pertanian untuk organisasi kampus dan materi kampanye Ramadan untuk YBM BRILiaN. Saya menulis naskah dan menyusun visualnya di Canva.",
    "Saya lulus cum laude dari S1 Agribisnis UIN Syarif Hidayatullah Jakarta dengan IPK 3,84.",
  ],
};
