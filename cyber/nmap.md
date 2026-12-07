# nmap

> Network scanner untuk memetakan host, port, dan service yang berjalan di jaringan.

---

# 🎯 Tujuan

Menemukan host yang aktif, port yang terbuka, service/versi yang berjalan,
dan (opsional) sistem operasi target.

`nmap` bekerja dengan mengirim paket probe ke target,
lalu menganalisis respons yang diterima.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Memulai reconnaissance saat pentest/CTF (authorized).
- Mengecek port apa saja yang terbuka di server/VPS sendiri.
- Memverifikasi rule firewall benar-benar memblokir port yang dimaksud.
- Menemukan service yang lupa dimatikan.
- Audit jaringan lokal (perangkat apa saja yang aktif di subnet).

Contoh:

> "Port apa saja yang terbuka di server saya?"

↓

```bash
nmap myserver.com
```

---

# ❌ Kapan TIDAK digunakan?

Jangan gunakan `nmap` untuk:

- Mengirim/menerima data mentah lewat koneksi TCP/UDP → gunakan `ncat`/`netcat`.
- Menangkap dan menganalisis traffic → gunakan `tcpdump`.
- Eksploitasi service yang ditemukan → itu tahap lain, bukan tugas `nmap`.

| Tujuan | Tool |
|--------|------|
| Scan port & service | `nmap` |
| Kirim data mentah / buat koneksi | `ncat` / `netcat` |
| Tangkap & analisis traffic | `tcpdump` |

---

# 🧠 Mental Model

```
   Saya (nmap)
        │
        ▼
  Kirim paket probe ke tiap port target
        │
        ▼
  Analisis respons: open / closed / filtered
        │
        ▼
  Simpulkan service & versi yang berjalan
```

`nmap` tidak "meretas" apa pun — ia hanya bertanya ke tiap port
dan mencatat bagaimana port itu merespons.

---

# ⚙️ Konfigurasi Saya

Tidak memerlukan file konfigurasi.

Beberapa scan (SYN scan, OS detection) butuh raw socket, jadi dijalankan dengan `sudo`.

---

# ⭐ Level 1 (Wajib)

## Scan dasar (1000 port paling umum)

```bash
nmap target.com
```

---

## Scan satu IP

```bash
nmap 192.168.1.1
```

---

## Scan seluruh subnet

```bash
nmap 192.168.1.0/24
```

---

# 🚀 Level 2 (Sering)

## Scan semua 65535 port

```bash
nmap -p- target.com
```

---

## Deteksi versi service

```bash
nmap -sV target.com
```

---

## Deteksi sistem operasi

```bash
sudo nmap -O target.com
```

---

## Scan cepat (skip DNS reverse-lookup)

```bash
nmap -n -F target.com
```

---

## Simpan hasil ke file

```bash
nmap -oN hasil.txt target.com
```

---

# 💻 Workflow

Punya target/IP

↓

```bash
nmap -sV -p- target.com
```

↓

Lihat port terbuka & service yang berjalan

↓

Cocokkan dengan `ncat`/`netcat` untuk konek manual, atau `tcpdump` untuk verifikasi traffic

---

# 🤝 Integrasi

## ncat / netcat

Setelah `nmap` menemukan port terbuka, `ncat`/`netcat` dipakai untuk konek manual ke port tersebut.

---

## tcpdump

`tcpdump` dapat dijalankan bersamaan untuk melihat paket probe `nmap` di level jaringan.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Scan target tanpa izin (bukan milik sendiri, bukan lab/CTF resmi).

Beberapa provider/ISP menganggap ini sebagai aktivitas mencurigakan dan bisa berujung masalah hukum.

---

## Benar

Hanya scan:

- Server/perangkat milik sendiri.
- Target yang secara eksplisit mengizinkan (scope pentest, lab, CTF).

---

## Salah

Mengira hasil "filtered" berarti port tertutup.

`filtered` berarti `nmap` tidak bisa memastikan status port (biasanya karena firewall).

---

# 🎨 Filosofi Saya

`nmap` adalah tool reconnaissance, bukan tool eksploitasi.

Prinsip yang saya pegang:

- Hanya scan sistem yang saya miliki atau punya izin eksplisit.
- Gunakan scan paling ringan yang cukup menjawab pertanyaan (tidak perlu selalu `-p-` atau `-O`).
- Hasil scan hanyalah titik awal, bukan kesimpulan akhir.

---

# 🧠 Tips

Mulai dari scan ringan (`nmap target.com`) sebelum masuk ke scan berat (`-p- -sV -O`).

Scan berat memakan waktu lebih lama dan lebih mudah terdeteksi oleh sistem monitoring.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Scan port umum | `nmap target.com` |
| Scan semua port | `nmap -p- target.com` |
| Deteksi versi service | `nmap -sV target.com` |
| Deteksi OS | `sudo nmap -O target.com` |
| Simpan hasil | `nmap -oN hasil.txt target.com` |

---

# 📖 Sebelumnya

Tool pertama di kategori `cyber/`.

---

# 📖 Selanjutnya

→ `02-ncat.md`
