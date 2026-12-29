# PRD — Website Portofolio Julia Rahma Utami

|                   |                                                  |
| ----------------- | ------------------------------------------------ |
| **Versi**         | 1.0                                              |
| **Tanggal**       | 29 November 2026                                 |
| **Pemilik**       | Julia Rahma Utami                                |
| **Status**        | Draft untuk dikerjakan                           |
| **Bahasa konten** | Bahasa Indonesia (opsional: toggle EN di fase 2) |

---

## 1. Ringkasan

Website portofolio personal untuk **Julia Rahma Utami**, lulusan S1 Agribisnis UIN Syarif Hidayatullah Jakarta (IPK 3,84, Cum Laude) yang berkarier di bidang **desain grafis, desain media sosial, dan komunikasi visual**. Website ini menjadi "rumah" utama portofolio: menampilkan karya, pengalaman, pencapaian, dan memudahkan recruiter atau klien menghubungi Julia.

Saat ini portofolio hanya berupa tautan (`s.id/PortfolioJulia`). Website ini menggantikannya dengan pengalaman yang lebih rapi, personal, dan mudah dibagikan di CV, LinkedIn, dan bio Instagram.

## 2. Latar Belakang & Masalah

- Portofolio saat ini belum punya identitas visual sendiri; recruiter harus membuka banyak tautan untuk menilai kemampuan.
- Karya Julia tersebar di banyak organisasi (YBM BRILiaN, HMJ Agribisnis, Bright Scholarship, GDGoC), sehingga sulit dilihat sebagai satu kesatuan.
- Desainer pemula/junior perlu membedakan diri: website yang rapi dan berkarakter adalah bukti kemampuan layout, tipografi, dan visual hierarchy secara langsung.

## 3. Tujuan

### 3.1 Tujuan Utama

1. Membuat recruiter / hiring manager yakin dalam **< 60 detik** bahwa Julia layak dipanggil interview untuk posisi Graphic Designer / Social Media Designer / Content Creator.
2. Menampilkan karya terbaik secara visual dan terorganisir per kategori.
3. Memberi jalur kontak yang jelas (email, LinkedIn/Instagram jika ada).

### 3.2 Tujuan Sekunder

- Website itu sendiri menjadi _showcase_ kemampuan desain Julia (bukan template generik).
- Bisa diunduh CV (PDF) langsung dari website.
- Mudah diperbarui Julia sendiri tanpa coding berat (konten terpisah dari tampilan).

### 3.3 Metrik Keberhasilan

| Metrik                             | Target                           |
| ---------------------------------- | -------------------------------- |
| Lighthouse Performance (mobile)    | ≥ 90                             |
| Lighthouse Accessibility           | ≥ 95                             |
| Waktu muat (LCP)                   | < 2,5 detik di 4G                |
| Klik tombol kontak / unduh CV      | Dipantau via analytics ringan    |
| Karya yang ditampilkan saat launch | ≥ 12 project, minimal 4 kategori |
| Responsif                          | Sempurna di 360px – 1440px+      |

## 4. Target Pengguna

| Persona                                    | Kebutuhan                                    | Perilaku                                |
| ------------------------------------------ | -------------------------------------------- | --------------------------------------- |
| **Recruiter / HRD**                        | Cepat melihat skill, pengalaman, dan karya   | Scan cepat, sering dari HP, 1–2 menit   |
| **Hiring Manager (tim kreatif/marketing)** | Menilai kualitas visual, konsistensi, proses | Teliti ke detail project                |
| **Calon klien / organisasi**               | Melihat gaya desain, cara menghubungi        | Cari contoh yang mirip kebutuhan mereka |
| **Sesama mahasiswa / komunitas**           | Referensi dan networking                     | Biasanya dari Instagram/LinkedIn        |

## 5. Positioning & Personality

**Tagline kandidat** (pilih satu):

- "Mengubah informasi jadi visual yang enak dilihat dan mudah dipahami."
- "Desainer visual yang suka bikin ide jadi konten."
- "Bikin pesan jadi gampang dipahami, dan menyenangkan dilihat."

**Karakter brand:** ramah, rapi, ceria, tapi tetap profesional. Cocok dengan latar karya Julia: edukasi, campaign sosial, dan komunitas teknologi.

**Nada tulisan:** hangat, jelas, apa adanya, kalimat pendek, tanpa jargon berlebihan. Hindari klise seperti "passionate", "dedicated", "creative enthusiast".

## 6. Ruang Lingkup

### 6.1 In Scope (MVP)

- Single-page website dengan navigasi section + halaman detail per project.
- Hero, About, Karya/Project (galeri + filter), Pengalaman, Pencapaian, Skill & Tools, Sertifikasi, Kontak.
- Unduh CV.
- Responsif penuh, dark/light **tidak wajib** (fokus light).
- SEO dasar & Open Graph preview.

### 6.2 Out of Scope (MVP)

- Blog/CMS kompleks, login, e-commerce.
- Sistem komentar.
- Multi-bahasa (masuk fase 2).

### 6.3 Fase 2 (Opsional)

- Toggle ID/EN.
- Halaman studi kasus mendalam (proses: brief → riset → konsep → hasil).
- Dark mode dengan palet turunan.
- Mini-blog/catatan desain.

## 7. Sitemap & Struktur Halaman

```
/                       → Home (single-page, anchor sections)
 ├─ #hero
 ├─ #tentang
 ├─ #karya              → grid project + filter kategori
 ├─ #pengalaman
 ├─ #pencapaian
 ├─ #skill
 ├─ #sertifikasi
 └─ #kontak
/karya/[slug]           → halaman detail project
/cv                     → tautan unduh PDF (atau file statis /cv-julia-rahma-utami.pdf)
/404                    → halaman 404 yang lucu
```

## 8. Desain Visual

### 8.1 Palet Warna (wajib)

| Token            | Hex       | Peran                                                  |
| ---------------- | --------- | ------------------------------------------------------ |
| `--purple-600`   | `#645CAA` | **Primary**: tombol utama, link, heading penting, ikon |
| `--purple-400`   | `#A084CA` | **Secondary**: hover, aksen, border aktif, ilustrasi   |
| `--lavender-300` | `#BFACE0` | **Soft**: background kartu, tag, divider tebal         |
| `--pink-200`     | `#EBC7E8` | **Accent hangat**: highlight, stiker, blob dekoratif   |

**Warna pendukung netral (turunan, supaya terbaca & tidak flat):**

| Token        | Hex       | Peran                                          |
| ------------ | --------- | ---------------------------------------------- |
| `--bg`       | `#FDFAFF` | Background utama (putih keunguan sangat tipis) |
| `--surface`  | `#FFFFFF` | Kartu                                          |
| `--ink`      | `#2B2542` | Teks utama (ungu gelap, bukan hitam murni)     |
| `--ink-soft` | `#5E5877` | Teks sekunder                                  |
| `--line`     | `#E6DDF2` | Garis/border halus                             |

**Aturan penggunaan & aksesibilitas:**

- Teks body selalu `--ink` di atas `--bg`/`--surface` (kontras tinggi).
- `#645CAA` aman untuk teks/tombol di atas putih (kontras ±5,5:1). Teks putih di atas `#645CAA` juga aman.
- `#A084CA`, `#BFACE0`, `#EBC7E8` **hanya untuk dekorasi, background, dan elemen besar**. Jangan dipakai sebagai warna teks kecil di atas putih (kontras kurang).
- Rasio pemakaian: ±60% netral terang, ±20% lavender/pink (background section), ±15% primary, ±5% secondary sebagai aksen.
- Hindari gradien ungu-ke-biru generik ala template AI. Kalau pakai gradien, hanya antar-warna palet dan sangat halus.

### 8.2 Tipografi

| Peran                   | Rekomendasi                                      | Alasan                                           |
| ----------------------- | ------------------------------------------------ | ------------------------------------------------ |
| Heading                 | **Bricolage Grotesque** atau **Fraunces** (soft) | Berkarakter, hangat, tidak seperti font default  |
| Body                    | **DM Sans** atau **Plus Jakarta Sans**           | Terbaca baik, ramah, mendukung konteks Indonesia |
| Aksen kecil (label/tag) | **Caveat** / **Gaegu** (hanya sesekali)          | Sentuhan "coretan tangan" lucu                   |

Skala: base 16–18px, heading hero `clamp(2.5rem, 6vw, 5rem)`, line-height body 1.6.

### 8.3 Gaya Visual: "Modern, Lucu, Simple, Bukan AI Slop"

**Yang dilakukan:**

- Layout bersih dengan banyak ruang kosong dan grid yang konsisten.
- **Sentuhan lucu yang spesifik**: stiker/doodle tangan (bintang, kilau, hati, kursor, pensil), label miring seperti sticky note, badge "lulusan cum laude" bentuk stiker, cursor kustom kecil.
- Kartu dengan sudut membulat besar (16–24px), border halus 1.5px `--line`, dan _offset shadow_ solid ungu (neo-soft, bukan blur abu-abu).
- Ilustrasi/doodle **digambar sendiri oleh Julia** (di Illustrator/Figma/Canva) atau SVG sederhana buatan manual, supaya terasa personal.
- Mikro-interaksi ringan: kartu naik sedikit saat hover, stiker sedikit berputar, tombol "menekan" saat diklik.
- Foto/karya ditampilkan apa adanya dengan mockup sederhana (frame HP, kartu), bukan efek berlebihan.

**Yang dihindari (ciri "AI slop"):**

- Hero generik "Hi, I'm … Creative Designer passionate about …".
- Gradien neon/blob glow di mana-mana, glassmorphism berlebihan.
- Emoji sebagai ikon pengganti desain, deretan kartu 3 kolom identik dengan ikon generik.
- Kata klise ("crafting", "elevate", "seamless", "cutting-edge").
- Stok foto/ilustrasi 3D acak yang tidak terkait Julia.
- Animasi scroll berat yang membuat halaman lambat.

### 8.4 Komponen UI Kunci

| Komponen                | Spesifikasi                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------- |
| **Navbar**              | Sticky, pill transparan-blur ringan, link anchor, tombol "Hubungi"                     |
| **Tombol primer**       | Fill `#645CAA`, teks putih, radius penuh, shadow solid offset `#A084CA`                |
| **Tombol sekunder**     | Outline `#645CAA`, hover fill `#EBC7E8`                                                |
| **Tag/chip**            | Background `#BFACE0` 40%, teks `--ink`, radius penuh                                   |
| **Kartu project**       | Thumbnail 4:5 atau 1:1, judul, kategori, tahun/organisasi, hover: naik + shadow offset |
| **Stiker dekoratif**    | SVG ringan, posisi absolut, rotasi kecil (-6° s/d 6°), `aria-hidden`                   |
| **Timeline pengalaman** | Garis vertikal tipis + titik bulat warna palet                                         |
| **Footer**              | Warna `#645CAA`, teks putih, tautan kontak + "dibuat sendiri oleh Julia"               |

### 8.5 Spacing, Radius, Motion

- Spacing skala 4/8px, section padding vertikal 72–120px (desktop), 48–72px (mobile).
- Radius: 12 / 20 / 28px.
- Durasi animasi 150–300ms, easing `cubic-bezier(.2,.8,.2,1)`. Hormati `prefers-reduced-motion`.

## 9. Konten & Data per Section

> Seluruh data di bawah diambil dari CV Julia. **Jangan menambahkan angka/klaim di luar data ini.** Placeholder `[ISI]` harus diisi Julia sebelum launch.

### 9.1 Hero

- **Nama:** Julia Rahma Utami
- **Peran:** Graphic Designer · Social Media Designer · Content Creator (sesuaikan dengan target lamaran)
- **Subjudul (contoh):** "Lulusan Agribisnis yang jatuh cinta pada desain. Mengubah informasi jadi visual yang jelas dan enak dilihat."
- **Lokasi:** Bogor, Indonesia
- **CTA:** [Lihat Karya] [Unduh CV]
- **Elemen lucu:** stiker "Cum Laude 3,84", doodle pensil/kursor, label "open to work" berbentuk sticky note
- **Highlight angka (dari CV):** ±90 konten Ramadan 1447 H · +42% performa Reels & postingan · 5 organisasi

### 9.2 Tentang Saya

Teks (diadaptasi dari profil CV, bisa dipersingkat):

> Lulusan S1 Agribisnis UIN Syarif Hidayatullah Jakarta dengan IPK 3,84 dan predikat Cum Laude. Berpengalaman membuat desain komunikasi visual dan materi publikasi digital lewat organisasi mahasiswa dan program YBM BRILiaN. Terbiasa mengembangkan ide, mencari referensi, menyusun konsep visual, dan mengolah informasi menjadi konten grafis. Sedang terus belajar Figma dan Adobe Illustrator lewat pelatihan dan latihan mandiri. Terbuka pada masukan dan senang bekerja dalam tim.

Tambahan di section:

- Foto Julia (portrait natural, background polos/lavender) `[ISI]`
- 3 "fakta cepat" gaya stiker: _Agribisnis → Desain_, _Canva-lover_, _Terbuka untuk masukan_
- Pendidikan: S1 Agribisnis, UIN Syarif Hidayatullah Jakarta, Sep 2022 – Agu 2026, IPK 3,84, Cum Laude

### 9.3 Karya / Project (Section Utama)

#### Struktur section

- Judul: "Karya" + subjudul singkat.
- **Filter chip kategori:** Semua · Campaign Sosial · Edukasi · Event & Komunitas · Merchandise & Cetak · Dokumentasi
- **Grid responsif:** 1 kolom (mobile), 2 kolom (tablet), 3 kolom (desktop). Susunan _masonry_ ringan agar variasi rasio (feed, story, flyer) tetap enak dilihat.
- Klik kartu → **halaman/modal detail**.
- Tombol "Lihat portofolio lengkap" mengarah ke `https://s.id/PortfolioJulia`.

#### Template halaman detail project

| Elemen                  | Isi                                                               |
| ----------------------- | ----------------------------------------------------------------- |
| Judul & tahun           | contoh: "Konten Ramadan 1447 H"                                   |
| Organisasi / peran      | contoh: YBM BRILiaN RO Banten, Social Media & Content Coordinator |
| Kategori & tools        | chip (Canva, Google Sheets, dll.)                                 |
| Ringkasan (2–3 kalimat) | Konteks + tujuan                                                  |
| Peran Julia             | Poin tugas spesifik                                               |
| Proses singkat          | Brief → Riset/referensi → Konsep → Eksekusi → Hasil               |
| Galeri visual           | Gambar full-width + mockup, urut dari yang terkuat                |
| Hasil                   | Hanya angka/fakta yang benar ada di CV                            |
| Project lain            | 2–3 kartu rekomendasi di bawah                                    |

#### Daftar project awal (berdasarkan CV)

**A. YBM BRILiaN RO Banten (BRI)**

| #   | Project                                                                           | Kategori        | Peran / isi                                                                                                                                                                                                                                                    | Hasil / bukti                                                       |
| --- | --------------------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1   | **Konten Ramadan 1447 H** (Feb–Mar 2026)                                          | Campaign Sosial | Merencanakan ±90 topik konten dengan 5 content pillar (educational, entertainment, interaction, promotional, emotional); riset referensi, hook & copywriting, desain di Canva; content calendar di Google Sheets; kelola publikasi & pantau Instagram Insights | ±90 konten; **+42%** tayangan Reels & postingan vs bulan sebelumnya |
| 2   | **Campaign Zakat, Infak, Sedekah**                                                | Campaign Sosial | Desain publikasi digital, copywriting, caption                                                                                                                                                                                                                 | `[ISI: contoh visual]`                                              |
| 3   | **Campaign Kurban**                                                               | Campaign Sosial | Desain publikasi & materi informasi program                                                                                                                                                                                                                    | `[ISI: contoh visual]`                                              |
| 4   | **Konten Edukasi Keislaman**                                                      | Edukasi         | Mengolah materi menjadi konten visual informatif                                                                                                                                                                                                               | `[ISI: contoh visual]`                                              |
| 5   | **Dokumentasi & Informasi Program Sosial**                                        | Dokumentasi     | Materi dokumentasi kegiatan, info program                                                                                                                                                                                                                      | `[ISI: contoh visual]`                                              |
| 6   | **Konten Bright Scholarship YBM BRILiaN** (Awardee Kontribusi Teraktif, Des 2024) | Dokumentasi     | Desain publikasi, konten sosial media, video, dan live report                                                                                                                                                                                                  | Penghargaan Awardee Kontribusi Teraktif                             |

**B. Himpunan Mahasiswa Jurusan Agribisnis UIN Jakarta (Feb 2024 – Feb 2025)**

| #   | Project                                                         | Kategori          | Peran / isi                                                                                             |
| --- | --------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------- |
| 7   | **Konten Edukasi Agribisnis & Pertanian**                       | Edukasi           | Mengolah materi pertanian menjadi visual yang mudah dipahami; atur tata letak, elemen visual, komposisi |
| 8   | **Ucapan Hari Besar & Kelulusan**                               | Event & Komunitas | Materi ucapan sesuai design guideline                                                                   |
| 9   | **Publikasi Kegiatan Organisasi** (termasuk publikasi mendadak) | Event & Komunitas | Desain cepat sesuai arahan guideline                                                                    |

**C. Bright Scholarship UIN Jakarta (Mei 2023 – Jun 2025)**

| #   | Project                                                         | Kategori            | Peran / isi                                                     |
| --- | --------------------------------------------------------------- | ------------------- | --------------------------------------------------------------- |
| 10  | **Feed, Cover Highlight, Story Instagram**                      | Campaign Sosial     | Desain konten feed, cover feed, cover highlight, story di Canva |
| 11  | **Template Live Report & Brosur**                               | Edukasi / Cetak     | Template live report dan brosur                                 |
| 12  | **Merchandise Mousepad, Graduation Bright Scholarship Batch 8** | Merchandise & Cetak | Dipercaya merancang desain merchandise mousepad                 |
| 13  | **Yearbook Digital Bright Scholarship Batch 8**                 | Dokumentasi         | Desain yearbook digital sebagai dokumentasi & kenang-kenangan   |

**D. Google Developer Groups on Campus UIN Jakarta (Okt 2023 – Jul 2025)**

| #   | Project                                                      | Kategori            | Peran / isi                                                                                                                                                                                 |
| --- | ------------------------------------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 14  | **Materi Visual Webinar, TechTalk, UI/UX Class, AI Class**   | Event & Komunitas   | Feed, reels, live report, flyer, banner untuk rangkaian acara                                                                                                                               |
| 15  | **Perlengkapan Event: Lanyard, ID Card, Name Tag**           | Merchandise & Cetak | Desain perlengkapan acara                                                                                                                                                                   |
| 16  | **Konten Edukasi Teknologi**                                 | Edukasi             | Mengolah informasi teknologi menjadi visual informatif                                                                                                                                      |
| 17  | **Sistem Request Desain (Google Sheets) & Content Calendar** | Proses / Kolaborasi | Membuat sistem pengumpulan kebutuhan publikasi agar permintaan desain antar divisi terstruktur; content calendar ide & jadwal. _Tampilkan sebagai studi kasus proses, bukan galeri visual._ |

> **Catatan:** Tidak semua 17 item harus tampil sebagai kartu terpisah. Rekomendasi: 12–14 kartu di launch (gabungkan item yang mirip, misalnya #2–#5 menjadi "Campaign & Edukasi YBM BRILiaN"). Prioritaskan yang visualnya paling kuat.

#### Aset yang harus disiapkan Julia untuk section ini

- Minimal **3–6 gambar per project** (export PNG/JPG kualitas tinggi, bisa dari Canva).
- 1 gambar **cover** per project (rasio 4:5 atau 1:1).
- Screenshot **Instagram Insights** untuk bukti +42% (sensor data sensitif bila perlu) `[ISI]`.
- Foto mockup (mousepad, ID card, lanyard) jika ada `[ISI]`.
- Izin penggunaan dari organisasi bila diperlukan (terutama konten campaign berbayar/korporasi).

### 9.4 Pengalaman (Timeline)

Urutan: terbaru → terlama.

| Periode             | Peran                                   | Organisasi                     | Ringkasan poin utama                                                                                   |
| ------------------- | --------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Feb 2026 – Mar 2026 | Social Media & Content Coordinator      | YBM BRILiaN RO Banten (BRI)    | ±90 topik konten Ramadan, 5 content pillar, Canva, content calendar, Instagram Insights, +42% performa |
| Feb 2024 – Feb 2025 | Staf Divisi Kreatif, Departemen Kominfo | HMJ Agribisnis UIN Jakarta     | Konten edukasi agribisnis, ucapan hari besar/kelulusan, publikasi kegiatan, sesuai design guideline    |
| Okt 2023 – Jul 2025 | Head of Media Creative                  | GDGoC UIN Jakarta              | Memimpin tim kreatif; materi webinar/TechTalk/UI-UX/AI Class; content calendar; sistem request desain  |
| Mei 2023 – Jun 2025 | Staf Digital Media Creative             | Bright Scholarship UIN Jakarta | Feed, story, highlight, template live report, brosur, mousepad, yearbook digital                       |
| Feb 2023 – Mar 2026 | Tim Media dan Desain                    | YBM BRILiaN RO Banten (BRI)    | Campaign ZISKA, kegiatan sosial, edukasi keislaman, copywriting & caption                              |

Interaksi: kartu bisa di-expand untuk melihat poin lengkap; ada link "Lihat karya terkait" yang memfilter section Karya.

> Catatan konsistensi: pada CV, "Tim Media dan Desain" YBM dan "Social Media & Content Coordinator" YBM berjalan paralel di organisasi yang sama. Tampilkan sebagai satu grup "YBM BRILiaN RO Banten" dengan dua peran agar tidak membingungkan.

### 9.5 Pencapaian & Penghargaan

| Item                                      | Detail                                                                                                                                                                             |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Awardee Kontribusi Teraktif**, Des 2024 | YBM BRILiaN RO Banten (BRI): penghargaan atas keaktifan & kontribusi di program Bright Scholarship YBM BRILiaN lewat desain publikasi, konten sosial media, video, dan live report |
| **Publikasi Artikel Ilmiah**, Des 2024    | Jurnal Agribisnis Terpadu: "Analisis Bibliometrik Ekonomi Sirkular: Strategi Mendukung Keberlanjutan Pembangunan Pertanian" (bersama tim penulis), **9 sitasi** (Google Scholar)   |
| **Cum Laude**                             | S1 Agribisnis, IPK 3,84                                                                                                                                                            |

Tampilan: 3 kartu bergaya "lencana/piala" dengan warna palet yang berbeda-beda.

### 9.6 Skill & Tools

| Kategori        | Isi                                                                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Software**    | Canva (utama), Figma (Basic), Adobe Illustrator (Basic), Microsoft Excel, Google Sheets                                                             |
| **Hard skills** | Graphic Design, Social Media Design, Visual Communication, Layout Design, Typography, Color Theory, Visual Hierarchy, Copywriting, Content Planning |
| **Soft skills** | Creativity, Attention to Detail, Communication, Teamwork, Time Management, Adaptability, Planning                                                   |
| **Bahasa**      | Indonesia (Profesional/Mahir), Inggris (Dasar)                                                                                                      |

Tampilan: chip berkelompok. Untuk tools, tampilkan **level jujur** (Canva: Mahir; Figma & Illustrator: Dasar, sedang berkembang) lewat label teks, bukan progress bar persen palsu.

### 9.7 Sertifikasi & Pelatihan

| Sertifikat                                        | Penyelenggara                          | Tahun |
| ------------------------------------------------- | -------------------------------------- | ----- |
| Canva for Design (Skill Specialization)           | MySkill (PT Linimuda Inspirasi Negeri) | 2026  |
| Graphic Design Fundamental (Skill Specialization) | MySkill (PT Linimuda Inspirasi Negeri) | 2026  |
| Sertifikasi Klaster Pemasaran Digital             | LSP UIN Syarif Hidayatullah Jakarta    | 2026  |

### 9.8 Kontak (CTA Akhir)

- Judul ramah, contoh: "Yuk ngobrol soal desain" / "Ada proyek? Kabari Julia".
- **Email:** Juliaarhm888@gmail.com
- Privasi kontak mengikuti permintaan Julia. Gunakan email saja dan hilangkan nomor telepon pribadi dari CV yang dipublikasikan.
- **Lokasi:** Bogor, Indonesia
- **Portofolio lengkap:** https://s.id/PortfolioJulia
- **Tombol:** Unduh CV (PDF)
- [LinkedIn Julia Rahma Utami](https://www.linkedin.com/in/julia-rahma-utami/)
- [GitHub Julia Rahma Utami](https://github.com/juliaarahmaa)
- Instagram dan Behance bersifat opsional `[ISI]`
- Form kontak sederhana (nama, email, pesan) **opsional**, bisa memakai layanan form statis (Formspree / Web3Forms). Jika tidak, cukup tombol email & WA.

> **Privasi:** nomor telepon dan email tampil publik. Pertimbangkan hanya menampilkan tombol (tidak teks lengkap) atau obfuscation sederhana untuk mengurangi spam.

## 10. Kebutuhan Fungsional

| ID   | Kebutuhan                                                               | Prioritas   |
| ---- | ----------------------------------------------------------------------- | ----------- |
| F-01 | Navigasi sticky dengan anchor smooth-scroll dan highlight section aktif | P0          |
| F-02 | Hero dengan CTA Lihat Karya & Unduh CV                                  | P0          |
| F-03 | Grid project dengan filter kategori (tanpa reload)                      | P0          |
| F-04 | Halaman/modal detail project dengan galeri & tombol next/prev           | P0          |
| F-05 | Timeline pengalaman yang bisa di-expand                                 | P0          |
| F-06 | Section pencapaian, skill, sertifikasi                                  | P0          |
| F-07 | Section kontak dengan tautan email, portofolio                          | P0          |
| F-08 | Unduh CV (PDF)                                                          | P0          |
| F-09 | Lightbox gambar (zoom, swipe di mobile, tombol ESC)                     | P1          |
| F-10 | Lazy-loading gambar + placeholder warna `#EBC7E8` / blur                | P1          |
| F-11 | Animasi masuk ringan (fade/slide)                                       | P1          |
| F-12 | Halaman 404 kustom (ilustrasi lucu)                                     | P2          |
| F-13 | Form kontak                                                             | P2          |
| F-14 | Toggle bahasa ID/EN                                                     | P3 (fase 2) |

## 11. Kebutuhan Non-Fungsional

**Performa**

- Gambar dalam WebP/AVIF dengan `srcset`, ukuran maks ±200KB per gambar thumbnail, ±500KB untuk detail.
- Font self-hosted / `font-display: swap`, maksimum 2 keluarga font.
- Total JS awal < 150KB (gzip).

**Aksesibilitas (WCAG 2.2 AA)**

- Kontras teks memenuhi 4,5:1.
- Navigasi keyboard penuh, fokus ring terlihat (outline `#645CAA` 3px + offset).
- `alt` deskriptif untuk setiap gambar karya; dekorasi `aria-hidden`.
- `prefers-reduced-motion` dihormati.
- Target sentuh min. 44×44px.

**SEO & Sharing**

- `<title>`: "Julia Rahma Utami — Graphic & Social Media Designer".
- Meta description ±155 karakter, Open Graph image 1200×630 (kartu desain bertema palet), Twitter card.
- Data terstruktur `Person` (JSON-LD), `sitemap.xml`, `robots.txt`, favicon semanggi empat daun.
- URL project ramah: `/karya/konten-ramadan-1447h`.

**Kompatibilitas:** 2 versi terakhir Chrome, Safari, Firefox, Edge; iOS Safari & Chrome Android.

**Keamanan & Privasi:** HTTPS, tanpa cookie pelacak berat; analytics ringan privacy-friendly (Plausible / Umami / Cloudflare Web Analytics).

## 12. Rekomendasi Teknis

| Aspek         | Rekomendasi                                                    | Catatan                                             |
| ------------- | -------------------------------------------------------------- | --------------------------------------------------- |
| **Framework** | **Astro** (utama) atau Next.js (static export)                 | Astro: cepat, cocok untuk situs konten & portofolio |
| **Styling**   | Tailwind CSS + CSS variables untuk palet                       | Token warna terpusat                                |
| **Animasi**   | CSS + sedikit Motion One / GSAP (opsional)                     | Jaga ringan                                         |
| **Konten**    | File Markdown/MDX atau JSON per project di `/content/projects` | Julia mudah menambah karya tanpa mengubah kode      |
| **Gambar**    | Optimasi bawaan Astro/`sharp`                                  |                                                     |
| **Hosting**   | Vercel / Netlify / Cloudflare Pages (gratis)                   | Deploy otomatis dari GitHub                         |
| **Domain**    | `juliarahma.my.id`               | Domain `.my.id` murah & cocok untuk personal        |
| **Analytics** | Umami / Plausible / Cloudflare Web Analytics                   |                                                     |
| **Form**      | Web3Forms / Formspree (opsional)                               |                                                     |

Alternatif **no-code/low-code** jika ingin cepat: Framer atau Webflow. Tetap ikuti palet dan struktur PRD ini, tetapi kontrol performa dan kustomisasi lebih terbatas.

### Skema Data Project (contoh `projects/konten-ramadan-1447h.json`)

```json
{
  "slug": "konten-ramadan-1447h",
  "title": "Konten Ramadan 1447 H",
  "organization": "YBM BRILiaN RO Banten (BRI)",
  "role": "Social Media & Content Coordinator",
  "period": "Feb 2026 – Mar 2026",
  "category": ["Campaign Sosial"],
  "tools": ["Canva", "Google Sheets", "Instagram Insights"],
  "cover": "/images/projects/ramadan/cover.webp",
  "summary": "Merencanakan dan mendesain ±90 konten Ramadan berdasarkan lima content pillar.",
  "responsibilities": ["..."],
  "results": [
    "±90 konten",
    "+42% tayangan Reels & postingan vs bulan sebelumnya"
  ],
  "gallery": [{ "src": "...", "alt": "..." }],
  "featured": true,
  "order": 1
}
```

## 13. Struktur Folder (usulan)

```
/
├─ public/
│  ├─ cv-julia-rahma-utami.pdf
│  ├─ og-image.png
│  └─ favicon.svg
├─ src/
│  ├─ components/   (Navbar, Hero, ProjectCard, Timeline, Sticker, Footer, …)
│  ├─ content/
│  │  ├─ projects/  (*.json / *.mdx)
│  │  ├─ experience.json
│  │  ├─ achievements.json
│  │  ├─ skills.json
│  │  └─ certifications.json
│  ├─ layouts/
│  ├─ pages/        (index, karya/[slug], 404)
│  ├─ styles/       (tokens.css, global.css)
│  └─ assets/       (images, doodles SVG)
├─ astro.config.mjs
└─ package.json
```

## 14. Token Desain (siap pakai)

```css
:root {
  /* Palet utama */
  --purple-600: #645caa;
  --purple-400: #a084ca;
  --lavender-300: #bface0;
  --pink-200: #ebc7e8;

  /* Netral turunan */
  --bg: #fdfaff;
  --surface: #ffffff;
  --ink: #2b2542;
  --ink-soft: #5e5877;
  --line: #e6ddf2;

  /* Bentuk */
  --radius-sm: 12px;
  --radius-md: 20px;
  --radius-lg: 28px;
  --shadow-pop: 4px 4px 0 var(--purple-400);

  /* Motion */
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
}
```

## 15. Wireframe Teks (Desktop)

```
┌──────────────────────────────────────────────────────────┐
│  [J]  Tentang  Karya  Pengalaman  Skill   [ Hubungi ]     │
├──────────────────────────────────────────────────────────┤
│  HERO                                                     │
│  "Halo, aku Julia."                      ┌───────────┐    │
│  Desainer visual yang mengubah           │  FOTO /   │    │
│  informasi jadi konten enak dilihat.     │ ILUSTRASI │ ★  │
│  [Lihat Karya] [Unduh CV]                └───────────┘    │
│  ±90 konten │ +42% performa │ Cum Laude 3,84              │
├──────────────────────────────────────────────────────────┤
│  TENTANG  (teks kiri · stiker "fakta cepat" kanan)        │
├──────────────────────────────────────────────────────────┤
│  KARYA    [Semua][Campaign][Edukasi][Event][Cetak]...     │
│  ┌────┐ ┌────┐ ┌────┐                                     │
│  │ 1  │ │ 2  │ │ 3  │   (masonry, hover naik)             │
│  └────┘ └────┘ └────┘                                     │
├──────────────────────────────────────────────────────────┤
│  PENGALAMAN (timeline)  │ PENCAPAIAN (3 lencana)          │
├──────────────────────────────────────────────────────────┤
│  SKILL & TOOLS  │  SERTIFIKASI                            │
├──────────────────────────────────────────────────────────┤
│  KONTAK: "Yuk ngobrol soal desain"  [Email][WA][CV]       │
├──────────────────────────────────────────────────────────┤
│  FOOTER (#645CAA)                                         │
└──────────────────────────────────────────────────────────┘
```

**Mobile:** satu kolom, navbar jadi tombol menu, grid karya 1 kolom (opsional 2 kolom kecil), filter chip dapat di-scroll horizontal.

## 16. Alur Pengguna Utama

1. **Recruiter dari LinkedIn** → Hero (kesan awal) → angka hasil → klik "Lihat Karya" → buka 1–2 project → "Unduh CV" / "Hubungi".
2. **Hiring manager kreatif** → langsung ke Karya → filter kategori → buka detail → lihat proses & hasil → cek Pengalaman → hubungi.
3. **Klien/organisasi** → Karya → lihat contoh campaign/event → Kontak via email.

## 17. Rencana Rilis (Estimasi)

| Fase                | Pekerjaan                                                   | Estimasi         |
| ------------------- | ----------------------------------------------------------- | ---------------- |
| 0. Persiapan konten | Kumpulkan aset karya, foto, izin, tulis ulang copy          | 3–5 hari (Julia) |
| 1. Desain           | Moodboard, wireframe, high-fidelity di Figma, stiker/doodle | 4–6 hari         |
| 2. Pengembangan     | Setup, komponen, halaman, filter, detail project            | 5–8 hari         |
| 3. Konten & QA      | Input data, uji perangkat, aksesibilitas, performa          | 2–3 hari         |
| 4. Launch           | Domain, deploy, analytics, bagikan ke CV/LinkedIn           | 1 hari           |
| **Total**           |                                                             | **±2–3 minggu**  |

**Milestone:** M1 desain disetujui → M2 versi staging → M3 launch publik → M4 evaluasi 2 minggu (perbaikan berdasarkan metrik).

## 18. Risiko & Mitigasi

| Risiko                                               | Dampak                  | Mitigasi                                                    |
| ---------------------------------------------------- | ----------------------- | ----------------------------------------------------------- |
| Aset karya berkualitas rendah / belum terdokumentasi | Karya tampak lemah      | Re-export dari Canva resolusi tinggi; buat mockup sederhana |
| Konten milik organisasi (izin)                       | Masalah etika/legal     | Minta izin tertulis ringan; sensor info sensitif            |
| Desain terlalu ramai (lucu berlebihan)               | Kesan tidak profesional | Batasi stiker ≤ 1–2 per section; uji dengan 3–5 orang       |
| Performa lambat karena banyak gambar                 | Pengunjung pergi        | Optimasi gambar, lazy-load, CDN                             |
| Konten tidak terawat setelah launch                  | Website usang           | Konten berbasis file, panduan update singkat                |
| Spam ke email/nomor                                  | Gangguan                | Tampilkan sebagai tombol, form dengan proteksi spam         |
| Klaim angka tidak terbukti                           | Kredibilitas            | Sertakan screenshot Insights; hanya pakai angka dari CV     |

## 19. Checklist Konten Sebelum Launch

- [ ] Foto profil Julia
- [ ] Tagline final & teks "Tentang" final
- [ ] CV versi PDF terbaru (nama file: `cv-julia-rahma-utami.pdf`)
- [ ] Cover + galeri untuk setiap project (12–14 project)
- [ ] Screenshot Instagram Insights (bukti +42%)
- [ ] Mockup mousepad / ID card / lanyard / yearbook (jika ada)
- [ ] Izin penggunaan karya dari organisasi
- [x] LinkedIn Julia Rahma Utami
- [x] GitHub Julia Rahma Utami
- [ ] Instagram dan Behance jika ada
- [ ] Tautan sertifikat (opsional)
- [ ] Doodle/stiker buatan sendiri (minimal 5–8 elemen)
- [ ] Konfirmasi pembelian domain juliarahma.my.id
- [ ] Alt text semua gambar

## 20. Kriteria Penerimaan (Definition of Done)

1. Semua section di bagian 9 tampil dengan data sesuai CV tanpa angka tambahan fiktif.
2. Palet `#645CAA`, `#A084CA`, `#BFACE0`, `#EBC7E8` dipakai konsisten lewat token CSS.
3. Filter kategori berfungsi; setiap kartu membuka detail project.
4. Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95, Best Practices ≥ 95.
5. Tampilan dan fungsi benar di 360px, 768px, 1024px, 1440px.
6. Tombol Unduh CV dan Email berfungsi.
7. Navigasi keyboard lengkap, fokus terlihat, `prefers-reduced-motion` dihormati.
8. Open Graph preview tampil benar saat tautan dibagikan di WhatsApp/LinkedIn.
9. Tidak ada teks/ikon klise generik; setiap elemen dekoratif terasa personal dan tujuannya jelas.
10. Julia dapat menambah satu project baru hanya dengan menambah file konten dan gambar.

## 21. Pertanyaan Terbuka

1. Target posisi utama: Graphic Designer, Social Media Designer/Content Creator, atau UI/UX (mengingat ketertarikan di Figma)? Ini menentukan peran di hero.
2. Apakah ada akun Behance atau Instagram yang ingin ditautkan?
3. Apakah ada karya pribadi di luar organisasi (personal project, latihan Figma/Illustrator) yang ingin ditambahkan?
4. Apakah website hanya dalam Bahasa Indonesia atau perlu versi Inggris sejak awal?
5. Apakah juliarahma.my.id sudah terhubung ke hosting?
6. Apakah Julia ingin foto asli atau karakter ilustrasi dirinya di hero?

---

_Dokumen ini adalah acuan bersama untuk desain dan pengembangan. Perubahan scope dicatat sebagai versi baru di bagian atas dokumen._
