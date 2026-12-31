# CaseFlow – Case Monitoring & History Management System

Aplikasi manajemen perkara dan monitoring tahapan penyelesaian sengketa untuk studi kasus seleksi Staff IT **LAPS SJK** (Lembaga Alternatif Penyelesaian Sengketa Sektor Jasa Keuangan).

## Ringkasan

CaseFlow mengelola data perkara, memvalidasi perubahan tahapan secara berurutan, mencatat **history otomatis** setiap perubahan status, dan menyediakan **halaman publik** untuk transparansi riwayat yang ditandai publik.

## Tech stack

| Lapisan | Teknologi | Versi (proyek) |
|--------|-----------|----------------|
| Backend | Laravel | ^13.50 |
| Runtime | PHP | ^8.5 |
| Database | SQLite / MySQL 8 | SQLite dev, MySQL produksi |
| ORM | Eloquent | Laravel default |
| Auth | Laravel Fortify | ^1.45 |
| Frontend | React | ^19.2 |
| SPA | Inertia.js | ^3.x |
| Bahasa UI | TypeScript | ^5.7 |
| Styling | Tailwind CSS | ^4.x |
| Komponen | Shadcn UI (Radix) | sesuai starter kit |
| Ikon | Lucide React | ^0.475 |
| Build | Vite (vite-plus) | 8.4.x |
| Test | PHPUnit | ^12.5 |

## Persyaratan sistem

- PHP 8.5 atau lebih baru dengan ekstensi: `pdo`, `openssl`, `mbstring`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`
- Composer 2.x
- Node.js LTS & npm
- MySQL 8 (opsional; default development memakai SQLite)

## Instalasi

```bash
composer install
cp .env.example .env   # jika belum ada
php artisan key:generate
```

### Konfigurasi `.env`

**Default proyek: MySQL 8 (Laragon).** Lihat panduan lengkap: [docs/database/mysql-laragon.md](docs/database/mysql-laragon.md).

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laps_sjk_caseflow
DB_USERNAME=root
DB_PASSWORD=
```

Buat database (Laragon, dari folder `bin\mysql\...\bin` jika `mysql` belum di PATH):

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS laps_sjk_caseflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Alternatif SQLite:

```env
DB_CONNECTION=sqlite
```

### Database

```bash
php artisan migrate --seed
```

Seeder `CaseFlowSeeder` membuat 2 akun demo dan 15 perkara beserta history.

### Menjalankan aplikasi

Terminal 1:

```bash
php artisan serve
```

Terminal 2:

```bash
npm install
npm run dev
```

Atau satu perintah (dari `composer.json`):

```bash
composer dev
```

Build produksi:

```bash
npm run build
```

## Akun demo

| Peran | Email | Password |
|-------|-------|----------|
| Administrator | admin@caseflow.test | password |
| Staff | staff@caseflow.test | password |

## Alur tahapan perkara

1. Registrasi  
2. Mediasi  
3. Adjudikasi  
4. Keputusan  
5. Selesai  

## Business rules perubahan status

- Hanya transisi **berurutan**: Registrasi → Mediasi → Adjudikasi → Keputusan → Selesai.
- Tidak boleh melompati tahap atau memilih status yang sama.
- **Catatan wajib** diisi (validasi backend).
- Setiap perubahan menulis satu baris di `case_status_histories` dalam **DB transaction**.
- History bersifat **append-only** (tidak ada fitur edit/hapus untuk pengguna aplikasi).
- Status **Selesai** tidak dapat diubah lagi oleh staff; aturan transisi juga melarang perubahan dari Selesai.
- Kolom `is_public` menentukan apakah entri tampil di halaman publik.

Logika transisi terpusat di enum `App\Enums\CaseStatus` dan `App\Services\CaseStatusService`.

## Struktur database

### `users`

Kolom tambahan: `role` (`admin`, `staff`, `viewer`).

### `cases`

- `case_number` (unik), `title`, `parties`, `current_status`, `registered_at`, `created_by`, timestamps

### `case_status_histories`

- `case_id`, `old_status`, `new_status`, `notes`, `is_public`, `changed_by`, `created_at`

Relasi: `LegalCase` → `statusHistories`, `creator`; `CaseStatusHistory` → `legalCase`, `changedBy`.

## Endpoint utama

| Method | URI | Keterangan |
|--------|-----|------------|
| GET | `/dashboard` | Dashboard statistik |
| GET | `/cases` | Daftar perkara |
| GET | `/cases/create` | Form tambah |
| POST | `/cases` | Simpan perkara + history registrasi |
| GET | `/cases/{case}` | Detail + timeline |
| GET | `/cases/{case}/edit` | Form edit |
| PUT/PATCH | `/cases/{case}` | Update data perkara |
| PATCH | `/cases/{case}/status` | Ubah tahapan + history |
| GET | `/histories` | Monitoring seluruh history |
| GET | `/public/cases/{caseNumber}/history` | Riwayat publik (tanpa login, throttle 60/menit) |

Autentikasi internal: Fortify (`/login`, dll.).

## Menjalankan automated test

```bash
php artisan test
```

Tes bisnis CaseFlow: `tests/Feature/CaseFlowTest.php` (16 skenario).

Hasil terakhir: **16/16 lulus** (CaseFlow), **58/58** seluruh suite setelah integrasi dashboard.

## Screenshot

Letakkan capture aplikasi yang sedang berjalan di:

```text
docs/screenshots/
  dashboard.png
  cases-list.png
  case-detail.png
  change-status.png
  case-history.png
  public-history.png
```

*(Folder disiapkan; gambar diisi dari lingkungan lokal setelah `composer dev` berjalan.)*

## Struktur project (ringkas)

```text
app/
  Enums/CaseStatus.php, UserRole.php
  Http/Controllers/   # Dashboard, LegalCase, CaseStatus, CaseHistory, Public
  Http/Requests/      # Validasi form
  Policies/LegalCasePolicy.php
  Services/CaseStatusService.php
  Models/LegalCase.php, CaseStatusHistory.php
resources/js/pages/   # dashboard, cases/*, histories, public/*
database/migrations/  # users.role, cases, case_status_histories
tests/Feature/CaseFlowTest.php
```

## Lisensi

MIT (mengikuti Laravel React Starter Kit).