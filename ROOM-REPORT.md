# Ruang kerja Julia

## Sumber dan hak penggunaan

- Foto Julia, CV, sertifikat, dan semua contoh karya berasal dari berkas milik proyek. Informasi pribadi dan isi portofolio mengacu pada data di `content` dan `lib/site.ts`. Izin publikasi materi organisasi masih perlu dikonfirmasi Julia.
- Latar ruang dan wallpaper pegunungan dibuat dengan OpenAI ImageGen khusus untuk proyek ini. Pencahayaan sore, bayangan dan pantulan utama sudah ada di gambar. Latar ini merupakan interpretasi ruang kerja. Foto di papan dan judul buku dekoratif di latar tidak digunakan sebagai bukti karya Julia.
- Geometri, profil gerak, atlas material, dan shader dibuat khusus di repo ini tanpa model pihak ketiga. Jalankan `node scripts/export-room.mjs` untuk menulis ulang GLB dan KTX2 dari sumber prosedural. Meshopt mengompresi geometri. Tekstur KTX2 memakai RGBA8 linear, dengan dua kanal normal, kekasaran dan kadar metalik. Tidak ada dekompresi Basis di klien.
- Cormorant Garamond dan Inter menggunakan SIL Open Font License 1.1. Lisensi tersimpan di `app/cormorant-OFL.txt` dan `app/inter-OFL.txt`. Versi monitor adalah subset dari kedua font untuk nama dan peran Julia. Jika teks pada monitor berubah, buat ulang subset dengan FontTools pada bobot 500 dan 400.
- Tidak ada audio, pelacak atau layanan baru. Tidak ada perubahan domain atau deployment.

## Cara kerja

Latar dilihat dari dua komposisi kamera tetap, lanskap dan potret. Model menggunakan proyeksi tekstur poster ke geometri dengan kedalaman yang berbeda. WebGL menggerakkan kain, uap dari cangkir, dan daun serta menambah respons material dan perubahan cahaya. Saat mendekat, kamera WebGL bergerak sedikit pada sumbu Z dan perbesaran kompositor mengarahkan tampilan ke pilihan pengunjung. Desain ini membatasi sudut kamera. Area belakang benda dan sisi lain kamar belum dimodelkan.

Poster tampil terlebih dahulu. Modul 3D menyusul dan bisa gagal tanpa menghilangkan tautan. Renderer WebGL mengurangi frekuensi gambar saat kamera diam dan menghentikan gerak sekitar selama dialog terbuka. Preferensi gerakan terbatas meniadakan gerak dekoratif dan mempersingkat transisi.

Monitor langsung menampilkan wallpaper, jam WIB, dan enam folder. Pilih folder untuk membuka kategori tertentu atau pilih layar dan keyboard di meja untuk melihat seluruh desktop. Buku memuat satu halaman Tentang Julia dengan sampul lipat. Foto di buku dan panel pendidikan dapat diperbesar. Papan foto menampilkan pekerjaan tiap organisasi. Toga membuka foto wisuda, piala menampilkan pencapaian, pensil membuka daftar keahlian, dan rak buku membuka arsip sertifikasi. Map membuka lembar CV yang tertaut ke PDF. Telepon menyediakan tautan email dan WhatsApp. Lampu mengganti pencahayaan. Sentuh tanaman di jendela untuk menerbangkan kupu-kupu ke monitor. Sentuh kembali untuk memulangkannya. Jejak terbang dan kepakan sayap dibuat dengan Web Animations API, SVG, dan CSS. Semua objek utama dapat dicapai langsung dengan Tab dan Enter. Menu hamburger sudah dihapus.

## Aset

[Inventaris awal](ASSETS-before.md) dan [inventaris akhir](ASSETS-after.md) mencatat ukuran dan referensi tiap berkas. Hanya lima SVG bawaan yang dihapus dari public, yaitu file.svg, globe.svg, next.svg, vercel.svg, dan window.svg. Pada revisi ini, satu wallpaper senja ditambahkan (15.996 byte) dan tidak ada aset yang dihapus. Inventaris akhir berisi 203 berkas, dengan 129 tanpa referensi langsung dan 62 di atas 500 kB. Kelompok tersebut saling tumpang tindih. Aset mentah tetap tersimpan di public dan dapat diakses jika direktori itu diterbitkan. Pastikan izin akses sebelum deployment.

## Pengujian produksi lokal sebelum revisi buku dan monitor

Lighthouse 12.8.2 menguji beranda di Chrome headless dengan profil mobile dan desktop. Baseline memakai build produksi terakhir yang masih berjalan sebelum pengerjaan ulang, dengan ID `Jp6YStbjW5L_rhq_UUROT`. Versi peralihan saat audit belum dapat dibangun. Berkas lokal ada di `tools/before-{mobile,desktop}.json` dan `tools/final-{mobile,desktop}.json`. Folder tools diabaikan Git.

| Profil | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | Transfer |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobile awal | 71 | 100 | 96 | 100 | 3,77 dtk | 0 | 723 ms | 479 kB |
| Mobile akhir | 96 | 100 | 100 | 100 | 2,60 dtk | 0 | 132 ms | 274 kB |
| Desktop awal | 97 | 100 | 96 | 100 | 0,82 dtk | 0 | 137 ms | 509 kB |
| Desktop akhir | 100 | 100 | 100 | 100 | 0,69 dtk | 0 | 0 ms | 458 kB |

Pada simulasi mobile, LCP melewati sasaran 2,5 detik sekitar 0,10 detik. Lighthouse menandai waktu render heading, CSS yang menunda render, dan JavaScript yang belum digunakan pada tampilan pertama. Hasil bervariasi antarpengukuran. Versi sebelum penyesuaian terakhir pada indikator sentuh mencatat Performance 97 dan LCP 2,53 detik. Tabel ini mencatat kondisi sebelum revisi animasi.

- `pnpm lint`, `pnpm typecheck`, dan `pnpm build` lulus.
- Empat viewport Chrome diuji pada 360 × 800, 768 × 1024, 1024 × 768, dan 1440 × 900. Sembilan objek, pintasan keyboard di meja, dan menu diuji dengan klik atau ketuk. Penutupan diuji bergantian melalui Esc, klik luar, dan tombol tutup. Fokus kembali ke pemicu.
- Pengujian juga mencakup navigasi dengan keyboard, lampu, jeda gerakan, semua filter, halaman buku, penghargaan, keahlian, pengalaman, galeri, klik berturut-turut, preferensi pengurangan gerak dan fallback tanpa WebGL.
- Sebanyak 14 halaman karya diperiksa pada keempat lebar layar. Dua proyek belum memiliki galeri, yaitu template live report dan brosur serta perlengkapan event lanyard dan ID card. Ketiga PDF sertifikasi dan satu PDF CV merespons dengan tipe PDF. Open Graph, sitemap, dan robots merespons HTTP 200.
- Angka Accessibility adalah hasil audit otomatis. Pembaca layar fisik dan pengguna dengan teknologi bantu belum dilibatkan.
- Chrome headless dengan SwiftShader mencatat rata-rata 60,0 callback requestAnimationFrame per detik di 1440 px dan 58,4 di 360 px selama membuka buku, membalik halaman, dan menutupnya. Jeda terpanjang masing-masing 17,3 ms dan 66,6 ms. Durasi Event Timing tertinggi dalam sampel itu 40 ms. Ini hanya hasil pengujian lokal. INP lapangan dan laju gambar pada ponsel kelas menengah belum terukur.
- Tidak ada error konsol atau halaman dalam rangkaian tes. Hallmark melaporkan 0 FAIL, 0 REFLEX dan 3 WARN. Peringatan mencakup identitas elemen lama yang berganti, perbedaan port antara pratinjau dan produksi, serta tanda kutip atribut JSX pada preload. Perubahan kontrol lama didokumentasikan di `app/globals.css`.

## Hal yang perlu dikonfirmasi sebelum publikasi

Julia masih perlu mengonfirmasi izin penggunaan karya organisasi, melengkapi gambar dua proyek dan bukti Instagram Insights, serta memeriksa teks profil dan domain yang sudah ada. Tidak ada data pencapaian atau tautan sosial baru yang ditambahkan.
