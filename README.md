# Bobo, situs pesan kamar

Situs untuk calon tamu di `pesan.bobohost.id`: cari hotel, lihat kamar dan harga, lalu isi pesanan. Hotel yang tampil nantinya adalah hotel pemakai [PMS](https://github.com/cupukeparat/PMS).

**Status: tampilan dengan data contoh.** Semua hotel, harga, dan sisa kamar dibuat di `src/data.ts`. Tidak ada pesanan atau data tamu yang dikirim ke mana pun. Selama `DEMO = true`, setiap halaman menampilkan keterangan itu dan mesin pencari diminta tidak mencatat situs ini.

## Menjalankan

Perlu Node.js 22.18+.

```sh
npm ci
npm run dev        # http://localhost:5175
npm test
npm run build      # hasil di dist/
```

## Memasang ke server

1. `npm ci && npm run build`.
2. Di Nginx, buat server HTTPS untuk `pesan.bobohost.id` dengan `root` ke folder `dist/`, lalu `include` berkas [`deploy/web.conf`](deploy/web.conf).

## Susunan kode

- `src/data.ts`: satu-satunya sumber data. Halaman memakai `search(stay)` dan `getHotel(slug, stay)`.
- `src/stay.ts`: tanggal, tamu, dan kamar, disimpan di alamat halaman supaya tautan bisa dibagikan.
- `src/list.tsx`, `src/hotel.tsx`, `src/checkout.tsx`: beranda dan hasil pencarian, detail hotel, pemesanan.
- `src/scene.tsx`: gambar pengganti foto, dipakai sampai hotel mengunggah fotonya sendiri.

Uang berupa bilangan bulat rupiah, sama dengan PMS. Malam pulang tidak dihitung.

## Sebelum menerima pesanan sungguhan

- PMS perlu API publik: daftar hotel yang dijual, ketersediaan dan harga, serta pembuatan reservasi yang mengunci stok. Harga di layar harus dihitung ulang oleh PMS saat memesan.
- PMS belum menyimpan foto, deskripsi, fasilitas hotel, dan aturan pembatalan.
- Cara pembayaran tamu belum diputuskan.
- Setelah itu: ganti isi `src/data.ts`, ubah `DEMO`, lalu hapus `noindex` di `index.html` dan `public/robots.txt`.
