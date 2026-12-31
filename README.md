# Bobo, situs pesan kamar

Situs untuk calon tamu di `pesan.bobohost.id`: cari hotel, lihat kamar dan harga, pesan, lalu buka atau batalkan pesanan. Semua datanya dari API publik [PMS](https://github.com/cupukeparat/PMS) (`/v1/public`). Hotel tampil setelah pemiliknya menyalakan penjualan di Hotelku, Pengaturan, Situs pesan.

## Menjalankan

Perlu Node.js 22.18+ dan API PMS yang berjalan di `localhost:3000`.

```sh
npm ci
npm run dev        # http://localhost:5175
npm test
npm run build      # hasil di dist/
npm run build:contoh   # hotel contoh, tanpa PMS
```

`build:contoh` dipakai selama belum ada hotel yang berjualan: hotel, harga, dan fotonya dari `src/demo.ts` dan `src/contoh/`, dengan pita "Contoh tampilan" di atas. Memesan di sana tidak mengirim apa pun. `npm run build` tidak membawa data itu.

## Memasang ke server

1. Pasang dulu versi PMS yang punya `/v1/public` (migrasi `004_listing.sql`), dengan `TRUST_PROXY=true`.
2. `npm ci && npm run build`.
3. Di Nginx, buat server HTTPS untuk `pesan.bobohost.id` dengan `root` ke folder `dist/`, lalu `include` berkas [`deploy/web.conf`](deploy/web.conf). Berkas itu juga meneruskan `/v1/public/` ke API.

## Susunan kode

- `src/data.ts`: satu-satunya penghubung ke API.
- `src/stay.ts`: tanggal, tamu, dan kamar, disimpan di alamat halaman supaya tautan bisa dibagikan.
- `src/list.tsx`, `src/hotel.tsx`, `src/checkout.tsx`, `src/booking.tsx`: pencarian, detail hotel, pemesanan, bukti pemesanan.

## Aturan penting

- Harga dihitung PMS, termasuk pajak. Situs mengirim total yang dilihat tamu; PMS menolak bila harganya sudah berubah.
- Peramban membuat kunci acak untuk tiap pesanan. Kunci itu mencegah pesanan ganda dan menjadi tautan bukti pemesanan, jadi jangan dicatat atau dikirim ke pihak lain.

## Foto

Foto beranda dan foto hotel contoh berlisensi CC BY 2.0, diambil dari dataset Open Images. Nama fotografer wajib tampil dan ada di `/kredit-foto`; foto baru perlu ditambahkan ke sana (`src/main.tsx` atau `src/contoh/kredit.json`).

## Batasan yang diketahui

- Pembayaran baru "bayar di hotel". VA dan QRIS menunggu payment gateway.
- Belum ada email atau WhatsApp otomatis ke tamu maupun hotel.
- Hanya hotel dengan mata uang rupiah.
- Mesin pencari masih diminta tidak mencatat situs ini. Setelah hotel pertama siap, hapus `noindex` di `index.html` dan `public/robots.txt`.
