# AGENTS.md — Website Portofolio Julia Rahma Utami

Panduan untuk coding agent (Claude Code, Codex, Cursor, dll.) yang mengerjakan repo ini. Baca file ini dan `PRD-Portfolio-Julia-Rahma-Utami.md` sebelum mengubah apa pun. Jika keduanya bertentangan, **PRD adalah sumber kebenaran** untuk produk dan konten; file ini untuk cara kerja.

---

## 1. Ringkasan Proyek

Website portofolio personal untuk **Julia Rahma Utami** (desainer grafis & social media, lulusan S1 Agribisnis UIN Jakarta, Cum Laude). Tujuan: recruiter/klien yakin dalam < 60 detik, melihat karya per kategori, dan mudah menghubungi Julia.

- Bahasa konten: **Bahasa Indonesia** (EN masuk fase 2).
- Tipe situs: statis, single-page + halaman detail project (`/karya/[slug]`).
- Karakter visual: modern, lucu, simpel, personal. **Bukan** tampilan template AI generik.

## 2. Stack & Konvensi

| Aspek           | Pilihan                                                                           |
| --------------- | --------------------------------------------------------------------------------- |
| Framework       | Astro (static output)                                                             |
| Styling         | Tailwind CSS + CSS variables untuk token                                          |
| Bahasa          | TypeScript (strict)                                                               |
| Konten          | Content Collections Astro (JSON/MDX di `src/content`)                             |
| Interaksi       | Vanilla JS / Astro islands minimal; hindari framework UI berat kecuali dibutuhkan |
| Gambar          | `astro:assets` (WebP/AVIF, `srcset`)                                              |
| Hosting         | Vercel / Netlify / Cloudflare Pages                                               |
| Package manager | pnpm (gunakan yang sudah ada di lockfile; jangan campur)                          |

> Jika stack di repo berbeda dari tabel ini, ikuti yang sudah ada di repo dan beri tahu pemilik sebelum migrasi.

### Perintah umum

```bash
pnpm install        # pasang dependensi
pnpm dev            # dev server
pnpm build          # build produksi (harus lulus tanpa error/warning)
pnpm preview        # cek hasil build
pnpm lint           # ESLint
pnpm format         # Prettier
pnpm typecheck      # astro check / tsc --noEmit
```

Jalankan `pnpm lint && pnpm typecheck && pnpm build` sebelum menyatakan pekerjaan selesai.

## 3. Struktur Folder

```
/
├─ public/
│  ├─ cv-julia-rahma-utami.pdf
│  ├─ og-image.png
│  └─ favicon.svg
├─ src/
│  ├─ assets/          # gambar karya, doodle SVG
│  ├─ components/      # Navbar, Hero, ProjectCard, Timeline, Sticker, Footer, ...
│  ├─ content/
│  │  ├─ config.ts     # skema Content Collections (zod)
│  │  ├─ projects/     # satu file per project
│  │  ├─ experience.json
│  │  ├─ achievements.json
│  │  ├─ skills.json
│  │  └─ certifications.json
│  ├─ layouts/
│  ├─ pages/           # index.astro, karya/[slug].astro, 404.astro
│  └─ styles/          # tokens.css, global.css
├─ PRD-Portfolio-Julia-Rahma-Utami.md
├─ AGENTS.md
└─ package.json
```

Aturan: **konten terpisah dari tampilan.** Teks, daftar project, dan data CV hidup di `src/content`, bukan di-hardcode di komponen.

## 4. Aturan Konten (PENTING)

1. **Jangan mengarang data.** Semua fakta tentang Julia berasal dari CV/PRD. Dilarang menambah angka, klien, penghargaan, tools, atau tanggal yang tidak ada di sana.
2. Angka yang **boleh** dipakai: ±90 konten Ramadan 1447 H, +42% tayangan Reels & postingan vs bulan sebelumnya, IPK 3,84 (Cum Laude), 9 sitasi Google Scholar.
3. Level skill ditulis jujur: Canva (utama), Figma & Illustrator = **Dasar**. Jangan pakai progress bar persen palsu.
4. Data yang belum ada (foto, gambar karya, screenshot Insights, tautan sosial) ditandai `TODO: [ISI]` di konten dan dirender sebagai placeholder yang jelas, bukan stok foto atau gambar AI.
5. Nomor HP/email tampil sebagai **tombol** (`mailto:` dan `wa.me/628991099272`); jangan menampilkan teks lengkap berulang di banyak tempat.
6. Gunakan Bahasa Indonesia yang hangat, jelas, kalimat pendek. Hindari klise: "passionate", "dedicated", "crafting", "elevate", "seamless", "cutting-edge", "creative enthusiast".
7. Peran YBM BRILiaN (Tim Media dan Desain + Social Media & Content Coordinator) ditampilkan dalam **satu grup organisasi**, bukan dua entri yang tampak bertabrakan.

### Skema project (`src/content/config.ts`)

```ts
import { defineCollection, z } from "astro:content";

const projects = defineCollection({
  type: "data",
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      title: z.string(),
      organization: z.string(),
      role: z.string(),
      period: z.string(),
      category: z.array(
        z.enum([
          "Campaign Sosial",
          "Edukasi",
          "Event & Komunitas",
          "Merchandise & Cetak",
          "Dokumentasi",
        ]),
      ),
      tools: z.array(z.string()),
      cover: image(),
      summary: z.string(),
      responsibilities: z.array(z.string()),
      results: z.array(z.string()).default([]),
      gallery: z.array(z.object({ src: image(), alt: z.string() })).default([]),
      featured: z.boolean().default(false),
      order: z.number().default(99),
    }),
});

export const collections = { projects };
```

Menambah project baru = menambah satu file di `src/content/projects/` + gambar. Tidak boleh perlu mengubah komponen.

## 5. Aturan Desain

### 5.1 Token warna (wajib, jangan hardcode hex di komponen)

```css
:root {
  --purple-600: #645caa; /* primary */
  --purple-400: #a084ca; /* secondary / aksen */
  --lavender-300: #bface0; /* soft background, tag */
  --pink-200: #ebc7e8; /* aksen hangat */

  --bg: #fdfaff;
  --surface: #ffffff;
  --ink: #2b2542;
  --ink-soft: #5e5877;
  --line: #e6ddf2;

  --radius-sm: 12px;
  --radius-md: 20px;
  --radius-lg: 28px;
  --shadow-pop: 4px 4px 0 var(--purple-400);
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
}
```

Daftarkan token ke Tailwind (`theme.extend.colors`) agar dipakai lewat class (`bg-purple-600`, `text-ink`, dst.).

### 5.2 Aturan kontras

- Teks body: `--ink` di atas `--bg`/`--surface`.
- Teks putih di atas `--purple-600` aman.
- `--purple-400`, `--lavender-300`, `--pink-200` **hanya** untuk dekorasi, background, border, elemen besar. **Jangan** untuk teks kecil di atas putih.
- Rasio pakai: ±60% netral terang, ±20% lavender/pink, ±15% primary, ±5% secondary.

### 5.3 Gaya

**Lakukan:**

- Banyak ruang kosong, grid konsisten, sudut membulat besar, border halus 1.5px, shadow offset solid (`--shadow-pop`).
- Sentuhan lucu yang spesifik: stiker/doodle SVG buatan tangan, label miring seperti sticky note, badge "Cum Laude" bentuk stiker, rotasi kecil (-6° s/d 6°).
- Mikro-interaksi ringan 150–300ms (kartu naik saat hover, tombol "menekan" saat diklik).
- Font: heading **Bricolage Grotesque** atau **Fraunces**, body **DM Sans** atau **Plus Jakarta Sans**, aksen sesekali **Caveat**. Maksimum 2 keluarga font utama; self-host dengan `font-display: swap`.

**Dilarang (ciri "AI slop"):**

- Gradien neon / blob glow di mana-mana, glassmorphism berlebihan, gradien ungu-biru generik.
- Hero klise "Hi, I'm … passionate about …".
- Emoji sebagai pengganti ikon/desain; deretan 3 kartu identik dengan ikon generik.
- Stok foto atau ilustrasi 3D acak yang tidak terkait Julia.
- Animasi scroll berat atau parallax yang mengganggu performa.
- Lebih dari 1–2 stiker dekoratif per section.

### 5.4 Komponen (spesifikasi ringkas)

| Komponen        | Catatan                                                                                                              |
| --------------- | -------------------------------------------------------------------------------------------------------------------- |
| Navbar          | Sticky, pill dengan blur ringan, anchor link + highlight section aktif, tombol "Hubungi"; di mobile jadi menu tombol |
| Tombol primer   | Fill `--purple-600`, teks putih, radius penuh, `--shadow-pop`                                                        |
| Tombol sekunder | Outline `--purple-600`, hover fill `--pink-200`                                                                      |
| Tag/chip        | Background `--lavender-300` ±40%, radius penuh                                                                       |
| ProjectCard     | Thumbnail 4:5 atau 1:1, judul, kategori, organisasi/tahun; hover naik + shadow                                       |
| Sticker         | SVG ringan, `aria-hidden="true"`, `pointer-events: none`                                                             |
| Timeline        | Garis vertikal tipis, titik warna palet, kartu bisa di-expand                                                        |
| Footer          | Background `--purple-600`, teks putih                                                                                |

## 6. Section yang Harus Ada (urutan di `index`)

1. `#hero` — nama, peran, subjudul, CTA [Lihat Karya] [Unduh CV], 3 angka sorotan, stiker "Cum Laude 3,84".
2. `#tentang` — teks singkat + foto + "fakta cepat" bergaya stiker + pendidikan.
3. `#karya` — **section utama**: filter chip kategori, grid masonry ringan, link ke `https://s.id/PortfolioJulia`.
4. `#pengalaman` — timeline terbaru → terlama, bisa di-expand, ada link "Lihat karya terkait" yang memfilter `#karya`.
5. `#pencapaian` — Awardee Kontribusi Teraktif (Des 2024), publikasi Jurnal Agribisnis Terpadu (9 sitasi), Cum Laude.
6. `#skill` — software, hard skills, soft skills, bahasa.
7. `#sertifikasi` — 3 sertifikat (MySkill ×2, LSP UIN Jakarta).
8. `#kontak` — headline ramah, tombol Email, WhatsApp, Unduh CV, link portofolio.

Halaman lain: `/karya/[slug]` (detail project dengan galeri, peran, proses, hasil, rekomendasi project lain) dan `/404` kustom yang lucu.

## 7. Aksesibilitas (WCAG 2.2 AA) — tidak bisa ditawar

- Kontras teks ≥ 4,5:1; fokus ring terlihat (outline `--purple-600` 3px + offset).
- Navigasi keyboard penuh (filter, lightbox, menu mobile, timeline expand).
- Semantic HTML: satu `<h1>`, urutan heading benar, `<nav>`, `<main>`, `<section aria-labelledby>`.
- Setiap gambar karya punya `alt` deskriptif; dekorasi `alt=""` / `aria-hidden`.
- Hormati `prefers-reduced-motion` (matikan animasi non-esensial).
- Target sentuh ≥ 44×44px.
- Lightbox: trap fokus, tutup dengan ESC, kembalikan fokus ke pemicu.
- Filter kategori harus bisa dipakai tanpa mouse dan mengumumkan hasil (`aria-live="polite"`).

## 8. Performa & SEO

- Target Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95, Best Practices ≥ 95; LCP < 2,5 detik di 4G.
- Gambar WebP/AVIF, `loading="lazy"` kecuali elemen hero; dimensi eksplisit untuk mencegah layout shift; placeholder warna `--pink-200`.
- JS awal < 150KB gzip. Jangan menambah dependensi tanpa alasan jelas.
- `<title>`: "Julia Rahma Utami — Graphic & Social Media Designer".
- Meta description ±155 karakter, Open Graph (1200×630), Twitter card, JSON-LD `Person`, `sitemap.xml`, `robots.txt`, favicon monogram "J".
- URL project: `/karya/konten-ramadan-1447h` (slug kebab-case, Indonesia).

## 9. Cara Kerja Agent

### Alur

1. Baca PRD bagian terkait dan file yang akan diubah.
2. Untuk tugas > 3 langkah, tulis rencana singkat dulu (daftar file yang akan disentuh).
3. Kerjakan dalam perubahan kecil dan terfokus; satu tujuan per commit.
4. Jalankan `lint`, `typecheck`, `build`. Perbaiki sampai bersih.
5. Cek visual di 360px, 768px, 1024px, 1440px dan navigasi keyboard.
6. Laporkan: apa yang diubah, apa yang belum, dan item `[ISI]` yang butuh input Julia.

### Boleh tanpa bertanya

- Membuat/mengubah komponen, gaya, halaman, skema konten, dan data placeholder yang jelas bertanda.
- Menambah test/skrip yang sudah sejalan dengan stack.
- Memperbaiki bug, aksesibilitas, dan performa.

### Tanya dulu sebelum

- Mengganti framework, menambah dependensi besar, atau mengubah struktur folder.
- Mengubah palet, font utama, atau tagline/teks "Tentang" yang sudah disetujui.
- Mengubah/menambah data faktual tentang Julia.
- Menambah layanan pihak ketiga (analytics, form, tracking), mengubah domain/deploy.
- Menghapus file konten atau aset milik Julia.

### Jangan pernah

- Mengarang prestasi, angka, testimoni, atau nama klien.
- Memakai gambar/ilustrasi dari sumber tak berlisensi atau stok yang tidak relevan.
- Meng-commit secret, token, atau file `.env`.
- Menggunakan konten karya organisasi (YBM BRILiaN, GDGoC, dll.) tanpa penanda bahwa izin penggunaan perlu dikonfirmasi Julia.
- Menonaktifkan aturan lint/aksesibilitas hanya agar build lulus.
- Menambah tracker/cookie berat; analytics hanya yang ringan dan privacy-friendly (Plausible / Umami / Cloudflare Web Analytics) dan hanya setelah disetujui.

## 10. Gaya Kode

- TypeScript strict; hindari `any`. Props komponen diberi tipe eksplisit.
- Komponen kecil dan bernama jelas (PascalCase), satu tanggung jawab. Logika filter/lightbox dipisah dari markup.
- Gunakan class Tailwind dengan token; CSS kustom hanya bila Tailwind tidak cukup, ditaruh di `src/styles`.
- Tidak ada angka ajaib untuk warna/spacing/radius; pakai token.
- Komentar hanya untuk "kenapa", bukan "apa". Nama variabel/fungsi dalam bahasa Inggris, **teks yang tampil ke pengguna** dalam Bahasa Indonesia.
- Commit message: Conventional Commits (`feat:`, `fix:`, `style:`, `content:`, `docs:`, `chore:`), contoh `content: tambah project konten ramadan 1447h`.
- Branch: `feat/<nama>`, `fix/<nama>`, `content/<nama>`.

## 11. Definition of Done (per tugas)

- [ ] Sesuai PRD dan aturan konten (tidak ada data karangan).
- [ ] Hanya memakai token warna/radius/shadow dari bagian 5.
- [ ] Responsif di 360 / 768 / 1024 / 1440px tanpa scroll horizontal.
- [ ] Navigasi keyboard dan fokus terlihat berfungsi; `prefers-reduced-motion` dihormati.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm build` lulus tanpa error/warning baru.
- [ ] Gambar punya `alt`, ukuran, dan lazy-load yang benar.
- [ ] Tidak ada elemen yang terkesan generik/"AI slop" (lihat 5.3).
- [ ] Item yang butuh input Julia dicatat di laporan akhir.

## 12. Daftar Input yang Masih Dibutuhkan dari Julia

Agent tidak boleh mengisi ini sendiri; tandai sebagai `TODO: [ISI]`:

- Foto profil Julia
- Tagline final dan teks "Tentang" final
- CV PDF terbaru (`public/cv-julia-rahma-utami.pdf`)
- Cover + galeri tiap project (target 12–14 project)
- Screenshot Instagram Insights sebagai bukti +42%
- Mockup mousepad / ID card / lanyard / yearbook (jika ada)
- Konfirmasi izin penggunaan karya dari organisasi
- Tautan LinkedIn / Instagram / Behance (jika ada)
- Pilihan domain dan target posisi utama (menentukan peran di hero)

## 13. Referensi

- Produk, konten, dan kriteria penerimaan: `PRD-Portfolio-Julia-Rahma-Utami.md`
- Portofolio saat ini: https://s.id/PortfolioJulia
- Kontak (untuk tombol saja): Juliaarhm888@gmail.com · wa.me/628991099272
