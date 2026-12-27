# FlipPlay

FlipPlay adalah aplikasi katalog film dan anime dengan API Laravel, autentikasi JWT, dan antarmuka frontend yang disajikan oleh Laravel. Pengguna dapat melihat katalog dan mengelola akun; creator dapat menambahkan konten beserta cover dan menghapus konten.

## Persyaratan

- PHP 8.2 atau lebih baru beserta ekstensi Laravel yang dibutuhkan
- Composer
- Node.js dan npm

## Menjalankan aplikasi

Jalankan perintah berikut dari folder project:

```bash
composer install
```

Buat `.env` dari `.env.example` (PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`), lalu buat key aplikasi dan JWT:

```bash
php artisan key:generate
php artisan jwt:secret
```

Pastikan `.env` memakai SQLite (`DB_CONNECTION=sqlite`) dan file `database/database.sqlite` tersedia. Buat file kosong tersebut jika belum ada, kemudian siapkan database, data demo beserta cover lokal, dan URL file publik:

```bash
php artisan migrate --seed
php artisan storage:link
npm install
npm run build
php artisan serve
```

Buka `http://127.0.0.1:8000`. `APP_URL` harus mengikuti URL tersebut sebelum menjalankan seeder agar URL cover yang dihasilkan benar. Untuk pengembangan frontend gunakan `npm run dev` di terminal terpisah; `VITE_API_BASE_URL` mengatur base URL API dan default-nya origin halaman saat ini ditambah `/api`. Jika API berjalan di host/port berbeda, atur `APP_URL` dan `VITE_API_BASE_URL` sesuai URL API lalu jalankan ulang seeder/Vite. Pastikan konfigurasi CORS backend mengizinkan origin frontend bila keduanya berbeda.

### Akun demo

Seeder membuat akun demo berikut. Jalankan `php artisan migrate --seed` untuk menyiapkannya.

| Role | Email | Password |
|---|---|---|
| user | `yudhistira@gmail.com` | `password123` |
| creator | `creator@flipplay.com` | `creator123` |

Registrasi dari halaman `/register` selalu menghasilkan role `user`. Menu Creator Studio hanya muncul untuk role `creator`; halaman `/creator` memeriksa sesi dan role, sedangkan API tetap menjadi otoritas akses. Token JWT dan profil disimpan di `localStorage`; logout memanggil endpoint logout lalu menghapus data sesi.

## Frontend

- `/` menampilkan katalog dari `GET /api/media`.
- `/register` dan `/login` menyediakan formulir autentikasi dan menampilkan error validasi per field.
- `/creator` menyediakan form konten dengan upload cover `FormData`, daftar konten, dan aksi hapus.
- Respons `401` menghapus sesi dan mengarahkan ke login dengan pesan sesi berakhir. Respons `403` ditampilkan sebagai pesan akses ditolak, bukan halaman error.

## Dokumentasi endpoint API

Semua endpoint diawali `/api`. Endpoint protected menggunakan header `Authorization: Bearer <JWT>`. Respons validasi Laravel memakai status `422` dan objek `errors` per field. Role yang disebut sebagai `creator` hanya dapat dipenuhi oleh akun creator.

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/auth/register` | Tidak | Publik | Registrasi akun user (`name`, `email`, `password`, `password_confirmation`). |
| POST | `/auth/login` | Tidak | Publik | Login; mengembalikan `access_token`, masa berlaku, dan profil user. |
| GET | `/auth/me` | JWT | User/creator | Mendapatkan profil sesi aktif. |
| POST | `/auth/logout` | JWT | User/creator | Membatalkan token sesi aktif. |
| GET | `/media` | Tidak | Publik | Daftar katalog; dapat menerima query `search`. |
| GET | `/media/{media}` | Tidak | Publik | Detail konten. |
| POST | `/creator/media` | JWT | Creator | Membuat konten. Terima `title`, `type` (`Anime`/`Film`), `genre`, `year`, dan `thumbnail` opsional melalui `multipart/form-data`. |
| PUT/PATCH | `/creator/media/{media}` | JWT | Creator | Memperbarui konten; `thumbnail` opsional. |
| DELETE | `/creator/media/{media}` | JWT | Creator | Menghapus konten beserta file thumbnail lokalnya. |
| GET | `/my/collection` | JWT | User/creator | Melihat koleksi pribadi. |
| POST | `/my/collection` | JWT | User/creator | Menambahkan media ke koleksi. Kirim `media_id`. |
| DELETE | `/my/collection/{media}` | JWT | User/creator | Menghapus media dari koleksi pribadi. |

File cover yang valid berupa JPG, JPEG, PNG, atau WebP dengan ukuran maksimal 2 MB. URL file dikembalikan pada properti `thumbnail` dan membutuhkan `php artisan storage:link` agar dapat diakses.

## Pengujian API

Impor [Postman Collection](./postman/FlipPlay.postman_collection.json) ke Postman. Atur variabel collection `baseUrl` (default `http://127.0.0.1:8000/api`). Request login otomatis menyimpan `access_token` ke variabel `token`, yang digunakan sebagai Bearer token di request protected.

Jalankan test backend dan build frontend:

```bash
php artisan test
npm run build
```
