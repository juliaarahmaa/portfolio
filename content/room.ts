// TODO: [ISI] Konfirmasi izin publikasi tiap karya organisasi dan bukti Instagram Insights.
// TODO: [ISI] Sampul serta galeri untuk template live report dan perlengkapan acara GDGoC.
export const destinations = {
  karya: ["Karya", "Monitor"],
  tentang: ["Tentang Julia", "Buku catatan"],
  pengalaman: ["Pengalaman", "Papan foto"],
  pendidikan: ["Pendidikan", "Toga"],
  pencapaian: ["Pencapaian", "Piala"],
  skill: ["Keahlian", "Pensil"],
  sertifikasi: ["Sertifikasi", "Rak buku"],
  cv: ["CV Julia", "Map"],
  kontak: ["Kontak", "Telepon"],
} as const;

export type Destination = keyof typeof destinations;
export const sections = Object.keys(destinations) as Destination[];
export const certificates: Record<string, string> = {
  "canva-design": "/assets/sertifikat/CANVA FOR DESIGN.pdf",
  "graphic-design-fundamental": "/assets/sertifikat/GRAPHIC DESIGN FUNDAMENTAL.pdf",
  "pemasaran-digital": "/assets/sertifikat/Sertifikat Marketing Julia Rahma Utami.pdf",
};

export const journal = {
  title: "Tentang Julia",
  paragraphs: [
    "Saya Julia, desainer grafis asal Bogor. Saya lulus cum laude dari S1 Agribisnis UIN Syarif Hidayatullah Jakarta dengan IPK 3,84.",
    "Untuk organisasi kampus dan YBM BRILiaN, saya membuat konten edukasi pertanian hingga kampanye Ramadan. Saya mencari referensi, menulis naskah, lalu menyusun visualnya di Canva.",
    "Saya senang bertukar ide dengan tim. Saat ini saya juga belajar Figma dan Adobe Illustrator lewat pelatihan dan latihan mandiri.",
  ],
};
