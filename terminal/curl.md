# curl

> Klien HTTP dari terminal: panggil API, unduh file, cek endpoint tanpa browser.

Terpasang di `/usr/bin/curl`, tanpa konfigurasi. Default: GET, body dicetak ke layar.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| GET dan lihat body | `curl https://contoh.com` |
| Unduh, nama asli / nama sendiri | `curl -O <url>` / `curl -o hasil.html <url>` |
| Ikuti redirect | `curl -L <url>` |
| Hanya header | `curl -I <url>` |
| Senyap untuk pipe | `curl -s <api> \| jq .` |
| POST JSON | `curl -X POST <url> -H 'Content-Type: application/json' -d '{"a":1}'` |
| Kirim berkas (multipart) | `curl <url> -F file=@a.wav -F model=x` |
| Pakai token | `curl <url> -H "Authorization: Bearer $TOKEN"` |
| Hanya status code / waktu | `curl -s -o /dev/null -w '%{http_code} %{time_total}s\n' <url>` |
| Batas waktu | `curl -m 30 <url>` |
| Cek IP publik | `curl ifconfig.me` |

---

## 2. Debug cepat

| Gejala | Artinya |
|---|---|
| `HTTP 000` | tidak tersambung sama sekali (DNS, timeout, port tertutup) |
| `401` / `403` | kunci salah/kosong / ditolak (bisa juga karena User-Agent) |
| `404` | rute tidak ada di server |
| `502` | server perantara gagal menghubungi layanan di belakangnya |
| Detail koneksi dan TLS | `curl -v <url>` |

---

## 3. Jebakan

- URL berisi `&` atau `?` → bungkus tanda kutip: `curl "https://x?a=1&b=2"`.
- Nilai dari luar yang mengandung `@` atau `<` di `-F` bisa dibaca sebagai berkas → pakai `--form-string`.
- Kunci API di baris perintah tersimpan di riwayat shell → baca dari variabel/`.env`.

---

← `intel-gpu-tools.md` · → `jq.md`
