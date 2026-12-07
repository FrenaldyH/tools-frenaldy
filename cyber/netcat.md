# netcat (nc)

> "Swiss army knife" jaringan klasik — versi OpenBSD yang terpasang di sistem ini.

---

# 🎯 Tujuan

Sama seperti `ncat`: membuat koneksi TCP/UDP mentah untuk kirim/terima data.

Di komputer ini, `nc` dan `netcat` adalah command yang **sama persis**
(keduanya mengarah ke `nc.openbsd`, dari paket `netcat-openbsd`).

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Ingin cara paling cepat & ringan untuk cek koneksi (tanpa fitur ekstra `ncat`).
- Script sederhana yang cuma butuh `nc` (banyak tutorial/CTF write-up pakai `nc`, bukan `ncat`).
- Sistem lain yang belum tentu punya `nmap`/`ncat` terpasang.

Contoh:

> "Server CTF minta saya connect ke `nc chall.example.com 1337`"

↓

```bash
nc chall.example.com 1337
```

---

# ❌ Kapan TIDAK digunakan?

- Butuh fitur SSL/TLS langsung → gunakan `ncat --ssl` (versi OpenBSD ini tidak punya `--ssl`).
- Scan banyak port → gunakan `nmap`.

| Tujuan | Tool |
|--------|------|
| Koneksi cepat tanpa fitur ekstra | `nc` / `netcat` |
| Koneksi + SSL/proxy | `ncat` |
| Scan port | `nmap` |

---

# 🧠 Mental Model

Sama seperti `ncat` — satu sisi `-l` (listen), sisi lain connect.

```
 nc -l 4444   ◄────────────   nc target.com 4444
 (menunggu)                    (menghubungi)
```

---

# ⚙️ Konfigurasi Saya

Tidak memerlukan file konfigurasi.

---

# ⭐ Level 1 (Wajib)

## Membuat listener

```bash
nc -l 4444
```

---

## Konek ke listener

```bash
nc target.com 4444
```

---

## Cek port terbuka (verbose + zero-I/O)

```bash
nc -vz target.com 80
```

---

# 🚀 Level 2 (Sering)

## Transfer file (penerima)

```bash
nc -l 4444 > hasil.txt
```

## Transfer file (pengirim)

```bash
nc target.com 4444 < file.txt
```

---

## Scan rentang port cepat (tanpa nmap)

```bash
nc -vz target.com 20-100
```

---

## UDP mode

```bash
nc -u target.com 53
```

---

# 💻 Workflow

Butuh cek koneksi cepat tanpa install tool tambahan

↓

```bash
nc -vz target.com <port>
```

↓

Terhubung? Lanjut transfer data / debugging manual.

---

# 🤝 Integrasi

## nmap

`nmap` untuk scan menyeluruh, `nc` untuk verifikasi cepat satu-dua port.

---

## ncat

Fungsinya mirip — `ncat` dipilih saat butuh SSL/proxy, `nc` dipilih saat butuh cara paling simpel/portable.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira semua varian `nc` sama persis di semua sistem.

Ada beberapa implementasi (`nc.openbsd`, `nc.traditional`), dan opsinya sedikit berbeda-beda antar distro.

---

## Benar

Cek dulu versi yang terpasang:

```bash
nc -h
```

atau

```bash
readlink -f $(which nc)
```

---

# 🧠 Tips

Karena `nc`/`netcat` hampir selalu tersedia di sistem manapun (termasuk target/CTF box),
ini sering jadi tool "darurat" ketika `nmap`/`ncat` tidak terpasang.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Buat listener | `nc -l 4444` |
| Konek ke listener | `nc target.com 4444` |
| Cek port terbuka | `nc -vz target.com 80` |
| Scan rentang port | `nc -vz target.com 20-100` |
| Cek versi nc yang terpasang | `readlink -f $(which nc)` |

---

# 📖 Sebelumnya

← `02-ncat.md`

---

# 📖 Selanjutnya

→ `04-tcpdump.md`
