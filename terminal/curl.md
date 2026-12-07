# curl

> Klien HTTP dari terminal — mengirim request & mengambil data dari URL/API tanpa browser. Pisau serbaguna untuk jaringan & API.

---

# 🎯 Tujuan

Melakukan request HTTP(S) dari command line: ambil halaman, unduh file, panggil
API (GET/POST), kirim header/data — semua tanpa GUI.

---

# 🤔 Kapan saya menggunakannya?

- Menguji/memanggil API (REST) dan melihat responnya.
- Mengunduh file dari URL.
- Cek cepat apakah sebuah endpoint hidup / mengembalikan apa.
- Mengambil info dari layanan (mis. cek IP publik: `curl ifconfig.me`).

---

# ❌ Kapan TIDAK digunakan?

- Butuh sesi browser penuh (JS, login interaktif) → pakai browser.
- Analisis paket level rendah → [tcpdump](../cyber/tcpdump.md).

---

# 🧠 Mental Model

```
   curl <URL> ──kirim request HTTP──► server ──respon──► tampil di terminal
```

Secara default `curl` melakukan **GET** dan mencetak body respon ke layar.
Flag-flag mengubah metode, menambah header/data, atau menyimpan hasil.

---

# ⚙️ Konfigurasi Saya

Tidak perlu konfigurasi. Terpasang di `/usr/bin/curl`.

---

# ⭐ Level 1 (Wajib)

```bash
curl https://contoh.com            # GET, cetak body
curl -O https://situs/file.zip     # unduh, simpan pakai nama asli
curl -o hasil.html https://contoh.com   # unduh, nama sendiri
curl -L https://bit.ly/xxx         # ikuti redirect (301/302)
curl -I https://contoh.com         # HANYA header respon
```

---

# 🚀 Level 2 (Sering)

## Panggil API (POST + data + header)

```bash
curl -X POST https://api/endpoint \
  -H "Content-Type: application/json" \
  -d '{"nama":"fren"}'
```

`-d` otomatis menjadikannya POST. `-H` menambah header.

## Senyap + gabung dengan jq

```bash
curl -s https://api/data | jq '.'   # -s = tanpa progress bar, rapi untuk pipe
```

## Autentikasi & info tambahan

```bash
curl -u user:pass https://api          # basic auth
curl -s -w "\n%{http_code}\n" https://contoh.com   # tampilkan status code
```

---

# 💻 Workflow

Perlu data dari URL/API → `curl` (tambah `-s` bila mau di-pipe) → salurkan ke
[jq](jq.md) kalau JSON → olah/lihat hasil.

---

# 🤝 Integrasi

## jq

Pasangan klasik: `curl` mengambil JSON, [jq](jq.md) menyaring/merapikannya.
`curl -s <api> | jq '.field'`.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

URL berisi `&` tanpa tanda kutip → shell salah artikan.

Selalu bungkus URL dengan tanda kutip: `curl "https://x?a=1&b=2"`.

## Salah

Heran redirect tak diikuti.

Tambahkan `-L` agar `curl` mengikuti redirect.

## Salah

Mengira respon terenkripsi bisa "dibaca mentah".

`curl` menangani TLS; yang Anda lihat sudah didekripsi. Untuk paket mentah, itu ranah tcpdump.

---

# 🎨 Filosofi Saya

`curl` untuk **menguji & mengambil**, bukan menyerang. Saya pakai ke endpoint
milik/izin sendiri atau layanan publik yang memang untuk diakses.

---

# 🧠 Tips

Untuk skrip/pipe, biasakan `-s` (senyap) agar output bersih. `-w "%{http_code}"`
cepat untuk cek status tanpa membaca seluruh body.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| GET body | `curl <url>` |
| Unduh (nama asli) | `curl -O <url>` |
| Unduh (nama sendiri) | `curl -o <file> <url>` |
| Ikuti redirect | `curl -L <url>` |
| Lihat header | `curl -I <url>` |
| POST JSON | `curl -X POST -H "Content-Type: application/json" -d '{...}' <url>` |
| Senyap + jq | `curl -s <api> \| jq '.'` |
| Status code | `curl -s -w "%{http_code}" <url>` |

---

# 📖 Sebelumnya

← `README.md` (indeks)

---

# 📖 Selanjutnya

→ `jq.md`
