# nmap

> Pemindai jaringan: host mana yang hidup, port mana yang terbuka, service dan versi apa yang berjalan.

Tanpa konfigurasi. SYN scan dan deteksi OS butuh `sudo` (raw socket). **Hanya untuk target milik sendiri atau yang
diizinkan (lab, CTF, scope pentest).**

---

## 1. Peta konsep

| Status port | Artinya |
|---|---|
| `open` | ada service yang menerima koneksi |
| `closed` | host menjawab, tapi tidak ada service |
| `filtered` | tidak ada jawaban pasti, biasanya firewall; **bukan** berarti tertutup |

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| 1000 port umum | `nmap target` |
| Satu subnet (host hidup + port) | `nmap 192.168.1.0/24` |
| Hanya cari host hidup | `nmap -sn 192.168.1.0/24` |
| Semua 65535 port | `nmap -p- target` |
| Port tertentu | `nmap -p 22,80,8080 target` |
| Versi service | `nmap -sV target` |
| Sistem operasi | `sudo nmap -O target` |
| Cepat (100 port, tanpa reverse DNS) | `nmap -n -F target` |
| Simpan hasil | `nmap -oN hasil.txt target` |

Mulai dari scan ringan; `-p- -sV -O` lama dan mudah terdeteksi sistem pemantau.

---

## 3. Lanjutan

Port terbuka → konek manual dengan [ncat](ncat.md)/[netcat](netcat.md); lihat paket probe-nya dengan [tcpdump](tcpdump.md).

---

← `README.md` (indeks) · → `ncat.md`
