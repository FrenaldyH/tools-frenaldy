# openvpn

> Tunnel terenkripsi ke jaringan remote (lab HackTheBox/TryHackMe): muncul interface `tun0`, subnet lab jadi terjangkau.

Tanpa konfigurasi permanen: setiap lab memberi satu berkas `.ovpn` (config + sertifikat + kunci). Selalu butuh `sudo`
karena membuat `tun0`. Untuk myITS VPN lihat [openvpn3](openvpn3.md).

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Connect (biarkan terminal terbuka) | `sudo openvpn ~/Downloads/lab.ovpn` |
| Connect di background | `sudo openvpn --config lab.ovpn --daemon --log ~/ovpn.log` |
| Cek tunnel aktif dan IP saya di lab | `ip addr show tun0` |
| Subnet mana yang lewat VPN | `ip route \| grep tun0` |
| Cek target terjangkau | `ping <ip-lab>` |
| Lihat traffic tunnel | `sudo tcpdump -i tun0` |
| Putus | `Ctrl+C` (foreground) / `sudo pkill openvpn` (daemon) |

Tanda sukses satu-satunya: `Initialization Sequence Completed`.

---

## 2. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Cannot open TUN/TAP dev` | tanpa sudo | `sudo openvpn ...` |
| Tunnel up tapi target tidak terjangkau | rute | `ip route \| grep tun0` harus memuat subnet lab |
| `ssh`/`nmap` ke lab timeout | VPN belum tersambung | cek `tun0` dulu |
| Rute aneh | dua `.ovpn` aktif bersamaan | satu tunnel saja |

---

## 3. Jebakan

- Lab biasanya *split tunnel*: hanya subnet lab lewat `tun0`, browsing tetap lewat `wlp8s0`.
- Menutup terminal mode foreground = koneksi putus.
- Hanya untuk lab latihan atau jaringan milik/izin sendiri.

---

← `netstat.md` · → `openvpn3.md`
