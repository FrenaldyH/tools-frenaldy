# netcat (nc)

> Koneksi TCP/UDP mentah versi klasik. Di sini `nc` = `netcat` = `nc.openbsd` (paket `netcat-openbsd`).

Hampir selalu tersedia di mesin mana pun (termasuk mesin CTF), jadi berguna sebagai alat darurat.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Buka listener | `nc -l 4444` |
| Konek (mis. soal CTF) | `nc chall.example.com 1337` |
| Cek satu port | `nc -vz target 80` |
| Cek rentang port tanpa nmap | `nc -vz target 20-100` |
| Terima / kirim berkas | `nc -l 4444 > hasil.txt` / `nc target 4444 < file.txt` |
| UDP | `nc -u target 53` |
| Varian apa yang terpasang | `readlink -f $(which nc)` |

---

## 2. Jebakan

- Opsi berbeda antar-varian (`nc.openbsd` vs `nc.traditional`) dan antar-distro → cek `nc -h`.
- Versi OpenBSD tidak punya `--ssl` → pakai [ncat](ncat.md).

---

← `ncat.md` · → `tcpdump.md`
