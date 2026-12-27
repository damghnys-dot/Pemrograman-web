# FlipPlay

FlipPlay adalah aplikasi katalog **film dan anime** berbasis Laravel. Aplikasi ini menyediakan katalog publik, autentikasi JWT, koleksi pribadi, pencarian, serta dashboard Creator untuk mengelola konten dan thumbnail.

## Fitur Utama

- Menjelajahi katalog film dan anime
- Mencari konten berdasarkan judul
- Registrasi dan login akun
- Menyimpan serta menghapus media dari koleksi pribadi
- Membuat, memperbarui, dan menghapus konten sebagai creator
- Upload thumbnail dalam format JPG, JPEG, PNG, atau WebP
- Respons API JSON yang konsisten dengan validasi per field
- Perawatan sesi dan penanganan status `401`/`403` di frontend

## Cara Menggunakan Fitur

### Jelajahi dan cari katalog

1. Buka `http://127.0.0.1:8000/`.
2. Sistem menampilkan semua media yang diambil dari `GET /api/media`.
3. Untuk pencarian melalui API, gunakan `GET /api/media?search=judul`.

### Registrasi dan login

1. Buka `/register` untuk membuat akun baru.
2. Isi nama, email, password, dan konfirmasi password.
3. Setelah berhasil, buka `/login` lalu masuk menggunakan email dan password.
4. Sistem menyimpan token JWT dan profil akun di `localStorage` browser.

### Kelola koleksi pribadi

1. Login menggunakan akun user atau creator.
2. Kirim permintaan `POST /api/my/collection` dengan body JSON `{"media_id": 1}` untuk menambahkan media.
3. Gunakan `GET /api/my/collection` untuk melihat seluruh media yang tersimpan.
4. Gunakan `DELETE /api/my/collection/{media}` untuk menghapus media dari koleksi.

### Kelola konten sebagai creator

1. Login menggunakan akun creator pada tabel akun demo.
2. Buka `/creator` untuk masuk ke Creator Studio.
3. Isi judul, tipe, genre, tahun, dan thumbnail pada formulir untuk menambah konten.
4. Media yang sudah dibuat dapat diperbarui atau dihapus melalui API creator.
5. Akun dengan role `user` tidak dapat mengakses operasi pengelolaan konten karena dilindungi role `creator`.

## Teknologi

| Area | Teknologi |
|---|---|
| Backend | Laravel 12, PHP 8.2+ |
| Autentikasi | JWT (`php-open-source-saver/jwt-auth`) |
| Database | SQLite |
| Frontend | JavaScript, HTML, Tailwind CSS 4, Vite |
| Pengujian API | Postman Collection |
| Pengujian backend | PHPUnit |

## Struktur Singkat

```text
app/                 Controller, model, request, dan resource
database/            Migrasi dan seeder
postman/             Koleksi Postman FlipPlay
public/images/       Cover media bawaan
resources/js/        Logika frontend vanilla JavaScript
resources/views/     Blade shell aplikasi
routes/api.php       Endpoint REST API
routes/web.php       Routing halaman SPA
```

## Persyaratan

Pastikan perangkat telah memiliki:

- PHP 8.2 atau lebih baru beserta ekstensi yang dibutuhkan Laravel
- Composer
- Node.js 18+ dan npm
- SQLite

## Instalasi dan Menjalankan

### 1. Masuk ke folder proyek

```powershell
cd "D:\Document\Tugas\demo\Pemrograman-web"
```

### 2. Install dependency backend dan frontend

```powershell
composer install
npm install
```

### 3. Siapkan environment

```powershell
Copy-Item .env.example .env
php artisan key:generate
php artisan jwt:secret
```

Pastikan konfigurasi database pada `.env` menggunakan SQLite:

```dotenv
DB_CONNECTION=sqlite
APP_URL=http://127.0.0.1:8000
VITE_API_BASE_URL=
```

Buat file database SQLite jika belum tersedia:

```powershell
New-Item -ItemType File -Path database/database.sqlite -Force
```

### 4. Migrasi, seeding, dan link storage

```powershell
php artisan migrate:fresh --seed
php artisan storage:link
npm run build
```

### 5. Jalankan aplikasi

Buka dua terminal:

```powershell
# Terminal 1: Laravel
php artisan serve
```

```powershell
# Terminal 2: Vite saat pengembangan frontend
npm run dev
```

Buka `http://127.0.0.1:8000`.

> Jalankan `migrate:fresh --seed` hanya pada database development karena perintah tersebut menghapus seluruh data lalu mengisi ulang data demo.

## Akun Demo

Seeder menyediakan akun berikut:

| Role | Email | Password |
|---|---|---|
| User | `yudhistira@gmail.com` | `password123` |
| Creator | `creator@flipplay.com` | `creator123` |

- Registrasi halaman publik selalu membuat akun dengan role `user`.
- Menu **Creator Studio** hanya tersedia untuk akun dengan role `creator`.
- Endpoint creator tetap dilindungi oleh middleware autentikasi dan validasi role di backend.
- Token JWT dan profil disimpan pada `localStorage` browser.

## Halaman Frontend

| Halaman | Keterangan |
|---|---|
| `/` | Katalog media publik |
| `/login` | Login akun |
| `/register` | Registrasi akun baru |
| `/creator` | Dashboard creator untuk menambah dan menghapus media |

Frontend secara otomatis menggunakan API pada `<origin-saat-ini>/api`. Untuk API pada host atau port berbeda, atur `VITE_API_BASE_URL` pada `.env` dan jalankan ulang Vite.

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

## Dokumentasi API

Seluruh endpoint berada di bawah `/api`. Endpoint yang dilindungi memerlukan header:

```http
Authorization: Bearer <JWT>
Accept: application/json
```

### Autentikasi

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `POST` | `/auth/register` | Tidak | Membuat akun user |
| `POST` | `/auth/login` | Tidak | Mengembalikan JWT dan profil user |
| `GET` | `/auth/me` | JWT | Mendapatkan profil aktif |
| `POST` | `/auth/logout` | JWT | Membatalkan token aktif |

### Media

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `GET` | `/media` | Tidak | Mengambil katalog; mendukung query `?search=naruto` |
| `GET` | `/media/{media}` | Tidak | Mendapatkan detail satu media |
| `POST` | `/creator/media` | Creator | Menambah media |
| `PUT` / `PATCH` | `/creator/media/{media}` | Creator | Memperbarui media |
| `DELETE` | `/creator/media/{media}` | Creator | Menghapus media beserta thumbnail |

Body pembuatan atau pembaruan media dapat menggunakan `multipart/form-data`:

```text
title       string  Wajib
type        string  Anime atau Film
genre       string  Wajib
year        number  Wajib
thumbnail   file    JPG, JPEG, PNG, atau WebP, maksimal 2 MB
```

### Koleksi

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `GET` | `/my/collection` | JWT | Melihat koleksi pribadi |
| `POST` | `/my/collection` | JWT | Menambah media dengan body `{"media_id": 1}` |
| `DELETE` | `/my/collection/{media}` | JWT | Menghapus media dari koleksi |

## Pengujian API dengan Postman

1. Impor [FlipPlay.postman_collection.json](./postman/FlipPlay.postman_collection.json).
2. Pastikan variabel `baseUrl` bernilai `http://127.0.0.1:8000/api`.
3. Jalankan request **Login** untuk menyimpan JWT ke variabel `token`.
4. Gunakan request protected yang secara otomatis memakai Bearer token.

## Menjalankan Pengujian

```powershell
php artisan test
npm run build
```

## Troubleshooting

### Database tidak tersedia

Pastikan file SQLite ada dan konfigurasi `.env` benar:

```powershell
New-Item -ItemType File -Path database/database.sqlite -Force
php artisan migrate:fresh --seed
```

### Cover upload tidak dapat dibuka

```powershell
php artisan storage:link
```

Cover yang diupload disimpan pada `storage/app/public/thumbnails`.

### Perubahan frontend tidak tampil

Pastikan Vite berjalan atau bangun ulang aset:

```powershell
npm run dev
# atau
npm run build
```

### API dan frontend berbeda origin

Atur `VITE_API_BASE_URL` agar sesuai dengan alamat API, lalu jalankan ulang Vite. Pastikan `APP_URL` dan URL CORS backend mengarah ke origin yang digunakan.
