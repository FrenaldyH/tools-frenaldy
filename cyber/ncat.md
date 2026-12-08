# ncat

> Koneksi TCP/UDP mentah dari suite nmap; seperti netcat plus SSL, proxy, dan listener yang tetap hidup.

Tanpa konfigurasi.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Buka listener | `ncat -l 4444` |
| Listener tetap hidup setelah client putus | `ncat -lk 4444` |
| Konek ke listener/port | `ncat target 4444` |
| Cek port terbuka tanpa kirim data | `ncat -vz target 80` |
| Koneksi SSL/TLS | `ncat --ssl target 443` |
| Terima berkas | `ncat -l 4444 > hasil.txt` |
| Kirim berkas | `ncat target 4444 < file.txt` |
| UDP | `ncat -u target 53` |

Satu sisi `-l` (menunggu), sisi lain menghubungi; teks yang diketik di satu sisi muncul di sisi lain.

---

## 2. Jebakan

- Listener tanpa `-k` mati setelah satu koneksi selesai.
- Banyak port sekaligus → [nmap](nmap.md); `ncat` untuk satu-dua port.

---

← `nmap.md` · → `netcat.md`
