# netstat

> Port dan koneksi di mesin **sendiri**: siapa yang LISTEN, siapa yang tersambung, program mana pemegangnya.

Bagian paket legacy `net-tools` (bersama `ifconfig route arp`). Penggantinya `ss` dari `iproute2`, sudah bawaan Ubuntu.

---

## 1. Peta konsep

| Butuh | Tool | Sudut pandang |
|---|---|---|
| Port terbuka di mesin sendiri | `netstat` / `ss` | dari dalam |
| Port yang terlihat dari luar | [nmap](nmap.md) | dari luar |
| Isi paket | [tcpdump](tcpdump.md) | level paket |

Ada di `netstat` tapi tidak di `nmap` dari luar → diblokir firewall.

| Alamat LISTEN | Artinya |
|---|---|
| `127.0.0.1:3000` | hanya dari mesin ini |
| `0.0.0.0:3000` | terbuka ke **jaringan** (temuan keamanan umum bila tidak disengaja) |

Mekanisme: netstat membaca `/proc/net/tcp` (hex, little-endian: `3500007F:0035` = `127.0.0.53:53`). Port bisa dibaca
siapa saja, tapi memetakan socket ke nama proses milik user lain butuh root. `ss` bertanya langsung ke kernel lewat
netlink; di desktop (±30 socket) bedanya tidak terasa.

---

## 2. Perintah harian

| Saya ingin... | netstat | ss (modern) |
|---|---|---|
| Port yang LISTEN | `netstat -tuln` | `ss -tuln` |
| + nama program | `sudo netstat -tulpn` | `sudo ss -tulpn` |
| Siapa memakai port 8080 | `sudo netstat -tulpn \| grep 8080` | `sudo ss -ltnp 'sport = :8080'` |
| Semua koneksi (termasuk ESTABLISHED) | `netstat -tunap` | `ss -tunap` |
| Statistik protokol | `netstat -s` | `ss -s` |
| Tabel routing / interface | `netstat -rn` / `netstat -i` | `ip route` / `ip -br addr` |
| Pantau terus | `netstat -tulpnc` | `watch ss -tuln` |

Hafalan: `-tulpn` = **T**CP **U**DP **L**isten **P**rogram **N**umeric. Lalu `ps -p <PID> -o pid,cmd` untuk melihat prosesnya.

---

## 3. Jebakan

- Kolom Program kosong (`-`) → lupa `sudo`.
- Output lambat → lupa `-n` (reverse DNS per alamat).
- Tidak bisa memindai mesin lain; itu tugas nmap.

---

← `tcpdump.md` · → `openvpn.md`
