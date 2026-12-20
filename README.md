# Urban' Attire — E-Commerce Fashion

Aplikasi e-commerce fashion berbasis React + TypeScript dengan storefront untuk pembeli dan dashboard untuk penjual. Frontend dibangun dengan Vite dan Tailwind CSS v4, sedangkan backend menggunakan Express dan libSQL/SQLite yang dapat dijalankan lokal maupun di Vercel dengan Turso.

## Fitur

### Storefront
- Landing page dengan hero slider, promo strip, produk trending, sale, dan kategori.
- Halaman katalog **Clotches** dan **Shoes**.
- Pencarian produk dengan riwayat pencarian dan halaman hasil pencarian.
- Detail produk dengan galeri gambar, pilihan varian/warna, dan ulasan.
- Keranjang belanja dengan pilihan item, kontrol jumlah, dan ringkasan harga.
- Checkout dengan alur alamat, pengiriman, dan pembuatan order.
- Autentikasi login/register menggunakan JWT.
- Area akun pembeli: ringkasan, pesanan, alamat, voucher, wishlist, dan keamanan profil.

### Dashboard Penjual
- Statistik singkat toko dan produk.
- Manajemen produk: tambah/edit produk, kategori, varian, warna, dan gambar.
- Detail produk dan pengaturan toko.

### Tampilan
- Layout responsif untuk mobile, tablet, dan desktop.
- Menggunakan `react-slick` untuk slider, `react-icons` untuk ikon, dan `react-hot-toast` untuk notifikasi.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS v4, React Router DOM |
| Backend | Express 5, JWT, bcryptjs |
| Database | SQLite lokal (`local.db`) / Turso (libSQL) untuk produksi |
| Deployment | Vercel (frontend statis + serverless function di `api/index.ts`) |
| Lainnya | react-slick, react-icons, react-hot-toast, axios |

## Struktur Proyek

```text
.
├── api/
│   └── index.ts              # Entry point Vercel Serverless Function
├── server/
│   ├── app.ts                # Express app, auth, REST, dan storage route
│   ├── db.ts                 # Koneksi libSQL + inisialisasi tabel
│   ├── index.ts              # Server lokal
│   ├── migrate.ts            # Migrasi SQLite lokal ke Turso
│   ├── seedAllLocalAssets.ts # Seed produk dari aset lokal
│   └── seedLocal.ts
├── src/
│   ├── assets/               # Gambar dan aset statis
│   ├── components/           # Komponen landing page dan dashboard
│   ├── context/              # Context (termasuk CartContext)
│   ├── hooks/                # Custom hooks
│   ├── layout/               # Layout halaman
│   ├── libs/supabase.ts      # Compatibility shim menuju REST API
│   ├── pages/                # Halaman landing, auth, dashboard, akun
│   ├── types/                # Definisi tipe TypeScript
│   └── utils/                # Helper produk, pencarian, order, dll.
├── vite.config.ts            # Konfigurasi Vite + proxy API + copy aset gambar
├── vercel.json               # Rewrite SPA dan API
└── package.json
```

## Kebutuhan

- Node.js **20.19+** atau **22.12+** (disarankan Node 22)
- npm
- Database SQLite lokal bernama `local.db` untuk pengembangan offline, atau akun Turso untuk database remote

## Environment Variables

Buat file `.env` di root proyek:

```env
# URL frontend
VITE_SITE_URL=http://localhost:5173

# Database lokal
TURSO_DATABASE_URL=file:local.db

# Atau database Turso untuk remote/produksi:
# TURSO_DATABASE_URL=libsql://nama-database-akun.turso.io
# TURSO_AUTH_TOKEN=token-turso

# Secret untuk JWT (wajib diisi di produksi)
JWT_SECRET=ganti-dengan-secret-acak-panjang

# Opsional: lokasi file SQLite sumber migrasi
# LOCAL_DB_PATH=local.db
```

Penjelasan:

- `TURSO_DATABASE_URL`: untuk lokal bisa memakai `file:local.db`; untuk Turso gunakan `libsql://...` atau `https://...`.
- `TURSO_AUTH_TOKEN`: token akses Turso. Wajib untuk database remote.
- `JWT_SECRET`: kunci penandatangan token JWT.
- `VITE_SITE_URL`: URL aplikasi frontend.
- `LOCAL_DB_PATH`: hanya dipakai oleh script migrasi; default `local.db`.

> File `.env` dan `local.db` sudah diabaikan oleh Git. Jangan commit kredensial Turso atau JWT secret.

Di backend, koneksi database diatur otomatis di `server/db.ts`:
- URL remote (`libsql://`, `https://`) memakai `@libsql/client/web` agar aman di Vercel serverless.
- URL `file:` memakai client Node/SQLite yang hanya dimuat saat lokal.
- Jika berjalan di Vercel tanpa `TURSO_DATABASE_URL`, request akan menghasilkan error yang menjelaskan bahwa env Turso belum diset.

## Instalasi

```bash
npm install
```

## Menjalankan Secara Lokal

### 1. Siapkan database lokal (opsional)

Jika belum punya `local.db`, isi `.env` dengan `TURSO_DATABASE_URL=file:local.db`, lalu jalankan seed:

```bash
npx tsx server/seedAllLocalAssets.ts
```

Script ini membuat tabel dan mengisi data produk contoh dari aset lokal. Setelah itu kamu bisa mengganti `.env` ke koneksi Turso jika ingin memakai database remote.

### 2. Jalankan backend

Backend berjalan di port `3001`:

```bash
npm run dev-server
```

### 3. Jalankan frontend

Di terminal terpisah:

```bash
npm run dev
```

Vite akan berjalan di `http://localhost:5173` dan mem-proxy request `/api` ke `http://localhost:3001`.

### Akun Demo

Seed lokal membuat akun penjual:

```text
Email    : merchant@example.com
Password : password123
```

## Scripts

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan frontend Vite |
| `npm run dev-server` | Menjalankan backend Express dengan `tsx watch` di port 3001 |
| `npm run migrate:turso` | Migrasi data dari `local.db` ke Turso |
| `npm run build` | Type-check TypeScript lalu build production ke folder `dist` |
| `npm run lint` | Menjalankan ESLint |
| `npm run preview` | Preview hasil build Vite |

## Migrasi SQLite ke Turso

Script migrasi menyalin tabel dari database SQLite lokal (`local.db`) ke database Turso target menggunakan mode upsert.

1. Isi `.env` dengan URL dan token Turso target:

```env
TURSO_DATABASE_URL=libsql://nama-database-akun.turso.io
TURSO_AUTH_TOKEN=token-turso
```

2. Pastikan `local.db` ada di root proyek (atau atur `LOCAL_DB_PATH`).

3. Jalankan migrasi:

```bash
npm run migrate:turso
```

Untuk mengosongkan data target terlebih dahulu sebelum migrasi:

```bash
npm run migrate:turso -- --fresh
```

Catatan:
- Script akan membuat tabel yang belum ada di target melalui `initDb()`.
- Tabel yang tidak ada di target akan dilewati dengan peringatan.
- Kolom yang tidak ada di target juga dilewati.
- Data yang sudah ada di-upsert berdasarkan primary key.
- Jika URL atau token belum diset, script akan berhenti dengan pesan error.

## Gambar Produk

- Data produk di database menyimpan **URL/path gambar** di kolom `product_images.image_url`, bukan file biner.
- Data seed dan hasil migrasi menggunakan path `/src/assets/image/...`.
- Vite secara otomatis menyalin folder `src/assets/image` ke `dist/src/assets/image` saat build melalui plugin `copyDbImageAssets()` di `vite.config.ts`, sehingga path tersebut tetap dapat diakses di production.
- Gambar yang diunggah dari dashboard disimpan sebagai base64 di tabel `files` dan disajikan melalui route `/api/storage/:bucket/:path`.

## Deployment ke Vercel

1. Push repository ke GitHub.
2. Import repository di Vercel dan pilih framework **Vite**.
3. Gunakan konfigurasi build:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Tambahkan Environment Variables di Vercel (pilih tipe **Secret** untuk kredensial, environment **Production**):
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `JWT_SECRET`
   - `VITE_SITE_URL` (opsional, isi URL production)
5. Pastikan file `api/index.ts`, folder `server/`, `vercel.json`, dan `vite.config.ts` ikut ter-commit.
6. Redeploy setelah menambah atau mengubah environment variable.

Routing Vercel diatur di `vercel.json`:
- `/api/*` diteruskan ke `api/index.ts`.
- Path lain diarahkan ke `index.html` untuk mendukung SPA.

> Jangan gunakan `local.db` sebagai database produksi. Filesystem Vercel serverless bersifat sementara/ephemeral, sehingga data harus disimpan di Turso.

## Daftar Route Frontend

| Path | Halaman |
| --- | --- |
| `/` | Home / landing page |
| `/Clotches` | Katalog pakaian |
| `/Shoes` | Katalog sepatu |
| `/search` | Hasil pencarian |
| `/Details/:id` | Detail produk |
| `/Cart` | Keranjang |
| `/checkout` | Checkout |
| `/login` | Login |
| `/register` | Registrasi |
| `/create-shop` | Membuat toko |
| `/Beranda` | Akun pembeli |
| `/dashboard` | Dashboard penjual |
| `/product` | Manajemen produk |
| `/products/details/:id` | Detail produk (dashboard) |
| `/settings` | Pengaturan toko |

## API Ringkas

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Registrasi pengguna |
| `POST` | `/api/auth/login` | Login dan mengembalikan token JWT |
| `GET` | `/api/auth/me` | Data pengguna dari token |
| `ALL` | `/api/rest/:table` | Query REST generik ke tabel database |
| `POST` | `/api/storage` | Upload file (base64) ke tabel `files` |
| `GET` | `/api/storage/:bucket/:path` | Mengambil file dari tabel `files` |

Contoh pengecekan API:

```bash
curl "http://localhost:3001/api/rest/products?select=id,name&limit=1"
```

## Troubleshooting

- **Port 3001 sudah dipakai**: hentikan proses backend lain sebelum `npm run dev-server`.
- **API tidak terhubung di lokal**: pastikan backend sudah berjalan dan request diarahkan ke port `3001` melalui proxy Vite.
- **Gambar produk tidak muncul di Vercel**: pastikan build terbaru menjalankan `vite.config.ts` dan folder `dist/src/assets/image` ikut ter-deploy, lalu hard refresh browser.
- **Deployment gagal dengan error import TypeScript (`TS2835`)**: import relatif di file server harus memakai ekstensi `.js` (contoh `./db.js`), karena Vercel menggunakan mode ESM/NodeNext.
- **`FUNCTION_INVOCATION_FAILED` di Vercel**: pastikan `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, dan `JWT_SECRET` sudah diset di Production, lalu redeploy dan cek Runtime Logs function `/api/index`.
- **Data tidak muncul setelah menambah env di Vercel**: environment variable baru aktif setelah redeploy.
