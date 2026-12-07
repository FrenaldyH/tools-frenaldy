# openvpn3

> Klien VPN generasi 3 dari OpenVPN untuk Linux — murni CLI, dipakai untuk konek ke **myITS VPN**.

---

# 🎯 Tujuan

Membangun tunnel VPN terenkripsi dari laptop ke server VPN lewat file profil `.ovpn`,
dengan cara kerja yang berbeda dari `openvpn` klasik (v2):

- **Profil** (konfigurasi) dan **sesi** (koneksi yang sedang jalan) dikelola terpisah.
- Tidak perlu `sudo` untuk memakainya — yang berjalan sebagai root/`_openvpn` adalah
  layanan di belakangnya, bukan perintah yang saya ketik.
- Koneksi berjalan di latar belakang, jadi menutup terminal tidak memutus VPN.

Bagi saya kegunaan utamanya: **akses jaringan kampus ITS** lewat myITS VPN.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Butuh akses layanan internal ITS dari luar jaringan kampus.
- Profil VPN memakai **username + password** (`auth-user-pass`), bukan hanya sertifikat.
- Ingin satu profil dipakai berulang tanpa mengetik path `.ovpn` setiap kali.
- Ingin mengatur opsi per profil (kompresi, protokol, port, DNS) tanpa mengedit file `.ovpn`.

Contoh:

> "Saya sudah punya file `.ovpn` dari myITS, bagaimana connect?"

↓

```bash
openvpn3 config-import --config ~/Downloads/myitsvpn-*.ovpn --name myits --persistent
openvpn3 session-start --config myits
```

---

# ❌ Kapan TIDAK digunakan?

- Lab HackTheBox / TryHackMe → pakai `openvpn` (lihat `openvpn.md`), alurnya sudah saya catat di sana.
- Butuh **tombol GUI** → `openvpn3-client` tidak punya GUI (lihat bagian Integrasi).
- Butuh konek **otomatis saat boot** dengan profil yang minta password → tidak didukung (lihat Kesalahan).

| Tujuan | Tool |
|--------|------|
| VPN kampus (username + password) | `openvpn3` |
| Lab HTB/THM (file `.ovpn` + sertifikat) | `openvpn` |
| VPN dengan tombol di panel GNOME | NetworkManager |
| Scan port target | `nmap` |

---

# 🧠 Mental Model

```
  openvpn3 (CLI)  ──D-Bus──►  Config Manager   ← menyimpan PROFIL
                       │
                       ├────►  Session Manager ← mengelola SESI
                       │            │
                       │            ▼
                       │       Backend client (jalan sebagai user _openvpn)
                       │            │
                       │            ▼
                       │       Net Config ──► membuat interface tun + rute
                       │
                       └────►  Log Service    ← catatan ke journald
```

Analogi: **profil = kontak di buku telepon**, **sesi = panggilan yang sedang berlangsung**.

- Menghapus kontak tidak otomatis menutup panggilan yang sedang jalan.
- Panggilan bisa diputus, di-pause, dan dilanjut tanpa menghapus kontaknya.
- Setelah reboot, panggilan hilang tapi kontak (profil `--persistent`) tetap ada.

Layanan di belakang layar **tidak perlu dinyalakan manual**: mereka diaktifkan otomatis
lewat D-Bus saat dibutuhkan, dan log service berhenti sendiri setelah idle 10 menit.
Karena itu "mengaktifkan openvpn3" sebenarnya hanya berarti **memulai sesi**.

---

# ⚙️ Konfigurasi Saya

## Instalasi

Paket `openvpn3-client` tidak ada di repo bawaan Ubuntu. Saya memakai repo resmi OpenVPN:

```bash
sudo apt install apt-transport-https curl
sudo mkdir -p /etc/apt/keyrings
curl -sSfL https://packages.openvpn.net/packages-repo.gpg | sudo tee /etc/apt/keyrings/openvpn.asc >/dev/null
echo "deb [signed-by=/etc/apt/keyrings/openvpn.asc] https://packages.openvpn.net/openvpn3/debian $(lsb_release -cs) main" \
  | sudo tee /etc/apt/sources.list.d/openvpn3.list
sudo apt update
sudo apt install --no-install-recommends openvpn3-client
```

Kenapa `--no-install-recommends`: `openvpn3-client` hanya **merekomendasikan** `openvpn-dco-dkms`
(modul kernel yang dikompilasi di laptop). Dengan Secure Boot aktif, paket itu memunculkan
dialog MOK dan bisa membuat `dpkg` macet (lihat Kesalahan). Kernel saya juga sudah punya
modul `ovpn` bawaan, jadi paket DKMS tidak diperlukan.

## Keadaan saat ini

| Item | Nilai |
|------|-------|
| Versi | OpenVPN3/Linux v27.2 (core 3.11.8) |
| Repo | `packages.openvpn.net/openvpn3/debian`, suite `resolute` |
| Nama profil | `myits` (persistent) |
| File sumber | `~/Downloads/myitsvpn-<nrp>@student.its.ac.id.ovpn` |
| Server | `d-vpn.its.ac.id`, TCP, port `40001`–`40005` (dicoba bergantian) |
| Autentikasi | `auth-user-pass` — username `<nrp>@student.its.ac.id` + password myITS |
| Override | `allow-compression: asym` |
| Data Channel Offload | No (modul DKMS tidak dipasang) |
| DNS Resolver Scope | `global` (default) |

Lihat keadaan sebenarnya kapan saja:

```bash
openvpn3 config-manage --config myits --show
```

## Kenapa perlu `allow-compression asym`

Server myITS mendorong (push) pengaturan **kompresi data** ke klien. OpenVPN 3 menolak
kompresi secara default karena kompresi di dalam tunnel terenkripsi bisa dieksploitasi
(serangan VORACLE: isi data ditebak dari perubahan ukuran paket).

Tanpa override, hasilnya:

```
Connected: ...
Compression Error: server pushed compression settings that are not allowed
Stopping VPN client
```

Login sebenarnya **sudah berhasil**, tapi klien memutus sendiri. Perbaikannya:

```bash
openvpn3 config-manage --config myits --allow-compression asym
```

| Nilai | Arti |
|-------|------|
| `no` | Tolak kompresi (default, gagal di myITS) |
| `asym` | Terima data terkompresi dari server, tapi **tidak mengirim** data terkompresi |
| `yes` | Kompresi dua arah penuh |

Saya pakai `asym` karena paling aman yang masih cukup. Terbukti: koneksi stabil
dari 17:34 sampai sekitar 19:17 pada percobaan pertama setelah override dipasang.
Kalau suatu saat masih gagal dengan `Compression Error`, naikkan ke `yes`.

## Catatan keamanan file `.ovpn`

File `.ovpn` myITS memuat `UV_TOKEN` (token pribadi untuk akun saya) dan sertifikat.
Jangan di-commit ke git dan jangan dikirim ke orang lain.

---

# ⭐ Level 1 (Wajib)

## Import profil (sekali saja)

```bash
openvpn3 config-import --config ~/Downloads/myitsvpn-*.ovpn --name myits --persistent
```

`--persistent` membuat profil bertahan setelah layanan restart / laptop reboot.
Tanpa itu, profil hilang dan harus di-import ulang.

---

## Connect (mengaktifkan)

```bash
openvpn3 session-start --config myits
```

Akan muncul prompt `Auth User name` dan `Auth Password`. Prompt kembali ke shell setelah
koneksi terbentuk (butuh beberapa detik sampai puluhan detik, tergantung ketikan dan jaringan).

---

## Cek status

```bash
openvpn3 sessions-list
```

Kalau berhasil, ada entri sesi dengan status `Client connected`.
Kalau tertulis `No sessions available`, berarti tidak ada VPN yang aktif.

Cek dari sisi jaringan:

```bash
ip -br addr | grep tun
ip route | grep tun
```

---

## Disconnect (mematikan)

```bash
openvpn3 session-manage --config myits --disconnect
```

Profil `myits` tetap tersimpan, jadi bisa connect lagi kapan saja.

---

## Lihat log kalau gagal

```bash
openvpn3 log --config myits
```

Log hanya tampil **selama** perintah ini berjalan (streaming). Untuk riwayat yang
sudah lewat, baca journald:

```bash
journalctl --since today | grep openvpn3-service-log
```

---

# 🚀 Level 2 (Sering)

## Pause dan resume

```bash
openvpn3 session-manage --config myits --pause
openvpn3 session-manage --config myits --resume
```

Pause menahan tunnel tanpa menghapus sesi. Berguna saat sementara butuh jalur langsung.

---

## Reconnect tanpa mengetik ulang password

```bash
openvpn3 session-manage --config myits --restart
```

---

## Connect lalu bebaskan terminal

```bash
openvpn3 session-start --config myits --background
```

`--background` memindahkan koneksi ke latar belakang **setelah** kredensial diberikan.

---

## Batasi waktu tunggu koneksi

```bash
openvpn3 session-start --config myits --timeout 30
```

Default-nya tak terbatas (menunggu selamanya kalau server tidak merespons).

---

## Lihat statistik sesi

```bash
openvpn3 session-stats --config myits
```

Menampilkan byte masuk/keluar dan counter lainnya.

---

## Naikkan detail log (debug)

```bash
openvpn3 log --config myits --log-level 6
openvpn3 session-manage --config myits --log-level 6
```

Level `1`–`6`, makin besar makin detail. Default tampilan log adalah `4`.

---

## Ganti server / port / protokol tanpa mengedit `.ovpn`

```bash
openvpn3 config-manage --config myits --proto-override udp
openvpn3 config-manage --config myits --port-override 40003
openvpn3 config-manage --config myits --server-override d-vpn.its.ac.id
```

Cabut override-nya:

```bash
openvpn3 config-manage --config myits --unset-override port
```

> Nama override untuk `--unset-override` belum saya uji. Lihat daftar nama yang dipakai
> lewat `config-manage --show` (bagian `Overrides`).

---

## Lihat isi profil

```bash
openvpn3 config-dump --config myits
openvpn3 config-dump --config myits --json
```

---

## Beri nama ulang / tag profil

```bash
openvpn3 config-manage --config myits --rename kampus
openvpn3 config-manage --config myits --tag kampus
openvpn3 configs-list --filter-tag kampus
```

---

## Hapus profil

```bash
openvpn3 config-remove --config myits
```

Akan meminta konfirmasi. Tambah `--force` untuk melewatinya.

---

## Bersihkan sesi yang macet

```bash
openvpn3 session-manage --cleanup
```

---

# 📚 Referensi Lengkap Opsi

Diambil dari `openvpn3 <perintah> --help` (v27.2). Dua bentuk yang sering dipakai untuk
menunjuk target: `--config NAMA` (nama profil) dan `--path PATH` (path D-Bus).

## Daftar perintah

| Perintah | Fungsi |
|----------|--------|
| `help` | Tampilkan bantuan |
| `shell-completion` | Data untuk autocompletion shell |
| `version` | Versi program |
| `config-import` | Import profil `.ovpn` |
| `config-manage` | Ubah properti / override profil |
| `config-acl` | Atur hak akses profil |
| `config-dump` | Tampilkan isi profil |
| `config-remove` | Hapus profil |
| `configs-list` | Daftar profil |
| `session-start` | Mulai sesi VPN |
| `session-manage` | Pause, resume, restart, disconnect sesi |
| `session-auth` | Lanjutkan permintaan autentikasi yang sedang berjalan |
| `session-acl` | Atur hak akses sesi |
| `session-stats` | Statistik sesi |
| `sessions-list` | Daftar sesi |
| `log` | Streaming log |

## config-import

| Opsi | Fungsi |
|------|--------|
| `-c`, `--config FILE` | File yang di-import |
| `-n`, `--name NAMA` | Nama profil (default: nama file) |
| `-p`, `--persistent` | Bertahan setelah layanan restart |
| `--tag TAG` | Tambah tag |

## config-manage

Penunjuk profil: `-o`/`--path`, `--config-path`, `-c`/`--config`.

| Opsi | Fungsi |
|------|--------|
| `-r`, `--rename NAMA` | Ganti nama profil |
| `--tag TAG` / `--remove-tag TAG` | Tambah / hapus tag |
| `-s`, `--show` | Tampilkan opsi saat ini |
| `--exists` | Cek apakah profil ada |
| `--quiet` | Diam kecuali perlu |
| `--dco true\|false` | Data Channel Offload di kernel |
| `--server-override NILAI` | Konek ke server lain |
| `--port-override NILAI` | Ganti port remote |
| `--proto-override tcp\|udp` | Ganti protokol |
| `--ipv6 yes\|no\|default` | Kebijakan IPv6 |
| `--persist-tun true\|false` | Pertahankan interface tun saat reconnect |
| `--log-level 1-6` | Menimpa `verb` pada profil |
| `--dns-fallback-google true\|false` | Fallback ke DNS Google |
| `--dns-setup-disabled true\|false` | Jangan atur DNS dari VPN |
| `--dns-scope global\|tunnel` | Domain mana yang boleh ditanyakan ke DNS VPN |
| `--dns-sync-lookup true\|false` | Lookup DNS sinkron |
| `--auth-fail-retry true\|false` | Coba lagi saat autentikasi gagal |
| `--allow-compression no\|asym\|yes` | Mode kompresi |
| `--enable-legacy-algorithms true\|false` | Izinkan algoritma lawas |
| `--tls-version-min tls_1_0\|tls_1_1\|tls_1_2\|tls_1_3` | TLS minimum control channel |
| `--tls-cert-profile legacy\|preferred\|suiteb` | Profil TLS control channel |
| `--proxy-host`, `--proxy-port` | HTTP proxy |
| `--proxy-username`, `--proxy-password` | Kredensial proxy |
| `--proxy-auth-cleartext true\|false` | Autentikasi proxy cleartext |
| `--enterprise-profile NILAI` | Profil enterprise (device posture) |
| `--automatic-restart no\|on-failure` | Kebijakan restart proses backend |
| `--unset-override NAMA` | Cabut satu override |

## config-acl

| Opsi | Fungsi |
|------|--------|
| `-s`, `--show` | Tampilkan ACL |
| `-G`, `--grant UID\|user` | Beri akses ke user |
| `-R`, `--revoke UID\|user` | Cabut akses user |
| `--public-access true\|false` | Buka untuk semua user |
| `-T`, `--transfer-owner-session true\|false` | Pindahkan kepemilikan ke sesi saat start |
| `--lock-down true\|false` | User lain hanya bisa memakai, tidak bisa membaca isi |
| `-S`, `--seal` | Jadikan profil **permanen read-only** (tidak bisa dibatalkan) |

## config-dump

| Opsi | Fungsi |
|------|--------|
| `-j`, `--json` | Keluaran JSON |

## config-remove

| Opsi | Fungsi |
|------|--------|
| `--force` | Hapus tanpa konfirmasi |

## configs-list

| Opsi | Fungsi |
|------|--------|
| `--count` | Hanya jumlah profil |
| `--json` | Keluaran JSON |
| `-v`, `--verbose` | Informasi lebih lengkap |
| `--filter-config PREFIX` | Filter nama berawalan |
| `--filter-tag TAG` | Filter tag |
| `--filter-owner USER` | Filter pemilik |

## session-start

| Opsi | Fungsi |
|------|--------|
| `-c`, `--config NAMA/FILE` | Profil (nama yang sudah di-import, atau file langsung) |
| `-p`, `--config-path PATH` | Path D-Bus profil yang sudah di-import |
| `--persist-tun` | Tunnel mulus saat reconnect (butuh `--config`) |
| `--timeout DETIK` | Batas waktu koneksi (default: tak terbatas) |
| `--background` | Pindah ke latar belakang setelah kredensial diberikan |
| `--dco BOOL` | Pakai Data Channel Offload |

## session-manage

Penunjuk sesi: `-o`/`--path`, `--session-path`, `-c`/`--config`, `-I`/`--interface`.

| Opsi | Fungsi |
|------|--------|
| `--log-level[=N]` | Lihat / ubah level log sesi yang berjalan |
| `--timeout DETIK` | Batas waktu untuk resume dan restart |
| `-P`, `--pause` | Pause sesi |
| `-R`, `--resume` | Lanjutkan sesi yang di-pause |
| `--restart` | Putus lalu sambung ulang |
| `-D`, `--disconnect` | Putuskan sesi |
| `--cleanup` | Bersihkan sesi basi |

## session-auth

| Opsi | Fungsi |
|------|--------|
| `--auth-req ID` | Lanjutkan permintaan autentikasi dengan ID tertentu |

## session-acl

Penunjuk sesi sama seperti `session-manage`.

| Opsi | Fungsi |
|------|--------|
| `-s`, `--show` | Tampilkan ACL |
| `-G`, `--grant UID\|user` | Beri akses |
| `-R`, `--revoke UID\|user` | Cabut akses |
| `--public-access true\|false` | Buka untuk semua user |
| `--allow-log-access true\|false` | User yang diberi akses boleh membaca log sesi |

## session-stats

| Opsi | Fungsi |
|------|--------|
| `-j`, `--json` | Keluaran JSON |

## log

| Opsi | Fungsi |
|------|--------|
| `--session-path PATH` | Log untuk satu sesi |
| `-c`, `--config NAMA` | Alternatif: tunjuk lewat nama profil |
| `-I`, `--interface IF` | Alternatif: tunjuk lewat nama interface tun |
| `--log-level N` | Tingkat detail (default: 4) |

## openvpn3-admin (administrasi layanan)

| Perintah | Fungsi |
|----------|--------|
| `variables --machine-id` | Machine-ID yang dikirim ke server VPN |
| `journal` | Baca entri log dari journal (`--since`, `--json`, `--path`, `--pid`, dll) |
| `log-service` | Atur log service (`--log-level`, `--timestamp`, `--list-subscriptions`, `--config-show`, dll) |
| `sessionmgr-service --list-sessions` | Daftar semua sesi beserta pemiliknya |
| `netcfg-service` | Atur layanan net config (butuh root) |
| `init-config --write-configs` | Deteksi otomatis & tulis konfigurasi awal (butuh root) |

## Unit systemd

| Unit | Status di laptop saya | Catatan |
|------|----------------------|---------|
| `openvpn3-session@.service` | disabled | Template: satu sesi per profil, mis. `openvpn3-session@myits` |
| `openvpn3-autoload.service` | disabled | **Deprecated**, digantikan `openvpn3-session@` |
| `openvpn3-desktop-session-watcher.service` | enabled (user unit) | Aktif otomatis, fungsi persisnya belum saya verifikasi |

## Man page

```bash
man openvpn3-linux        # gambaran umum
man openvpn3-admin
man openvpn3-systemd      # unit openvpn3-session@
man openvpn3-autoload
```

---

# 💻 Workflow

Mau akses jaringan kampus

↓

```bash
openvpn3 session-start --config myits
```

↓

Isi username `<nrp>@student.its.ac.id` dan password myITS

↓

```bash
openvpn3 sessions-list
```

↓

Pastikan `Client connected`, lalu pakai layanan yang dibutuhkan

↓

Selesai:

```bash
openvpn3 session-manage --config myits --disconnect
```

---

## Kalau gagal

```bash
journalctl --since today | grep openvpn3-service-log
```

Cari baris terakhir sebelum `Stopping VPN client`. Penyebab yang sudah pernah terjadi:
`Compression Error` (lihat Konfigurasi), password salah, atau port 40001–40005 diblokir jaringan.

---

# 🤝 Integrasi

## openvpn (v2)

Dua klien ini berbeda dan **tidak boleh jalan bersamaan** untuk dua VPN sekaligus:
rute jaringan bisa bentrok. Alurnya: selesai dengan lab HTB (`openvpn.md`) →
putus dulu → baru connect myITS dengan `openvpn3`.

---

## NetworkManager (alternatif GUI)

`network-manager-openvpn-gnome` sudah terpasang di laptop ini, dan memakai `openvpn` 2.x.
Cara pakai: Settings → Network → VPN → **+** → *Import from file…* → pilih `.ovpn`.

Kekurangannya: penanganan kompresi dari server myITS belum pernah saya uji di jalur ini.
Karena itu `openvpn3` tetap jalur utama.

---

## ip, ping, ssh

Setelah tunnel aktif, `ip route | grep tun` memastikan rute lewat tunnel, lalu `ping`
atau `ssh` ke host internal bisa dipakai. Kalau timeout padahal sesi `Client connected`,
hampir selalu masalahnya di routing atau DNS, bukan di VPN-nya.

---

## journalctl

Log layanan openvpn3 masuk ke journald, jadi riwayat koneksi yang sudah lewat tetap
bisa dibaca lewat `journalctl` (lihat Workflow).

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira koneksi gagal karena password, padahal log menunjukkan `Connected` lalu
`Compression Error`.

Login berhasil, klien yang memutus karena menolak kompresi dari server.
Perbaikan: `openvpn3 config-manage --config myits --allow-compression asym`.

---

## Salah

Memasang `openvpn3-client` dengan Secure Boot aktif lalu menutup dialog password MOK.

`openvpn-dco-dkms` ikut terpasang (rekomendasi, bukan kewajiban) dan memunculkan dialog
MOK. Kalau proses terputus di situ, `dpkg` tertinggal di status `iF` (half-configured)
dan `apt` menolak semua perintah dengan pesan `dpkg was interrupted`.

Perbaikan tanpa dialog dan tanpa reboot:

```bash
sudo dpkg --remove openvpn-dco-dkms
```

`apt remove` tidak bisa dipakai lebih dulu karena `apt` menolak jalan selama dpkg
belum bersih. Pencegahan: pasang dengan `--no-install-recommends`.

---

## Salah

Mengira `sessions-list` kosong berarti profil hilang.

Setelah reboot, **sesi** hilang tapi **profil** `--persistent` tetap ada. Cek dengan
`openvpn3 configs-list`, lalu `session-start` lagi.

---

## Salah

Ingin konek otomatis saat boot dengan `systemctl enable openvpn3-session@myits`.

Menurut man page `openvpn3-systemd`, unit itu **belum mendukung profil yang butuh
autentikasi selain sertifikat X.509**. myITS memakai username + password, jadi
jalur ini tidak cocok. Ini dari dokumentasi, belum saya coba sendiri.

---

## Salah

Memakai `sudo openvpn3 ...`.

Tidak perlu. Perintahnya dijalankan sebagai user biasa, dan profil dimiliki user yang
meng-import (cek dengan `openvpn3 config-acl --config myits --show`). Memakai `sudo`
kemungkinan membuat profil milik root yang tidak terlihat dari akun biasa
(dugaan dari model ACL, belum saya uji).

---

## Salah

Mengira `--seal` pada `config-acl` bisa dibatalkan.

`--seal` membuat profil **permanen read-only**. Jangan dipakai kecuali memang itu tujuannya.

---

# 🎨 Filosofi Saya

VPN kampus dipakai untuk keperluan akademik sesuai **syarat dan ketentuan myITS VPN**.
Akun dan token di profil `.ovpn` itu identitas pribadi — tidak dibagikan, dan tidak masuk repo.

---

# 🧠 Tips

Tanda sukses yang bisa dipercaya adalah `Client connected` di `sessions-list` **dan**
rute `tun` di `ip route`, bukan sekadar prompt yang kembali ke shell.

Kalau `session-start` selesai tapi `sessions-list` kosong, jangan menebak: baca baris
terakhir sebelum `Stopping VPN client` di journald. Hampir selalu ada alasan eksplisit di sana.

Ketik `openvpn3 ` lalu tekan Tab — autocompletion bash sudah terpasang untuk `openvpn3`
dan `openvpn3-admin`.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Import profil | `openvpn3 config-import --config FILE --name myits --persistent` |
| Connect | `openvpn3 session-start --config myits` |
| Connect lalu bebaskan terminal | `openvpn3 session-start --config myits --background` |
| Cek sesi | `openvpn3 sessions-list` |
| Putus | `openvpn3 session-manage --config myits --disconnect` |
| Pause / lanjut | `openvpn3 session-manage --config myits --pause` / `--resume` |
| Reconnect | `openvpn3 session-manage --config myits --restart` |
| Statistik | `openvpn3 session-stats --config myits` |
| Lihat log | `openvpn3 log --config myits` |
| Riwayat log | `journalctl --since today \| grep openvpn3-service-log` |
| Izinkan kompresi server | `openvpn3 config-manage --config myits --allow-compression asym` |
| Lihat opsi profil | `openvpn3 config-manage --config myits --show` |
| Daftar profil | `openvpn3 configs-list` |
| Hapus profil | `openvpn3 config-remove --config myits` |
| Bersihkan sesi macet | `openvpn3 session-manage --cleanup` |
| Hapus paket DKMS yang macet | `sudo dpkg --remove openvpn-dco-dkms` |

## Uninstall total

```bash
openvpn3 session-manage --config myits --disconnect   # putus dulu
openvpn3 config-remove --config myits                 # hapus profil
sudo apt remove openvpn3-client                       # copot paket
sudo rm /etc/apt/sources.list.d/openvpn3.list /etc/apt/keyrings/openvpn.asc   # lepas repo + kunci
sudo apt update
```

---

# 📖 Sebelumnya

← `openvpn.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `cyber/` untuk saat ini.
