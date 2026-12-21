# postman

> Klien API berbasis GUI: menyusun permintaan HTTP, menyimpannya dalam koleksi, dan memeriksa respons. Pelengkap [curl](../terminal/curl.md).

Postman 11.71.7 sebagai [snap](../package-manager/snap.md), channel `v11/stable`, penerbit Postman, Inc. (183 MB).
Perintah peluncur: `postman` (`/snap/bin/postman`).

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Buka | `postman` atau menu aplikasi |
| Versi / channel terpasang | `snap info postman` |
| Perbarui | `sudo snap refresh postman` |
| Lihat izin sandbox | `snap connections postman` |
| Letak data pengguna | `~/snap/postman` (±111 MB) |
| Copot beserta datanya | `sudo snap remove --purge postman` |

Isi koleksi/environment dikelola dari dalam aplikasi, bukan lewat berkas config yang saya edit sendiri.

---

## 2. Kapan Postman, kapan curl

| Kebutuhan | Pilih |
|---|---|
| Satu permintaan cepat, skrip, CI | [curl](../terminal/curl.md) |
| Banyak endpoint, auth berulang, koleksi yang dipakai ulang | Postman |

---

## 3. Jebakan

- Sebagai snap, aplikasinya ber-sandbox: izinnya dilihat lewat `snap connections postman` (tiga baris pertama yang saya lihat: `browser-support`, `desktop`).
- Mencopot dengan `snap remove` tanpa `--purge` menyimpan snapshot data dulu (lihat [snap](../package-manager/snap.md)).
- Data lokal ada di `~/snap/postman`; saya belum memeriksa apa saja yang tersimpan di akun Postman versus di folder itu.

---

## 4. Di setup saya

Snap 11.71.7 (revisi 360), `v11/stable` · data `~/snap/postman` ±111 MB. Belum saya catat koleksi atau environment yang dipakai.

---

← `gh.md` · → `README.md` (indeks)
