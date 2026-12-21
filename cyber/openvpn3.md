# openvpn3

> Klien OpenVPN generasi 3 (CLI) untuk **myITS VPN**: profil dan sesi dikelola terpisah, tanpa `sudo`, jalan di latar belakang.

OpenVPN3/Linux v27.2 (core 3.11.8). Lab HTB/THM tetap pakai [openvpn](openvpn.md) v2.

---

## 1. Peta konsep

```
openvpn3 (CLI) ──D-Bus──► Config Manager (PROFIL) · Session Manager (SESI → tun + rute) · Log Service (journald)
```

Profil = kontak di buku telepon; sesi = panggilan yang sedang berlangsung. Setelah reboot sesi hilang, profil
`--persistent` tetap ada. Layanan di belakang menyala sendiri lewat D-Bus, jadi "menyalakan VPN" = memulai sesi.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Import profil (sekali) | `openvpn3 config-import --config ~/Documents/VPN/myitsvpn-*.ovpn --name myits --persistent` |
| Connect (minta username + password) | `openvpn3 session-start --config myits` |
| Connect lalu bebaskan terminal | `... session-start --config myits --background` |
| Batas waktu connect | `... session-start --config myits --timeout 30` |
| Status sesi | `openvpn3 sessions-list` (harus `Client connected`) |
| Cek dari sisi jaringan | `ip -br addr \| grep tun` · `ip route \| grep tun` |
| Putus | `openvpn3 session-manage --config myits --disconnect` |
| Pause / lanjut / sambung ulang | `session-manage --config myits --pause` / `--resume` / `--restart` |
| Statistik | `openvpn3 session-stats --config myits` |
| Log langsung | `openvpn3 log --config myits` (tambah `--log-level 6` untuk detail) |
| Riwayat log | `journalctl --since today \| grep openvpn3-service-log` |
| Lihat opsi dan override profil | `openvpn3 config-manage --config myits --show` |
| Ganti protokol/port/server | `config-manage --config myits --proto-override udp` / `--port-override 40003` / `--server-override ...` |
| Cabut override | `config-manage --config myits --unset-override <nama>` (nama dari `--show`; belum diuji) |
| Daftar / hapus profil | `openvpn3 configs-list` / `openvpn3 config-remove --config myits` |
| Bersihkan sesi macet | `openvpn3 session-manage --cleanup` |
| Semua opsi | `openvpn3 <perintah> --help`, `man openvpn3-linux` |

Tab completion sudah terpasang untuk `openvpn3` dan `openvpn3-admin`.

---

## 3. Debug cepat

Baca baris terakhir sebelum `Stopping VPN client` di journald; alasannya hampir selalu tertulis eksplisit.

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Connected` lalu `Compression Error: server pushed compression settings that are not allowed` | myITS mendorong kompresi; OpenVPN3 menolak secara default (risiko serangan VORACLE) | `openvpn3 config-manage --config myits --allow-compression asym` (`asym` = terima terkompresi, tidak mengirim; bila masih gagal: `yes`) |
| `apt` menolak: `dpkg was interrupted` setelah instal | `openvpn-dco-dkms` (rekomendasi) memunculkan dialog MOK Secure Boot lalu terputus | `sudo dpkg --remove openvpn-dco-dkms`; cegah dengan `--no-install-recommends` |
| `A session with this configuration profile is already running` | ada sesi lama, mis. `session-start` dihentikan saat menunggu password; sesinya tetap hidup di Session Manager | cek `sessions-list`, lalu `openvpn3 session-manage --config myits --disconnect` |
| `sessions-list` kosong setelah reboot | sesi memang hilang, profil masih ada | `configs-list`, lalu `session-start` lagi |
| `Client connected` tapi host internal timeout | rute atau DNS | `ip route \| grep tun` |
| Gagal connect | password salah, atau port 40001–40005 diblokir jaringan | cek journald |

---

## 4. Jebakan

- Jangan `sudo openvpn3`: profil milik user yang meng-import (dugaan: dengan sudo profil jadi milik root, belum diuji).
- `systemctl enable openvpn3-session@myits` untuk auto-connect saat boot tidak mendukung login username + password
  (menurut `man openvpn3-systemd`, belum dicoba).
- `config-acl --seal` membuat profil read-only **permanen**.
- Jangan jalankan bersamaan dengan VPN lab HTB (openvpn v2): rute bentrok. Putus satu dulu.
- Berkas `.ovpn` myITS memuat `UV_TOKEN` pribadi dan sertifikat → jangan di-commit atau dibagikan.
  Simpan di `~/Documents/VPN/` (folder `700`, berkas `600`), bukan di `~/Downloads`.

---

## 5. Di setup saya

| Item | Nilai |
|---|---|
| Profil | `myits` (persistent), dari `~/Documents/VPN/myitsvpn-<nrp>@student.its.ac.id.ovpn` |
| Server | `d-vpn.its.ac.id`, TCP, port 40001–40005 bergantian |
| Login | `<nrp>@student.its.ac.id` + password myITS |
| Override | `allow-compression: asym` (stabil ±1 jam 40 menit pada uji pertama) |
| DCO | tidak (modul DKMS tidak dipasang; kernel punya modul `ovpn` bawaan) |
| DNS scope | `global` (bawaan) |
| GUI alternatif | NetworkManager (`network-manager-openvpn-gnome`, openvpn 2.x); kompresi myITS belum diuji di jalur itu |
| Unit systemd | `openvpn3-session@` dan `openvpn3-autoload` (deprecated) disabled; `openvpn3-desktop-session-watcher` aktif (fungsi belum diverifikasi) |

Instalasi (repo resmi, suite `resolute`):

```bash
sudo mkdir -p /etc/apt/keyrings
curl -sSfL https://packages.openvpn.net/packages-repo.gpg | sudo tee /etc/apt/keyrings/openvpn.asc >/dev/null
echo "deb [signed-by=/etc/apt/keyrings/openvpn.asc] https://packages.openvpn.net/openvpn3/debian $(lsb_release -cs) main" \
  | sudo tee /etc/apt/sources.list.d/openvpn3.list
sudo apt update && sudo apt install --no-install-recommends openvpn3-client
```

Uninstall total: `--disconnect` → `config-remove` → `sudo apt remove openvpn3-client` →
hapus `/etc/apt/sources.list.d/openvpn3.list` dan `/etc/apt/keyrings/openvpn.asc` → `sudo apt update`.

---

← `openvpn.md` · → `evillimiter.md`
