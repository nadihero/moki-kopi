# Moki Kopi v2 (Next.js + MySQL)

## Menjalankan
Butuh Node.js 20.12+ dan MySQL 8.

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
docker compose up -d        # lewati jika sudah punya MySQL (lihat bawah)
npm run db:setup            # buat tabel + data awal (tunggu MySQL siap dulu)
npm run dev                 # http://localhost:3000
```

Login demo: `mokirahmat@gmail.com` / `password123` (ganti sebelum dipakai sungguhan).

Login admin: sesuai `ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env` (ganti sebelum `db:setup`).

## Upgrade dari v1
Salin `.env` lama, tambahkan `ADMIN_EMAIL` dan `ADMIN_PASSWORD`, lalu jalankan
`npm install` dan `npm run db:setup`. Data lama tetap ada.

## Panel admin (`/admin`)
- Ringkasan: pendapatan (dari pesanan selesai), jumlah pesanan, menu terlaris
- Pesanan: semua pesanan, tandai selesai / batalkan, refresh otomatis 15 detik
- Menu: tambah, edit, upload gambar, nonaktifkan, hapus
- Pengguna: buat akun kasir, lihat pengguna, dan ubah role

Akun kasir dibuat oleh owner dari panel admin. Tidak ada pendaftaran akun publik.

Gambar upload disimpan di folder `uploads/`. Ikutkan folder ini saat backup atau pindah server
(hosting serverless seperti Vercel tidak bisa menyimpannya).

MySQL tanpa Docker (XAMPP, Laragon, dll): buat database `moki_kopi`, lalu isi
`DB_USER` dan `DB_PASSWORD` di `.env` sesuai instalasi kamu.

Produksi: `npm run build && npm start`, di belakang HTTPS.

## Struktur
- `app/` halaman (Order, History, Settings, Login) dan API di `app/api/`
- `components/` komponen React
- `lib/` koneksi database, sesi login, validasi, harga
- `db/schema.sql` struktur tabel
- `public/assets/` gambar (masih placeholder, timpa dengan file asli bernama sama)

## API
| Method | URL | Fungsi |
| --- | --- | --- |
| POST | /api/auth/login, /logout | Login dan sesi |
| GET | /api/products | Daftar menu |
| GET, POST | /api/orders | Riwayat dan buat pesanan |
| PATCH | /api/orders/:id | Batalkan pesanan sendiri |
| GET, PATCH, PUT | /api/profile | Profil, ubah profil, ganti password |
| POST, PATCH, DELETE | /api/admin/products | Kelola menu (admin) |
| PATCH | /api/admin/orders/:id | Status pesanan (admin) |
| POST | /api/admin/users | Buat akun kasir (admin) |
| PATCH | /api/admin/users/:id | Ubah role (admin) |

## Yang belum ada
- Pembayaran
- Reset password lewat email
- Batas percobaan login (5 kali per email per 15 menit) disimpan di memori, jadi hanya berlaku
  untuk satu server.
