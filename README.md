# Portofolio Julia Rahma Utami

Situs ini memakai Next.js dengan ekspor statis. Aplikasi Catatan memakai endpoint `/api/notes`. Foto, CV, data karya, dan antarmuka perangkat tetap disajikan dari hasil build. [Panduan interaksi dan hasil pengujian](ROOM-REPORT.md) serta [inventaris aset](ASSETS-after.md) tersedia di repositori ini.

## Menjalankan di komputer

Gunakan pnpm dan Node.js 22.17 atau lebih baru. Jalankan `pnpm install` lalu `pnpm dev`. Buka [pratinjau lokal](http://127.0.0.1:3000). Jika server lama masih menjalankan `next dev` secara langsung, jalankan ulang melalui `pnpm dev` agar endpoint Catatan ikut aktif.

Server pengembangan membaca dua nilai dari `.env.local`. Di komputer baru, tentukan `NOTES_ACCESS_CODE` untuk kode editor dan `NOTES_SESSION_SECRET` untuk rahasia sesi acak. Untuk membuat nilai rahasia, jalankan `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` di terminal pribadi. Gunakan nilai berbeda untuk lokal dan produksi. Jangan menambahkan awalan `NEXT_PUBLIC_`. Mulai ulang server setelah nilai berganti.

Toolbar Catatan menyediakan tebal, miring, garis bawah, sorot kuning, daftar tugas dan poin. Pilih **Aa** untuk mengatur gaya paragraf, penomoran, coretan, dan warna sorotan. Untuk menandai tugas saat mengedit, klik lingkarannya atau tekan Cmd/Ctrl+Enter di baris tugas. Tekan Simpan agar statusnya juga terlihat oleh pengunjung. Gunakan Cmd/Ctrl+B, I, atau U untuk tebal, miring, dan garis bawah. Teks yang ditempel masuk tanpa gaya dari sumber. Simpan dengan tombol Simpan atau Cmd/Ctrl+S.

Setiap catatan tersimpan sebagai satu baris JSON di `.notes/notes.txt` dengan teks, ID, waktu pembaruan dan data format opsional. Server memeriksa panjang setiap bagian dan jenis format. Catatan lama tetap dapat dibaca tanpa migrasi. Berkas ini dibuat saat menyimpan untuk pertama kali. Folder tersebut dan konfigurasi lokal diabaikan oleh Git. Catatan di komputer ini terpisah dari catatan produksi.

Catatan baru memakai akses **Privat**. Masuk dengan kode editor untuk membaca dan mengubahnya. Untuk menerbitkan catatan, pilih **Publik** lalu **Terbitkan**. Untuk menariknya, buka **Edit**, pilih **Privat**, lalu **Simpan**. Catatan lama tanpa penanda akses tetap publik. Server memfilter respons sebelum mengirimkannya ke browser. Berkas teks tetap memuat isi catatan, jadi batasi akses ke berkas dan bucket R2. Siapa pun yang mengetahui kode dapat membaca dan mengubah seluruh catatan. Pilih ikon gembok terbuka untuk mengakhiri sesi. Masa berlaku sesi satu jam. Server memeriksa asal permintaan dan tanda tangan kuki, serta membatasi percobaan masuk. [Rujukan sesi OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

## Menyiapkan Cloudflare

Jalankan `pnpm build`. Hasil statis berada di `out/`. Untuk pratinjau lengkap, gunakan Wrangler lokal dengan `pnpm dlx wrangler dev --local --env-file .env.local`. Emulator menyimpan datanya sendiri, terpisah dari `.notes/notes.txt`.

Untuk produksi, siapkan bucket R2 privat bernama `portfolio-julia-notes` sesuai binding `NOTES` di `wrangler.jsonc`. Worker menulis satu objek `notes.txt` dan memeriksa versi saat menyimpan agar dua perubahan tidak saling menimpa. Lihat [binding R2](https://developers.cloudflare.com/workers/runtime-apis/bindings/r2/).

Atur `NOTES_ACCESS_CODE` dan `NOTES_SESSION_SECRET` sebagai [secret Worker](https://developers.cloudflare.com/workers/configuration/secrets/). Ganti kode sementara sebelum publikasi. Gunakan HTTPS dan pertahankan bucket privat. Publikasikan Worker bersama aset statis. Jika hanya folder `out/` yang disajikan, endpoint Catatan tidak tersedia. Lihat [perutean Worker dan aset](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/).

## Verifikasi

```sh
pnpm lint
pnpm typecheck
pnpm test:notes
pnpm build
node --test scripts/export.test.mjs
```
