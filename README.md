# CaseFlow – Case Monitoring & History Management System

Aplikasi manajemen perkara dan monitoring tahapan penyelesaian sengketa untuk studi kasus seleksi Staff IT **LAPS SJK** (Lembaga Alternatif Penyelesaian Sengketa Sektor Jasa Keuangan).

## Kesesuaian studi kasus

| Poin | Implementasi |
|------|----------------|
| **Data perkara & tahapan** | CRUD perkara, enum tahapan berurutan, validasi transisi di backend |
| **History otomatis** | Setiap registrasi dan perubahan status menulis `case_status_histories` (transaction, append-only) |
| **Monitoring internal** | Satu halaman **`/cases`**: tabel, ubah tahapan inline, panel riwayat di bawah |
| **Transparansi publik** | `GET /public/cases` (cari nomor) → `…/{nomor}/history` — hanya entri `is_public = true`, tanpa login |
| **Auth & peran** | Fortify + peran `admin` / `staff` / `viewer` (policy perkara) |

## Ringkasan alur pengguna

Setelah login, pengguna diarahkan ke **Kelola Perkara** (`/cases`). Di halaman yang sama:

1. Lihat ringkasan (total / dalam proses / selesai), cari dan filter tahapan.
2. Klik baris perkara untuk memilih; timeline riwayat tampil di panel bawah.
3. Ubah tahapan lewat **dropdown tahap berikutnya + catatan wajib + Simpan** di kolom kanan tabel.
4. Tambah perkara lewat **Tambah**; setelah simpan kembali ke daftar dengan perkara terpilih.
5. Halaman publik demo tersedia dari link **History Publik** di sidebar.

Rute `/dashboard` dan `/histories` diarahkan ke `/cases` agar navigasi mengikuti alur studi kasus yang disederhanakan.

## Tech stack

| Lapisan | Teknologi | Versi (proyek) |
|--------|-----------|----------------|
| Backend | Laravel | ^13.50 |
| Runtime | PHP | ^8.5 |
| Database | MySQL 8 (default) | Laragon / produksi; SQLite untuk `php artisan test` |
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

- PHP 8.5+ dengan ekstensi: `pdo`, `openssl`, `mbstring`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`
- Composer 2.x
- Node.js LTS & npm
- MySQL 8 (disarankan; panduan Laragon di bawah)

## Instalasi cepat

```bash
composer install
cp .env.example .env   # jika belum ada
php artisan key:generate
```

### MySQL (default Laragon)

Panduan detail: [docs/database/mysql-laragon.md](docs/database/mysql-laragon.md).

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laps_sjk_caseflow
DB_USERNAME=root
DB_PASSWORD=
```

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS laps_sjk_caseflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate --seed
```

Seeder `CaseFlowSeeder`: akun demo + 15 perkara beserta history.

### Menjalankan

```bash
composer dev
```

Atau terpisah: `php artisan serve` dan `npm run dev`. Build produksi: `npm run build`.

- Beranda `/` → halaman login  
- Setelah login → `/cases`

## Akun demo

| Peran | Email | Password |
|-------|-------|----------|
| Administrator | admin@caseflow.test | password |
| Staff | staff@caseflow.test | password |

History publik (setelah seed): buka `http://127.0.0.1:8000/public/cases`, isi nomor `LAPS-2026-001`, atau langsung `http://127.0.0.1:8000/public/cases/LAPS-2026-001/history`

## Alur tahapan perkara

1. Registrasi → 2. Mediasi → 3. Adjudikasi → 4. Keputusan → 5. Selesai

## Business rules perubahan status

- Hanya transisi **berurutan** (tidak boleh lompat atau status sama).
- **Catatan wajib** (validasi `UpdateCaseStatusRequest`).
- Satu baris history per perubahan, dalam **DB transaction** (`CaseStatusService`).
- History **append-only**; dari **Selesai** tidak dapat diubah lagi.
- `is_public` mengontrol tampilan di halaman publik.

Logika: `App\Enums\CaseStatus`, `App\Services\CaseStatusService`.

## Struktur database (ringkas)

- **`users`**: `role` (`admin`, `staff`, `viewer`)
- **`cases`**: `case_number`, `title`, `parties`, `current_status`, `registered_at`, `created_by`, …
- **`case_status_histories`**: `old_status`, `new_status`, `notes`, `is_public`, `changed_by`, …

## Endpoint utama

| Method | URI | Keterangan |
|--------|-----|------------|
| GET | `/` | Redirect ke `/login` |
| GET | `/cases` | **Halaman utama** — daftar, inline status, riwayat terpilih |
| GET | `/cases/create` | Form tambah perkara |
| POST | `/cases` | Simpan + history registrasi |
| GET | `/cases/{case}` | Detail (opsional; alur utama di `/cases`) |
| PATCH | `/cases/{case}/status` | Ubah tahapan + history |
| GET | `/dashboard`, `/histories` | Redirect ke `/cases` |
| GET | `/public/cases` | Form cari nomor perkara (`?case_number=…` → redirect jika ada) |
| GET | `/public/cases/{caseNumber}/history` | Riwayat publik (throttle 60/menit) |

Autentikasi internal: Fortify (`/login`, dll.).

## Automated test

```bash
php artisan test
```

- `tests/Feature/CaseFlowTest.php` — aturan bisnis (16 skenario)
- `tests/Feature/CaseHistoryIndexTest.php` — halaman tunggal, redirect histories, update dari index

**Hasil terakhir: 64/64 lulus.**

## Screenshot

Halaman Kelola Perkara (statistik, pencarian, tabel dengan form tahapan inline, panel riwayat):

![Kelola Perkara](docs/screenshots/cases-list.png)

Form tambah perkara:

![Tambah perkara](docs/screenshots/case-create.png)

Ubah tahapan inline di tabel (dropdown + catatan + Simpan):

![Ubah tahapan](docs/screenshots/change-status.png)

Contoh panel riwayat pada perkara terpilih (satu halaman dengan tabel):

![Riwayat tahapan](docs/screenshots/case-history.png)

History publik (tanpa login):

![History publik](docs/screenshots/public-history.png)

File tambahan di folder yang sama: `dashboard.png`, `case-detail.png` (varian tangkapan layar yang sama untuk dokumentasi).

## Struktur project (ringkas)

```text
app/
  Enums/CaseStatus.php, UserRole.php
  Http/Controllers/   # LegalCase, CaseStatus, PublicCaseHistory, …
  Policies/LegalCasePolicy.php
  Services/CaseStatusService.php
  Support/ResolvesJsonResources.php
resources/js/pages/cases/   # index (utama), create, show
resources/js/components/    # case-inline-status-form, case-history-timeline, form-field
database/migrations/
tests/Feature/CaseFlowTest.php, CaseHistoryIndexTest.php
docs/screenshots/
docs/database/mysql-laragon.md
```

## Lisensi

MIT (mengikuti Laravel React Starter Kit).