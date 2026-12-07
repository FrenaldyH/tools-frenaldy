# ncat

> Utility koneksi TCP/UDP/SSL dari suite nmap — pengganti modern netcat.

---

# 🎯 Tujuan

Membuat koneksi jaringan mentah (raw connection) — mengirim dan menerima data
lewat TCP atau UDP tanpa protokol tambahan (tanpa HTTP, tanpa SSH, dst).

`ncat` adalah bagian dari suite `nmap`, dengan tambahan fitur seperti
SSL/TLS, proxy, dan chat mode dibanding `netcat` klasik.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Menguji apakah sebuah port benar-benar bisa menerima koneksi.
- Membuat listener sederhana untuk testing.
- Transfer file sederhana antar dua mesin.
- Membuat koneksi terenkripsi (SSL) untuk testing tanpa setup web server.

Contoh:

> "Apakah port 8080 di server saya benar-benar listening?"

↓

```bash
ncat -v myserver.com 8080
```

---

# ❌ Kapan TIDAK digunakan?

Jangan gunakan `ncat` untuk:

- Scan banyak port sekaligus → gunakan `nmap`.
- Menangkap/menganalisis traffic pihak lain → gunakan `tcpdump`.

| Tujuan | Tool |
|--------|------|
| Scan port | `nmap` |
| Koneksi manual / transfer data | `ncat` |
| Capture traffic | `tcpdump` |

---

# 🧠 Mental Model

```
 Mesin A (listener)              Mesin B (client)
      │                                │
 ncat -l 4444                    ncat A 4444
      │                                │
      └──────────── data ─────────────►│
```

Satu sisi mendengarkan (`-l`), sisi lain menghubungi.
Setelah tersambung, apa pun yang diketik di satu sisi muncul di sisi lain.

---

# ⚙️ Konfigurasi Saya

Tidak memerlukan file konfigurasi.

---

# ⭐ Level 1 (Wajib)

## Membuat listener

```bash
ncat -l 4444
```

---

## Konek ke listener

```bash
ncat target.com 4444
```

---

## Cek apakah port terbuka

```bash
ncat -v -z target.com 80
```

---

# 🚀 Level 2 (Sering)

## Transfer file (penerima)

```bash
ncat -l 4444 > hasil.txt
```

## Transfer file (pengirim)

```bash
ncat target.com 4444 < file.txt
```

---

## Koneksi SSL

```bash
ncat --ssl target.com 443
```

---

## Listener yang tetap hidup setelah client disconnect

```bash
ncat -lk 4444
```

---

# 💻 Workflow

`nmap` menemukan port terbuka

↓

```bash
ncat target.com <port>
```

↓

Cek manual apakah service benar-benar merespons

---

# 🤝 Integrasi

## nmap

`nmap` menemukan port, `ncat` dipakai untuk konek manual ke port tersebut.

---

## tcpdump

`tcpdump` dijalankan bersamaan untuk melihat paket yang dikirim `ncat` di level jaringan.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Membuat listener (`-l`) tanpa `-k` lalu bingung kenapa listener mati setelah satu koneksi selesai.

`ncat` secara default berhenti setelah satu koneksi ditutup.

---

## Benar

```bash
ncat -lk 4444
```

`-k` membuat listener tetap hidup untuk menerima koneksi berikutnya.

---

# 🧠 Tips

`ncat -z` (zero-I/O mode) berguna untuk sekadar cek port terbuka/tertutup,
tanpa benar-benar mengirim data — mirip fungsi ringan dari `nmap`.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Buat listener | `ncat -l 4444` |
| Konek ke listener | `ncat target.com 4444` |
| Cek port terbuka | `ncat -v -z target.com 80` |
| Listener tetap hidup | `ncat -lk 4444` |
| Koneksi SSL | `ncat --ssl target.com 443` |

---

# 📖 Sebelumnya

← `01-nmap.md`

---

# 📖 Selanjutnya

→ `03-netcat.md`
