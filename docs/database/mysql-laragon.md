# MySQL 8 di Laragon

## 1. Buat database

Jalankan di terminal (pastikan Laragon MySQL sudah **Start**):

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS laps_sjk_caseflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Atau lewat **HeidiSQL / phpMyAdmin** Laragon: buat database `laps_sjk_caseflow`.

## 2. Konfigurasi `.env`

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laps_sjk_caseflow
DB_USERNAME=root
DB_PASSWORD=
```

Jika root memakai password, isi `DB_PASSWORD`.

## 3. Migrasi & seeder

```bash
php artisan config:clear
php artisan migrate:fresh --seed
```

## 4. Kembali ke SQLite (opsional)

```env
DB_CONNECTION=sqlite
```

Hapus baris `DB_HOST`, `DB_DATABASE` mysql, pastikan file `database/database.sqlite` ada, lalu `php artisan migrate:fresh --seed`.

## Catatan testing

`phpunit.xml` tetap memakai SQLite in-memory agar CI/test cepat dan tidak bergantung MySQL lokal.