# postgresql

> Database relasional (SQL) serbaguna: tabel, relasi lewat foreign key, transaksi.

PostgreSQL 18.7 native (apt), cluster `18/main` di port 5432, hanya mendengarkan `127.0.0.1`. Servis `enabled`, jadi
menyala sendiri saat boot (±36 MB RAM saat diam). Image `postgres:16` juga ada, sisa uji Odoo sementara.

---

## 1. Peta konsep

```
cluster (satu server, port 5432)
 └─ database (terpisah total satu sama lain)
     └─ schema (default: public)
         └─ tabel, view, index
role = user sekaligus grup; pemilik database/tabel
```

Dua cara masuk, dan keduanya diatur `pg_hba.conf`. Aturan bawaan Ubuntu:

| Cara | Perintah | Diperiksa dengan |
|---|---|---|
| socket lokal (*peer*) | `sudo -u postgres psql` | nama user Linux harus sama dengan nama role |
| TCP (`-h localhost`) | `psql -h localhost -U app -d appdb` | **sandi** role |

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Masuk sebagai superuser | `sudo -u postgres psql` |
| Masuk ke database aplikasi | `psql -h localhost -U <role> -d <db>` atau `psql postgresql://<role>:<sandi>@localhost:5432/<db>` |
| Daftar database / role / tabel | `\l` / `\du` / `\dt` |
| Pindah database | `\c <db>` |
| Struktur tabel | `\d <tabel>` |
| Keluar | `\q` |
| Buat role + database miliknya | `sudo -u postgres createuser -P app` lalu `sudo -u postgres createdb -O app appdb` |
| Backup / pulihkan | `pg_dump -h localhost -U app appdb > appdb.sql` / `psql -h localhost -U app -d appdb < appdb.sql` |
| Status / nyalakan / matikan | `systemctl status postgresql` / `sudo systemctl start postgresql` / `sudo systemctl stop postgresql` |
| Jangan menyala saat boot | `sudo systemctl disable postgresql` |
| Info cluster | `pg_lsclusters` |

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `fe_sendauth: no password supplied` | `-h localhost` memakai aturan sandi | tambahkan sandi (`-W`, `PGPASSWORD`, `~/.pgpass`), atau masuk lewat socket dengan `sudo -u postgres psql` |
| `Peer authentication failed for user "app"` | lewat socket, tetapi user Linux ≠ role | tambahkan `-h localhost` |
| `role "fren" does not exist` | `psql` tanpa `-U` memakai nama user Linux | `-U <role>`, atau `sudo -u postgres createuser fren` |
| `could not connect ... port 5432` | servis mati | `sudo systemctl start postgresql` |
| Container `postgres` gagal start, port bentrok | PostgreSQL native sudah memakai 5432 | `-p 5433:5432` untuk container, atau matikan yang native |
| `pqsl: command not found` | salah ketik | `psql` |

---

## 4. Jebakan

- `psql` (klien) dan `postgres` (server, juga nama superuser) adalah dua hal berbeda.
- Setiap perintah SQL diakhiri `;`. Tanpa itu prompt berubah ke `appdb-#` dan menunggu lanjutan.
- Perintah `\` (meta-command psql) **tidak** memakai `;`.
- Sandi di URL koneksi ikut tersimpan di history shell; pakai `~/.pgpass` (izin `600`).
- `DROP DATABASE` tidak bisa dibatalkan, dan tidak ada tempat sampah.

---

## 5. Di setup saya

| Proyek | Pakai |
|---|---|
| real-estate-ecommerce (`~/Workspace/Personal/real-estate-ecommerce`) | database aplikasi; `docs/README.md` masih menulis `pqsl` (salah ketik) |
| seatlock | direncanakan |

Untuk tugas Laravel PBKK dipakai [mysql](mysql.md), bukan ini.

---

← `neo4j.md` · → `README.md` (indeks)
