# snap

> Pemasang aplikasi ber-sandbox dari Snap Store (Canonical): satu paket membawa dependensinya sendiri dan diperbarui otomatis.

snapd 2.78 (Ubuntu 26.04). Ubuntu memasang beberapa komponennya (Snap Store, firmware-updater) sebagai snap.
Pembanding: [apt](apt.md), [flatpak](flatpak.md).

---

## 1. Peta konsep

| Istilah | Artinya |
|---|---|
| Channel | Jalur versi, mis. `v11/stable` (Postman) atau `latest/stable` (Speedtest) |
| Revisi | Nomor build; revisi lama disimpan di disk (status `disabled`) untuk rollback |
| Runtime snap | `core*`, `gnome-*`, `mesa-*`, `gtk-common-themes`: pustaka bersama, bukan aplikasi |
| Interface/plug | Izin sandbox (`snap connections <app>`) |
| Data aplikasi | `~/snap/<app>/` (±111 MB untuk Postman) |
| Snapshot | Salinan data yang dibuat otomatis saat `snap remove` (kecuali `--purge`) |

Berkas snap berada di `/snap/<app>` dan perintahnya di `/snap/bin/<app>`, bukan di `/usr/bin`; karena itu `dpkg -S` tidak mengenalinya.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Daftar terpasang | `snap list` |
| Termasuk revisi lama | `snap list --all` |
| Info + channel + perintah | `snap info <nama>` |
| Cari | `snap find <kata>` |
| Pasang | `sudo snap install <nama>` |
| Perbarui sekarang | `sudo snap refresh` |
| Lihat izin (interface) | `snap connections <nama>` |
| Copot, **simpan snapshot data** | `sudo snap remove <nama>` |
| Copot, **tanpa snapshot** | `sudo snap remove --purge <nama>` |
| Lihat snapshot tersimpan | `snap saved` |

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `access denied (try with sudo)` | Perintah yang mengubah/membaca pengaturan sistem | Pakai `sudo` |
| `dpkg -S` tidak menemukan program | Program itu snap, bukan `.deb` | `snap list`, `ls -l /snap/bin` |
| Aplikasi tidak bisa membuka file di folder tertentu | Sandbox | `snap connections <nama>`; sambungkan interface yang perlu |
| Disk terpakai banyak oleh `/snap` | Revisi lama menumpuk | Lihat `snap list --all`; hapus per revisi: `sudo snap remove <nama> --revision=<N>` (belum saya coba) |
| Menu aplikasi masih menampilkan app yang sudah dicopot | Ikon tertinggal | Cek `~/.local/share/applications/` |

---

## 4. Jebakan

- `snap remove` **tanpa** `--purge` tetap menyimpan snapshot data (disk terpakai); dengan `--purge` data langsung hilang.
- Pembaruan jalan otomatis di latar belakang, jadi versi bisa berganti sendiri.
- Snap dan `.deb` bisa sama-sama menyediakan satu program; `type -a <nama>` menunjukkan mana yang menang di `PATH`.
- `snap list` menampilkan banyak baris yang bukan aplikasi (runtime); jangan dicopot karena aplikasi lain bergantung padanya.
- Data aplikasi ada di `~/snap/<app>`; tidak ikut hilang kecuali `--purge` atau dihapus manual.

---

## 5. Di setup saya

Dicek 21 Des 2026.

| Snap | Versi / channel | Catatan |
|---|---|---|
| `postman` | 11.71.7 · `v11/stable` | 183 MB; data `~/snap/postman` ±111 MB; lihat [postman](../dev/postman.md) |
| `speedtest` | 1.2.0 · `latest/stable` | lihat [speedtest](../cyber/speedtest.md); data `~/snap/speedtest` 24 KB |
| `snap-store` | channel `2/stable/…` | bawaan Ubuntu |
| `firmware-updater` | channel `1/stable/…` | bawaan Ubuntu |
| Runtime | `core18`, `core22`, `core24`, `gnome-3-28-1804`, `gnome-46-2404`, `gtk-common-themes`, `mesa-2404`, `bare`, `snapd`, `snapd-desktop-integration`, `desktop-security-center`, `prompting-client` | Jangan dicopot |

Revisi lama (`disabled`): 11. Snapshot tersimpan: tidak ada (`snap saved`).

---

← `apt.md` · → `flatpak.md`
