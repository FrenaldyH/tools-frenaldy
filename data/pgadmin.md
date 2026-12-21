# pgadmin

> Antarmuka grafis untuk PostgreSQL: menjelajahi database, menjalankan query, melihat struktur tabel.

pgAdmin 4 Desktop 9.20 (`pgadmin4-desktop`) dari repo `pgadmin4` (apt pihak ketiga, lihat [apt](../package-manager/apt.md)). Dipakai bersama
server PostgreSQL native di [postgresql](postgresql.md).

---

## 1. Peta konsep

| | `psql` | pgAdmin |
|---|---|---|
| Antarmuka | Terminal | GUI |
| Cocok untuk | Perintah cepat, skrip, `pg_dump` | Menjelajah struktur, ERD, query panjang |
| Cara masuk | Socket (*peer*) atau TCP | Hanya yang dikonfigurasi di form server |

Aturan masuk server sama persis dengan di [postgresql](postgresql.md): lewat TCP `localhost` yang diperiksa adalah **sandi role**.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Buka | menu aplikasi (`pgadmin4.desktop`); tidak ada perintah `pgadmin4` di `PATH` |
| Daftar server di PostgreSQL native | `pg_lsclusters` |
| Pastikan servis hidup | `systemctl status postgresql` |
| Info versi paket | `dpkg -l pgadmin4-desktop` |
| Letak berkas aplikasi | `/usr/pgadmin4/` |
| Config/cache pengguna | `~/.config/pgadmin4` dan `~/.pgadmin` |

Form koneksi server baru (isian yang diturunkan dari aturan di [postgresql](postgresql.md); **belum saya coba** dari pgAdmin):
host `localhost`, port `5432`, database `<db>`, username `<role>`, password `<sandi role>`.

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `connection refused` | Servis PostgreSQL mati | `sudo systemctl start postgresql` |
| `password authentication failed` | Role atau sandi salah | Cek dengan `psql -h localhost -U <role> -d <db>` |
| Tidak bisa masuk sebagai `postgres` lewat TCP | Biasanya role `postgres` tak punya sandi (hanya *peer*); belum saya cek di mesin ini | Buat role terpisah (`createuser -P`) seperti di catatan [postgresql](postgresql.md) |
| Port bentrok dengan container | Native dan container sama-sama 5432 | Container pakai `-p 5433:5432` |

---

## 4. Jebakan

- pgAdmin dapat menyimpan koneksi dan sandi server di folder pengguna (`~/.pgadmin`, `~/.config/pgadmin4`); jangan menyalinnya ke repo atau cadangan publik.
- Menutup jendela tidak menghentikan server PostgreSQL; itu servis sistem yang terpisah.
- Dicopot dengan `sudo apt purge pgadmin4-desktop`, lalu hapus `~/.config/pgadmin4` dan `~/.pgadmin` bila tidak ingin sisa; repo `pgadmin4.list` ikut dibuang kalau tak dipakai lagi.

---

## 5. Di setup saya

`pgadmin4-desktop` 9.20 · launcher `/usr/share/applications/pgadmin4.desktop` · repo `/etc/apt/sources.list.d/pgadmin4.list` dengan kunci
`/etc/apt/keyrings/packages-pgadmin-org.gpg`. Server tujuan: PostgreSQL 18.7 native, `127.0.0.1:5432`.

---

← `postgresql.md` · → `README.md` (indeks)
