# mysql

> Database relasional (SQL), pasangan default Laravel. Di laptop ini hanya berjalan di container.

MySQL 8.4.11 (image `mysql:8.4`). **Tidak ada klien native**: semua perintah `mysql`/`mysqldump` dijalankan di
dalam container. Sisi PHP memakai ekstensi `php8.5-mysql`.

---

## 1. Peta konsep

```
.env Laravel (DB_DATABASE, DB_USERNAME, DB_PASSWORD, DB_PORT)
   └─ dibaca docker-compose.yml → service `mysql` → container <proyek>-mysql-1
                                                     └─ volume <proyek>_mysql-data  (data asli di sini)
```

Container boleh dihapus dan dibuat ulang; selama volumenya ada, datanya tetap ada.

---

## 2. Perintah harian

Dijalankan di folder proyek (yang berisi `docker-compose.yml`).

| Saya ingin... | Perintah |
|---|---|
| Nyalakan / matikan | `docker compose up -d` / `docker compose stop` |
| Masuk sebagai user aplikasi | `docker compose exec mysql mysql -u <DB_USERNAME> -p <DB_DATABASE>` |
| Masuk sebagai root | `docker compose exec mysql mysql -u root -p` |
| Daftar database / tabel | `SHOW DATABASES;` / `USE <db>; SHOW TABLES;` |
| Struktur tabel | `DESCRIBE <tabel>;` |
| Backup ke file di host | `docker compose exec mysql mysqldump -u root -p <db> > backup.sql` |
| Pulihkan | `docker compose exec -T mysql mysql -u root -p<sandi> <db> < backup.sql` |
| Migrasi Laravel dari awal | `php artisan migrate:fresh --seed` |
| Log server | `docker compose logs -f mysql` |

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `port is already allocated` (3306) | container MySQL proyek lain masih hidup | `docker ps`, `docker stop <proyek>-mysql-1` |
| Laravel `SQLSTATE[HY000] [2002] Connection refused` | container belum hidup / masih inisialisasi | `docker compose ps`, tunggu log `ready for connections` |
| `Access denied for user` | `.env` diubah setelah volume dibuat; user/sandi hanya dibuat saat volume **pertama kali** diisi | sandi lama, atau `down -v` (data hilang) |
| `Unknown database` | `DB_DATABASE` berubah | `CREATE DATABASE <db>;` atau sesuaikan `.env` |
| `mysql: command not found` di host | tidak ada klien native | jalankan lewat `docker compose exec mysql ...` |

---

## 4. Jebakan

- `docker compose down -v` menghapus volume = **seluruh data hilang**. `down` tanpa `-v` aman.
- `-p` tanpa spasi berarti sandi (`-pRahasia`). `-p dbku` justru membuat `dbku` dianggap nama database dan sandi ditanya.
- Mengalirkan file lewat `<` ke `docker compose exec` butuh `-T`; tanpa itu muncul `the input device is not a TTY`.
- Sandi di baris perintah (`-p<sandi>`) masuk history shell.
- Port `3306:3306` terbuka ke LAN. Hanya lokal: `"127.0.0.1:${DB_PORT:-3306}:3306"`.

---

## 5. Di setup saya

| Container | Proyek | Volume | Catatan |
|---|---|---|---|
| `tugas-6-mysql-1` | PBKK tugas 6 (Laravel) | `tugas-6_mysql-data` | port 3306 |
| `tugas-10-mysql-1` | PBKK tugas 10 (Laravel) | `tugas-10_mysql-data` | port 3306, jadi tidak bisa hidup bersamaan dengan tugas 6 |

Folder proyek sudah pindah ke `~/Workspace/College/2026-Ganjil_Sem5/PBKK/`, tetapi label compose di container masih
menunjuk `~/Workspace/College/PBKK/`. Compose mengenali container dari nama proyek (nama folder), jadi `docker compose`
dari folder baru seharusnya tetap memakai container dan volume yang sama (belum dicoba).

---

← `README.md` (indeks) · → `neo4j.md`
