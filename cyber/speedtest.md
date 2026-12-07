# speedtest

> Ukur kecepatan koneksi internet (download, upload, ping) dari terminal — CLI resmi Ookla. Output JSON-nya bisa dipipe ke `jq`.

---

# 🎯 Tujuan

Mengukur bandwidth nyata koneksi: kecepatan **download**, **upload**, dan
**latency (ping)** ke server Ookla terdekat — langsung dari terminal, tanpa
browser.

---

# 🤔 Kapan saya menggunakannya?

- Cek apakah kecepatan internet sesuai paket ISP.
- Bandingkan koneksi di lokasi/waktu berbeda.
- Verifikasi setelah ganti router/konfigurasi jaringan.

---

# ❌ Kapan TIDAK digunakan?

- Analisis paket/masalah koneksi spesifik → [tcpdump](tcpdump.md).
- Cek port/host hidup → [nmap](nmap.md).

`speedtest` menjawab "*seberapa cepat*", bukan "*apa yang salah*".

---

# 🧠 Mental Model

```
   Laptop ──kirim/terima data uji──► Server Ookla terdekat ──► ukur throughput
```

Ia mengirim & menerima data ke server uji, lalu menghitung berapa Mbps yang
tercapai. Hasil dipengaruhi server yang dipilih & kondisi jaringan saat itu.

---

# ⚙️ Konfigurasi Saya

Speedtest by Ookla **1.2.0.84** (via snap, `/snap/bin/speedtest`).

> Catatan: jalankan pertama kali akan meminta persetujuan lisensi Ookla (sekali).

---

# ⭐ Level 1 (Wajib)

```bash
speedtest                  # uji ke server terdekat (auto)
```

Baca tiga angka: **Download**, **Upload** (Mbps), dan **Ping/Latency** (ms).

---

# 🚀 Level 2 (Sering)

## Pilih server tertentu

```bash
speedtest -L               # daftar server terdekat (+ ID-nya)
speedtest -s <server-id>   # uji ke server ID tertentu
```

Kenapa? Server default belum tentu terbaik; membandingkan beberapa server
memberi gambaran lebih akurat.

## Output JSON (untuk skrip / jq)

```bash
speedtest --format=json | jq '{down: .download.bandwidth, up: .upload.bandwidth, ping: .ping.latency}'
```

Berguna untuk mencatat hasil otomatis atau memantau berkala. (Bandwidth dalam
byte/s — bagi 125000 untuk Mbps.)

## Uji lewat interface tertentu

```bash
speedtest -I wlp8s0        # paksa lewat interface WiFi tertentu
```

---

# 💻 Workflow

Curiga internet lambat → `speedtest` → bandingkan dengan paket ISP → kalau ragu,
`speedtest -L` lalu uji beberapa server (`-s`) untuk memastikan bukan server yang jelek.

---

# 🤝 Integrasi

## jq

`speedtest --format=json | jq ...` menyaring hasil jadi angka yang dibutuhkan —
pas untuk pencatatan otomatis. Lihat [jq](../terminal/jq.md).

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menyimpulkan "internet jelek" dari satu server yang kebetulan buruk.

Uji beberapa server (`-L` lalu `-s`) sebelum menyimpulkan.

## Salah

Menguji saat ada unduhan/streaming besar berjalan.

Bandwidth terpakai → hasil bias. Uji saat jaringan relatif idle.

---

# 🎨 Filosofi Saya

Alat pengukuran sederhana untuk koneksi **milik sendiri** — memverifikasi apa
yang saya bayar ke ISP benar-benar saya terima. Bukan untuk membebani jaringan
orang lain.

---

# 🧠 Tips

Untuk pemantauan, simpan output `--format=json` ke file berkala lalu olah dengan
`jq` — Anda bisa melihat pola kecepatan pada jam-jam berbeda.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Uji cepat | `speedtest` |
| Daftar server | `speedtest -L` |
| Uji server tertentu | `speedtest -s <id>` |
| Output JSON | `speedtest --format=json \| jq ...` |
| Lewat interface tertentu | `speedtest -I <iface>` |

---

# 📖 Sebelumnya

← `evillimiter.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `cyber/` untuk saat ini.
