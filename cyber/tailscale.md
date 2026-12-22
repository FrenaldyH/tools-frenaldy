# tailscale

> VPN mesh berbasis WireGuard: tiap perangkat dapat alamat `100.x` tetap dan saling tersambung (langsung atau lewat relay) tanpa membuka port di router atau firewall.

Tailscale 1.106.6 dari repo apt resmi. Dipakai untuk SSH dan VS Code Remote-SSH ke VM server magang DPTSI dari mana saja.

---

## 1. Peta konsep

```
tailscale (CLI) ──socket──► tailscaled (daemon, root) ──WireGuard──► perangkat lain
                                      │
                    server koordinasi (login, kunci, daftar perangkat)
                    DERP (relay, dipakai hanya bila sambungan langsung gagal)
```

| Istilah | Artinya |
|---|---|
| tailnet | jaringan privat milik satu akun; isinya perangkat (node) milik akun itu |
| alamat `100.x` | alamat tetap tiap node (rentang `100.64.0.0/10`); tidak berubah walau pindah Wi-Fi |
| MagicDNS | nama host otomatis untuk node, jadi tidak perlu hafal IP |
| DERP | relay milik Tailscale; sambungan tetap terenkripsi end-to-end, tapi jalurnya lebih lambat |
| node sharing | pemilik tailnet lain membagikan **satu mesin** ke akun Anda; muncul sebagai "Shared in", tanpa Anda masuk ke tailnet mereka |

`tailscaled` = kabel virtual yang terpasang terus; `up` mencolok, `down` mencabut.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Lihat perangkat dan status sambungan | `tailscale status` |
| Alamat Tailscale laptop ini | `tailscale ip -4` |
| Cek jalur ke satu mesin (langsung atau relay) | `tailscale ping <nama-atau-ip>` |
| Diagnosa jaringan (jenis NAT, DERP terdekat) | `tailscale netcheck` |
| Matikan sambungan | `sudo tailscale down` |
| Nyalakan lagi | `sudo tailscale up` |
| Izinkan `up`/`down` tanpa sudo | `sudo tailscale set --operator=$USER` |
| Lihat preferensi aktif | `tailscale debug prefs` |
| Status daemon | `systemctl status tailscaled` |

Pada `tailscale ping`, `pong ... via DERP(sin)` = lewat relay Singapura; `via <ip>:<port>` = langsung.
Perintah `up`, `down`, `set --operator` belum saya jalankan di laptop ini (dari dokumentasi resmi).

---

## 3. Mematikan: pilih tingkatnya

| Tingkat | Perintah | Efek | Kembali dengan |
|---|---|---|---|
| 1. Putus sambungan | `sudo tailscale down` | alamat `100.x` hilang, daemon tetap hidup, login tersimpan | `sudo tailscale up` (tanpa login ulang) |
| 2. Matikan daemon | `sudo systemctl stop tailscaled` | semua mati sampai reboot (unit `enabled`, jadi nyala lagi saat boot) | `sudo systemctl start tailscaled` |
| 3. Matikan permanen | `sudo systemctl disable --now tailscaled` | mati dan tidak nyala saat boot | `sudo systemctl enable --now tailscaled` |
| 4. Keluar akun | `sudo tailscale logout` | laptop dilepas dari tailnet; login ulang diperlukan | `sudo tailscale up`, lalu login |

Untuk istirahat sehari-hari cukup tingkat 1. Tingkat 4 hanya bila berhenti memakai.
Setelah `logout`, mesin yang dibagikan ke akun saya seharusnya tetap muncul setelah login ulang (dugaan, belum diuji).

Efek ke pekerjaan: selama mati, alias SSH `dptsi-<akun>-ts` gagal dengan `Connection timed out`, dan sesi VS Code Remote-SSH yang sedang terbuka terputus. Simpan dan `push` pekerjaan dulu.

---

## 4. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Tailscale is stopped` | sudah `down` | `sudo tailscale up` |
| `failed to connect to local Tailscale service` | daemon mati | `sudo systemctl start tailscaled` |
| `up`/`down` ditolak tanpa sudo | operator belum diatur | `sudo tailscale set --operator=$USER` |
| Mesin ada di daftar, tapi `ssh` timeout | mesin tujuan mati, atau Tailscale di laptop `down` | `tailscale ping <mesin>`; cek `tailscale status` |
| Unduhan besar lewat tunnel lambat | jalur lewat DERP: `netcheck` menunjukkan `MappingVariesByDestIP: true` (NAT sulit ditembus) | unduh langsung di server, bukan lewat tunnel |

---

## 5. Jebakan

- `down` ≠ `logout`: `down` hanya memutus sambungan; `logout` melepas perangkat dari akun.
- Daemon `enabled`: Tailscale menyala lagi tiap boot. Mematikan dengan `stop` hanya berlaku sampai reboot.
- Mesin "Shared in" hanya bisa dijangkau satu mesin itu; perangkat lain di tailnet pemiliknya tidak terlihat.
- Alamat `100.x` tidak bisa dipakai tanpa Tailscale menyala di kedua ujung.
- Kunci perangkat kedaluwarsa berkala (bawaan 180 hari, bisa beda per tailnet). Bila `status` meminta login, jalankan `sudo tailscale up`.
- Bersamaan dengan [openvpn3](openvpn3.md) (myITS VPN) belum diuji. Bila rute bentrok, putuskan salah satu.
- Auth key (`tskey-...`) jangan ditaruh di skrip atau repo.

---

## 6. Di setup saya

| Item | Nilai |
|---|---|
| Versi | 1.106.6 |
| Pemasangan | repo apt resmi: `/etc/apt/sources.list.d/tailscale.list` (suite `resolute`) |
| Daemon | `tailscaled`: `enabled` dan `active` |
| Operator | tidak diatur, jadi `up`/`down` butuh `sudo` (dugaan dari `debug prefs`, belum diuji) |
| Preferensi | MagicDNS aktif (`CorpDNS`); `RouteAll` mati; `RunSSH` mati; `ShieldsUp` mati |
| Dipakai untuk | SSH dan Remote-SSH ke VM server DPTSI. Mesinnya dibagikan lewat node sharing dari tailnet lab kampus. Alias di `~/.ssh/dptsi/config`: `dptsi-<akun>-ts` |
| Jalur | lewat DERP Singapura, bukan langsung |

Instalasi:

```bash
curl -fsSL https://pkgs.tailscale.com/stable/ubuntu/$(lsb_release -cs).noarmor.gpg \
  | sudo tee /usr/share/keyrings/tailscale-archive-keyring.gpg >/dev/null
curl -fsSL https://pkgs.tailscale.com/stable/ubuntu/$(lsb_release -cs).tailscale-keyring.list \
  | sudo tee /etc/apt/sources.list.d/tailscale.list
sudo apt update && sudo apt install tailscale
sudo tailscale up        # buka tautan login yang muncul
```

Uninstall total: `sudo tailscale logout` → `sudo apt remove tailscale` →
hapus `/etc/apt/sources.list.d/tailscale.list` dan `/usr/share/keyrings/tailscale-archive-keyring.gpg` → `sudo apt update`.

---

← `openvpn3.md` · → `evillimiter.md`
