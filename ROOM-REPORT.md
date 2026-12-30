# Meja Julia, MacBook dan iPhone

## Pembaruan 30 Desember 2026

- Klik MacBook atau gulir ke bawah untuk mendekati layar seperti pada [portofolio Elsa Cai](https://elsacai.com/). Gulir ke atas untuk menjauh, termasuk setelah masuk. Saat membaca isi jendela, gulir akan kembali ke awal dokumen dahulu. Setelah itu, lanjutkan menggulir untuk kembali ke meja. Aplikasi yang terbuka tetap terlihat di MacBook. Petunjuk berpanah ke bawah mulai memudar setelah sepuluh detik.
- Saat halaman dimuat, jeli turun ke meja dan memantul. Opsi pengurangan gerak menonaktifkan animasi ini. Kursor mengubah sudut pandang kamera. Meja, posisi benda, dan bentuk keyboard tetap. Saat memperbesar layar, kamera menghadap lurus. Profil muncul dari ikon Kontak setelah kamera tiba.
- Saat MacBook dibuka kembali, ikon dan jendela muncul setelah engsel selesai bergerak. Area wallpaper di belakang baterai, Wi-Fi, dan jam menyesuaikan kontras dengan mode terang atau gelap.
- Pengalaman menampilkan pekerjaan sekarang. Rincian YBM BRILiaN dan organisasi lain mulai dalam keadaan tertutup.
- Di Catatan, pilih **Privat** atau **Publik**. Catatan baru dimulai sebagai privat. Tanpa kode editor, server hanya mengirim catatan publik. Catatan yang sudah terbit sebelum adanya pilihan akses tetap publik.
- CV meratakan teks kedua sisi pada setiap bagian, termasuk daftar pengalaman. Nama dan kontak tetap di tengah.
- Seret sudut kanan bawah jendela Mac untuk mengatur ukurannya. Dari papan ketik, fokuskan pegangan lalu tekan panah. Tahan Shift untuk langkah lebih besar. Jendela iPhone tetap memenuhi layar.
- Toolbar Catatan menyediakan pintasan format dan daftar tugas. Status centang ikut tersimpan di berkas teks. Menu **Aa** menyediakan judul, tajuk, subjudul, isi, kutipan, daftar berpoin dan bernomor, coretan, tiga warna sorotan, serta penghapus format karakter. Lihat [panduan pemformatan Catatan di Mac](https://support.apple.com/guide/notes/format-notes-apd1955d3b21/mac).

Pemeriksaan lokal menggunakan Chrome melalui Playwright pada lebar 360, 768, 1024 dan 1440 piksel. Pengujian Catatan mencakup penyuntingan lewat sentuhan dalam mode gelap, penyimpanan dan pembukaan kembali dari sesi pengunjung. Pengujian meja mencakup penangkapan jeli saat memantul, navigasi papan ketik, pembatalan zoom, waktu hilangnya petunjuk, dan posisi cipratan saat kursor berpindah setelah MacBook menyala kembali. Di sesi editor dan pengunjung terpisah, pengujian pada lebar 360, 768 dan 1440 piksel mencakup penyimpanan privat, penerbitan, pengembalian ke privat, dan penguncian editor.

### Lighthouse pada build terbaru

Lighthouse 12.8.2 menguji beranda hasil ekspor melalui Wrangler lokal. Tabel menampilkan median masing-masing metrik dari tiga pengujian per profil. Skor tiap pengujian dicantumkan berurutan agar variasinya terlihat.

| Profil | Performa | Tiga skor performa | Aksesibilitas | Praktik terbaik | SEO | LCP | CLS | TBT |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 86 | 82, 86, 91 | 100 | 100 | 100 | 3,91 dtk | 0 | 124 ms |
| Desktop | 98 | 98, 100, 98 | 100 | 100 | 100 | 0,89 dtk | 0 | 19 ms |

LCP mobile melampaui target 2,5 detik. Elemen terbesar adalah wallpaper iPhone. Penundaan render menyumbang 67–83% dari LCP, dan penghitungan tata letak memakan waktu paling banyak pada utas utama. Lighthouse memberi peringatan CPU lambat pada dua pengujian mobile. Skor desktop bervariasi bersama waktu pemuatan dan waktu pemblokiran. INP pengguna nyata memerlukan data kunjungan. TBT di tabel adalah hasil pengukuran lab.

Chrome dengan emulasi sentuhan menjadi dasar pengujian iPhone. Pengujian mencakup tujuh aplikasi, membuka kembali tab Safari dari daftar aplikasi terbaru, usapan tepi kiri, menutup kartu, dan masuk kembali dari meja. Pengujian MacBook memeriksa visibilitas ikon selama gerakan engsel, gulir dua arah, fokus keyboard, serta membuka dan menutup tujuh aplikasi tanpa kesalahan konsol. Simulasi kedaluwarsa sesi editor menyembunyikan draf dan memulihkannya sesudah autentikasi ulang.

### Navigasi iPhone

Ketuk iPhone untuk mendekati layar. Tombol **Kembali** dan usapan ke kanan dari tepi kiri membantu kembali dari detail ke tampilan sebelumnya. Garis bawah membawa pengunjung ke layar utama. Pilih **Meja** di kiri bawah untuk keluar.

Usap ke atas dari garis bawah lalu tahan atau ketuk ikon dua jendela di kanan bawah untuk melihat aplikasi terbaru. Geser ke samping, ketuk kartu untuk melanjutkan, atau usap kartu ke atas untuk menutup. Polanya mengacu pada [panduan berpindah aplikasi iPhone](https://support.apple.com/en-us/118408).

### Halaman lama dan hasil pencarian

Detail karya terbuka di tab Safari dalam portofolio. Ekspor hanya mencantumkan beranda di sitemap. Keempat belas URL lama di bawah `/karya/` mengembalikan HTTP 404 di pratinjau Cloudflare lokal. Pengujian juga mencakup variasi garis miring akhir dan ekstensi HTML pada URL TechTalk. Tidak ada aset karya yang dihapus.

Ikon semanggi tersedia dalam format ICO dan PNG. Metadata pratinjau memakai [tangkapan meja Julia](public/portfolio-julia.png). Setelah publikasi, mesin pencari perlu merayapi ulang URL lama dan beranda. Google menentukan kapan perubahan muncul serta gambar yang ditampilkan. Lihat panduan Google tentang [respons HTTP](https://developers.google.com/crawling/docs/troubleshooting/http-status-codes), [favicon](https://developers.google.com/search/docs/appearance/favicon-in-search), dan [gambar di hasil pencarian](https://developers.google.com/search/docs/appearance/google-images).

## Pembaruan 29 Desember 2026

Saat pertama kali masuk dari layar MacBook, pengunjung langsung melihat profil Julia, lokasi, email, [LinkedIn](https://www.linkedin.com/in/julia-rahma-utami/), [GitHub](https://github.com/juliaarahmaa), karya dan CV. Kedua profil sosial juga tercantum di bilah menu, Kontak, Pengaturan, data terstruktur Person dan halaman tanpa JavaScript. Tidak ada tombol telepon atau WhatsApp.

- Ikon Apple mengembalikan sudut pandang meja. Usap ke bawah di layar atau pilih Pengaturan Sistem → Tampilan → Tutup MacBook untuk melipat laptop.
- Tarik gantungan semanggi atau tekan Enter untuk mengganti mode terang dan gelap. Pengaturan Sistem juga menyediakan penggeser. Tampilan awal mengikuti perangkat dan pilihan berikutnya tersimpan di browser.
- Setiap ikon Dock membuka satu aplikasi. Titik tetap muncul saat aplikasi diminimalkan. Klik wallpaper untuk mengecilkan semua jendela. Klik ikon di Dock untuk melanjutkan. Menutup jendela mengakhiri sesi aplikasi. Keluar ke meja lewat ikon Apple mempertahankan sesi selama halaman belum dimuat ulang.
- Pengunjung bisa menyeret bilah judul, mengetuk dua kali untuk memperbesar, atau memindahkan jendela aktif dengan Alt dan tombol panah. Esc menutup tampilan aktif. Jam menggunakan zona waktu perangkat dalam format 24 jam.
- Finder membuka Berkas Julia. Foto memulai dari pratinjau karya dan deretan album. Kembali ke tampilan ikon untuk melihat seluruh koleksi. Detail karya membuka tab di Safari simulasi.
- Catatan memisahkan daftar dan isi tulisan. Baris pertama menjadi judul. Pengunjung dapat membaca dan mencari catatan publik. Julia dapat memakai ikon kunci untuk mengedit. Cara menyiapkannya ada di [README](README.md).
- Pada layar selebar 700 piksel atau kurang, sentuh iPhone di dudukan untuk melihat layar utama. Ketuk ikon aplikasi untuk membuka. Usap ke atas dari garis bawah untuk kembali tanpa membuang draf. Ketuk pulau hitam di atas untuk melihat meja lagi.
- Kedua Polaroid membuka foto wisuda. Foto berbalik setelah empat detik atau saat diketuk. Klik jeli menampilkan jabatan Julia sebagai Admin di Kika Al Safar Tour & Travel. Sapi tersenyum saat ditekan.
- Seret gelas mendatar untuk memindahkannya. Tarik ke atas untuk mengangkat. Bayangan menandai posisi mendarat. Dalam simulasi, tinggi badan gelas 18 cm dan ambang terguling 8 cm, sekitar 44% badan gelas tanpa sedotan. Jarak jatuh menentukan waktu jatuh bebas, sedangkan putaran, pantulan dan aliran teh disimulasikan. Hanya benturan di perangkat yang memicu animasi mulai ulang. Gelas dan genangan tetap terlihat sampai gelas diketuk atau tombol Home ditekan. Dengan papan ketik, gunakan panah atas tiga kali lalu Enter untuk melewati ambang.
- Favicon memakai semanggi. Metadata, sitemap dan bilah alamat Safari mengikuti juliarahma.my.id.

## Rujukan dan aset

Pola interaksi mengikuti [panduan Catatan di Mac](https://support.apple.com/guide/notes/create-and-edit-notes-not9474646a9/mac) dan [gestur iPhone](https://support.apple.com/en-asia/guide/iphone/iphca3d8b4e3/26/ios/26). Ikon dan animasi dibuat untuk situs ini.

Gerakan sudut pandang mengacu pada pengamatan [situs Elsa Cai](https://elsacai.com/). Pola jendela, Dock dan tab mengacu pada [panduan Desktop & Dock Apple](https://support.apple.com/en-mz/guide/mac-help/mchlp1119/mac), [pengelolaan jendela](https://support.apple.com/en-my/guide/mac-help/mchlp2469/mac) dan [panduan tab](https://support.apple.com/en-az/guide/mac-help/mchla4695cce/mac). Ukuran 12 piksel dengan jarak 8 piksel untuk tombol jendela desktop mengikuti [pengukuran antarmuka Big Sur](https://github.com/golepu/bigsur-design-specs/blob/main/macos-big-sur-design-specs.md). Target sentuhan diperbesar. Ikon berupa gambar SVG dan CSS buatan proyek. Indikator baterai dan Wi-Fi bersifat dekoratif.

Font memakai [font sistem Apple melalui WebKit](https://webkit.org/blog/3709/using-the-system-font-in-web-content/) dan SF Pro jika terpasang. Inter dengan lisensi OFL tersedia secara lokal sebagai cadangan. Berkas SF Pro tidak disertakan.

Foto gelas putih dari [Brando Makes Branding](https://unsplash.com/photos/white-disposable-cup-qpRclYI9Fac) menggunakan [lisensi Unsplash](https://unsplash.com/license). Motif, segel, dan sedotan dibuat terpisah dengan mengacu pada [foto Teazzi Indonesia](https://www.idntimes.com/food/dining-guide/menu-terbaru-dan-signature-teazzi-2025-00-p3rq2-n6g255). Ini adalah mockup. Logo Kika digambar ulang dari contoh pemilik.

[Inventaris](ASSETS-after.md) berisi 217 berkas. Gelas menambah satu foto WebP sebesar 15.366 byte. Aset lama acrylic.webp dan milk-tea.webp tidak dimuat. Tidak ada penghapusan aset di tahap ini. Laptop memakai bidang CSS 3D tanpa ketergantungan WebGL.

## Hasil verifikasi setelah penambahan iPhone dan Catatan

Build statis dan Worker diuji secara lokal lewat Wrangler. Playwright di Chrome memeriksa 360 × 800, 768 × 1024, 1024 × 768, dan 1440 × 900. Pada empat ukuran itu, tidak ditemukan scroll horizontal dokumen atau galat konsol di alur meja, minuman, pemulihan daya, zoom, Finder, Foto, detail Safari, dan Catatan. Pengujian 360 × 800 mencakup usapan sentuh lewat Chrome DevTools Protocol, mode malam dan pemulihan draf. Pengujian 1024 × 768 mencakup papan ketik, konfirmasi pembuangan draf dan pengurangan gerak. Gambar Polaroid diuji di 360 dan 1440 piksel. Lebar 640 piksel juga diperiksa saat pengembangan.

Dengan emulator R2 dan dua sesi browser, catatan uji dibuat, diubah, dicari, dibaca tanpa akses edit, dan dihapus. Uji lokal Node juga memeriksa berkas teks dan autentikasi. `pnpm test:notes` menguji penolakan perubahan tanpa sesi, kode salah, kuki rusak, asal berbeda, pembaruan usang dan pembatasan percobaan. Nilai rahasia yang dikonfigurasi tidak ditemukan dalam 305 berkas ekspor. Data pengujian tidak disertakan sebagai catatan Julia.

### Lighthouse

Satu pengukuran per perangkat di setiap tahap. Kolom pertama membedakan build awal dengan iPhone dan Catatan dari hasil setelah menunda persiapan desktop. Hasil versi lama sebelum perubahan ini ada di bagian berikutnya.

| Tahap | Layar | Performa | Aksesibilitas | Praktik terbaik | SEO | LCP | CLS | TBT |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Sebelum optimasi | Mobile | 49 | 100 | 100 | 100 | 3,9 dtk | 0 | 10.260 ms |
| Sebelum optimasi | Desktop | 60 | 100 | 100 | 100 | 1,1 dtk | 0 | 2.250 ms |
| Akhir | Mobile | 68 | 100 | 100 | 100 | 3,5 dtk | 0 | 950 ms |
| Akhir | Desktop | 99 | 100 | 100 | 100 | 0,8 dtk | 0 | 0 ms |

Pengukuran akhir memakai proses Wrangler baru setelah pratinjau lama gagal menemukan satu chunk JavaScript yang berubah nama. Kedua belas berkas JS dan CSS yang ditautkan dari HTML berhasil dimuat. Laporan lokal tersimpan di `tools/julia-release-*.json` dan `tools/julia-final-desk-*.json`. Lighthouse menandai satu tugas mobile 1.366 ms tanpa sumber yang bisa diidentifikasi. Waktu pemblokiran dan LCP masih membatasi hasil mobile. Skor dapat berubah antarpengukuran. Kecepatan bingkai pada perangkat fisik, INP pengguna, Safari iOS, pembaca layar, dan penyimpanan produksi belum diuji.

## Pengujian versi MacBook sebelumnya

Chrome lokal melalui Playwright menguji 360 × 800, 768 × 1024, 1024 × 768 dan 1440 × 900. Pengujian mencakup foto, tarikan semanggi, pergeseran jendela, klik ganda, gerakan sapi, jeli, percikan, pemulihan layar, usapan untuk menutup serta membuka laptop. Jarak minimum antara batas foto dan laptop saat kursor di tengah dan kedua tepi masing-masing 20, 29, 30 dan 40 piksel. Di 360 dan 1440 piksel diuji pula kategori, urutan, galeri, keyboard, panel pengaturan, tema setelah muat ulang dan setiap bagian profil. Tanpa JavaScript tersedia 14 tautan detail karya. Simulasi menggunakan Chrome headless. Perangkat fisik, pembaca layar, Safari dan INP lapangan belum diuji.

Lighthouse 12.8.2 menguji halaman awal dari ekspor statis pada port 3223. Sebelum memakai median tiga audit versi MacBook dengan kontak email yang tersimpan di laporan proyek. Sesudah memakai median tiga audit build ini. Masing-masing kolom dihitung terpisah.

| Versi | Perangkat | Performa | Aksesibilitas | Praktik terbaik | SEO | LCP | CLS | TBT |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Sebelum | mobile | 58 | 100 | 100 | 100 | 3,26 dtk | < 0,001 | 7.122 ms |
| Sebelum | desktop | 65 | 100 | 100 | 100 | 0,75 dtk | < 0,001 | 1.874 ms |
| Sesudah | mobile | 52 | 100 | 100 | 100 | 3,69 dtk | < 0,001 | 7.944 ms |
| Sesudah | desktop | 62 | 100 | 100 | 100 | 0,83 dtk | < 0,001 | 2.051 ms |

Tiga skor performa mobile berturut-turut 52, 52, 86. Di desktop hasilnya 62, 62, 99. Indeks benchmark CPU selama pengujian berkisar antara 729 dan 2698.

Pada audit perantara, performa sempat mencapai 90 di mobile dan 99 di desktop. Hasil itu tidak konsisten saat diulang. Pemuatan awal memindahkan sekitar 389 KiB. Elemen LCP adalah kolase pada layar MacBook. Keterlambatan render dan waktu pemblokiran utama berpengaruh terhadap skor. Tugas terpanjang di beberapa pengukuran diberi label *Unattributable*. Penelusuran di salah satu build perantara memperlihatkan aktivitas GPU pada waktu yang sama. Itu belum membuktikan satu penyebab tunggal. Audit tambahan *label-content-name-mismatch* masih menandai tombol laptop karena gambar desktop di dalamnya juga berisi teks. Tombol mempunyai nama aksesibel yang menyebut aksi, nama dan peran Julia. Laporan mentah tersimpan secara lokal di tools/julia-current*.json.

Uji Chrome headless menghitung frame lewat requestAnimationFrame selama sekitar 620 ms setelah setiap klik. Kolom waktu berisi durasi maksimum dari entri Event Timing yang tercatat. Angka ini tidak mengukur INP pengguna nyata.

| Lebar | Masuk | Pengaturan | Finder | Minimalkan | Kembali ke meja | Mode gelap | Durasi maksimum |
|---|---:|---:|---:|---:|---:|---:|---:|
| 360 px | 7 | 31 | 27 | 39 | 49 | 24 | 504 ms |
| 768 px | 55 | 46 | 39 | 38 | 55 | 55 | 168 ms |
| 1024 px | 53 | 43 | 40 | 30 | 49 | 49 | 224 ms |
| 1440 px | 11 | 55 | 44 | 46 | 42 | 41 | 304 ms |

Pada uji terpisah, setelah membuka Pendidikan melalui foto, dua kali masuk kembali ke desktop menghasilkan 58 dan 53 fps di 360 px, 62 dan 59 fps di 768 px, 59 dan 56 fps di 1024 px serta 60 dan 62 fps di 1440 px. Hasil ini menunjukkan variasi yang cukup besar. Target 60 fps di desktop dan 30 fps di ponsel belum konsisten pada pembukaan pertama. Lint, TypeScript dan build statis lulus. Tidak ada galat konsol dalam alur yang diuji. Situs belum diterbitkan ulang.

## Data yang masih diperlukan

- Foto produk Teazzi dengan izin pakai jika ingin memakai foto gelas asli bermerek.
- Sampul dan galeri template live report serta perlengkapan acara GDGoC.
- Konfirmasi izin penayangan karya organisasi dan bukti Instagram Insights.
- Logo resmi Kika untuk menyamakan detail tipografi.

---

## Arsip pengujian sebelumnya

Bagian di bawah mencatat keadaan sebelum pembaruan di atas. Deskripsi gelas, kubus, menu dan kontak di arsip hanya berlaku untuk versi lama.

Halaman utama menampilkan satu MacBook. Klik layar atau keyboard untuk masuk. Pilih folder Karya untuk membuka Finder, atau buka menu Julia untuk mengakses sembilan bagian. Foto di meja menuju profil dan pendidikan. Kubus Kika membuka pengalaman. Jabatan Admin mengikuti keterangan pemilik. Tidak ada tanggal atau tanggung jawab yang ditambahkan. Isi CV mengikuti PDF yang sudah disunting untuk menghapus nomor pribadi.

## Interaksi dan implementasi

- Putar sudut pandang sedikit dengan mouse. Usap layar ke bawah untuk menutup MacBook. Ketuk tutupnya untuk membuka kembali. Tombol kembali di bilah menu membawa pengunjung ke meja.
- Sapi, dua foto, gelas, dan kubus menggunakan Pointer Events. Tombol panah menggeser objek yang mendapat fokus dan Home memulihkan posisi. Enter atau spasi menjalankan aksi. Sapi tersenyum sebentar saat dipilih.
- Teazzi berisi milk tea polos tanpa boba. Lepaskan gelas di atas MacBook untuk memiringkannya. Canvas menggambar aliran, tetesan dengan gravitasi dan genangan. Layar mengalami gangguan sesaat lalu pulih. Efek bersifat visual, tanpa suara.
- Laptop memakai bidang CSS 3D yang berengsel. Model sapi, gelas dan kubus dibuat dengan Blender lalu dirender sebelumnya sebagai WebP transparan dari sudut tetap. Berkas pembuat terletak di scripts/render-desk.py (mode cow, smile, tea, acrylic) dan scripts/desk-assets.mjs. Logo Kika digambar ulang sebagai SVG dari contoh pemilik, sehingga detail huruf bisa berbeda dari berkas merek aslinya.
- Halaman ini berjalan tanpa WebGL. Ruang, poster, GLB dan KTX2 terdahulu tidak dimuat. Jika JavaScript dimatikan, profil, daftar karya, PDF CV dan email tetap tersedia. Preferensi pengurangan gerakan mematikan kemiringan dan simulasi percikan.
- Enam aset visual baru berukuran total 81.280 byte, termasuk tekstur keyboard SVG berukuran 18.685 byte. Tidak ada aset yang dihapus dalam perombakan MacBook. ASSETS-after.md mencantumkan 216 berkas beserta ukuran dan rujukannya. Sebanyak 127 tidak dirujuk langsung, termasuk sejumlah berkas asli. Berkas di public tetap dapat diakses melalui URL dan ikut dalam ekspor statis.

## Referensi visual

[Elsa Cai](https://elsacai.com/) untuk komposisi meja, [Apple](https://www.apple.com/id/macbook-air/specs/) untuk proporsi laptop, dan [Teazzi Indonesia](https://www.behance.net/gallery/129583439/Teazzi-Indonesia-Menu-Photoshoot) untuk bentuk gelas dan penempatan merek. Desain menggunakan gambar Julia yang sudah ada di proyek, model buatan sendiri serta ikon dan pola dari SVG dan CSS. Tidak ada foto referensi eksternal yang disalin ke halaman.

## Verifikasi

Lint, pemeriksaan TypeScript dan build ekspor statis lulus. Pengujian Chrome melalui Playwright mencakup 360 × 800, 768 × 1024, 1024 × 768 dan 1440 × 900. Kesembilan bagian dapat dibuka dan ditutup. Pengujian Finder juga dilakukan pada 568 × 320. Pencarian, pengurutan, filter kategori, tampilan ikon, daftar, galeri, perbesar foto, perkecil jendela, pemulihan dan tombol Esc telah dicoba. Navigasi bekerja untuk 14 proyek. Tidak ada galat konsol yang teramati dalam skenario tersebut.

Untuk menjaga privasi, kontak hanya memuat email. Teks CV HTML dan salinan PDF publik tiga halaman telah diperbarui. Pemeriksaan berkas ekspor termasuk teks serta anotasi delapan PDF tidak menemukan nomor pribadi atau tautan ke nomor itu. Pemeriksaan ini tidak meliputi OCR seluruh gambar atau dokumen di layanan eksternal. Salinan asli tersimpan di tools yang dikecualikan dari Git dan ekspor. Riwayat Git dan versi lama di server tidak diubah. Situs belum diterbitkan ulang.

Lighthouse 12.8.2 menguji halaman awal dari hasil ekspor statis melalui server lokal di port 3223. Angka berikut adalah hasil pengukuran lab. Sebelum berarti versi ruang kerja sebelum perombakan MacBook.


| Versi | Perangkat | Performa | Aksesibilitas | Praktik terbaik | SEO | LCP | CLS | TBT |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Sebelum | Mobile | 94 | 100 | 100 | 100 | 2,88 dtk | 0 | 117 ms |
| Sebelum | Desktop | 100 | 100 | 100 | 100 | 0,73 dtk | 0 | 1,5 ms |
| MacBook, setelah optimasi visual | Mobile | 92 | 100 | 100 | 100 | 3,01 dtk | < 0,001 | 170 ms |
| MacBook, setelah optimasi visual | Desktop | 95 | 100 | 100 | 100 | 0,64 dtk | < 0,001 | 176 ms |
| Kontak email | Mobile | 77 | 100 | 100 | 100 | 3,11 dtk | < 0,001 | 690 ms |
| Kontak email | Desktop | 70 | 100 | 100 | 100 | 0,72 dtk | < 0,001 | 988 ms |
| Akhir, median 3 pengujian | Mobile | 58 | 100 | 100 | 100 | 3,26 dtk | < 0,001 | 7.122 ms |
| Akhir, median 3 pengujian | Desktop | 65 | 100 | 100 | 100 | 0,75 dtk | < 0,001 | 1.874 ms |

Hasil terakhir menunjukkan pemuatan awal masih bisa tersendat. Tiga audit mobile memunculkan peringatan tentang CPU uji yang lebih lambat dari perkiraan Lighthouse. Indeks benchmark mobile awal 2.447,5, sedangkan tiga indeks akhir 694 sampai 801,5. Tugas terpanjang di audit terakhir masuk kategori yang sumbernya tidak teridentifikasi. Perbedaan kemampuan mesin uji mempersulit perbandingan langsung. LCP mobile belum mencapai target 2,5 detik. Skor perantara dicantumkan untuk menunjukkan variasi hasil pengujian.

Pengujian tambahan pada 360 dan 1440 piksel memeriksa seret kelima benda, pengembalian posisi dengan tombol Home, reaksi sapi, tetesan teh, pulihnya layar, buka dan tutup dengan cepat, tautan langsung ke CV serta karya, dan usap dari layar laptop maupun desktop. Pengujian terpisah tanpa JavaScript memastikan keempat belas tautan proyek tetap ada.

Setelah mengurangi efek blur dan menyiapkan desktop saat browser senggang, uji akhir Event Timing merekam tujuh aksi pada setiap ukuran. Urutannya membuka MacBook, membuka Finder, menutup Finder, membuka profil, kembali ke meja, memilih sapi lalu memilih gelas.

| Lebar | Waktu respons sesuai urutan, ms | Laju bingkai selama 620 ms pertama tiap aksi, fps |
|---|---|---|
| 360 px | 40, 96, 56, 48, 56, 40, 40 | 49, 56, 61, 60, 61, 60, 56 |
| 1440 px | 48, 112, 72, 40, 152, 72, 72 | 40, 49, 60, 58, 51, 61, 59 |

Pengujian ini memakai Chrome headless dengan mouse dan simulasi sentuhan. Sebelum penyesuaian tersebut, pembukaan pertama pernah memakan waktu 2.952 ms di simulasi ponsel. Uji terakhir tidak mengulang jeda itu. Laju bingkai merupakan estimasi interval requestAnimationFrame. Zoom pembuka belum mencapai 60 fps di desktop. INP lapangan, perangkat fisik kelas menengah dan pembaca layar belum diukur.

TBT adalah total waktu pemblokiran saat halaman dimuat. Angka Lighthouse bervariasi antarpengukuran. Pada pengujian sebelum penyesuaian terakhir Lighthouse mencatat tugas panjang 682 ms di mobile dan 985 ms di desktop tanpa sumber yang dapat diidentifikasi. Tidak ada bukti bahwa perubahan kontak memicu perbedaan ini. Laporan JSON tersedia secara lokal di tools/macbook-before-*, tools/macbook-key-*, tools/macbook-final-* dan tools/macbook-release-*.

## Data yang masih diperlukan

- Gambar sampul dan galeri untuk template live report serta perlengkapan acara GDGoC.
- Izin penayangan karya organisasi dan bukti Instagram Insights.
- File logo resmi jika bentuk huruf harus identik dengan logo perusahaan.
