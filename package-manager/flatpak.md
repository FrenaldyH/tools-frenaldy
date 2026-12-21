# flatpak

> Pemasang aplikasi desktop yang dibungkus sandbox: tiap app membawa runtime-nya sendiri, terpisah dari paket apt.

Flatpak 1.16.6 (dari apt), instalasi **mode user** di `~/.local/share/flatpak` (tanpa sudo). Remote: `flathub`
dan `notion-origin` (repo resmi Notion). Runtime bersama `org.freedesktop.Platform` 25.08 + driver GL/NVIDIA.

---

## 1. Peta konsep

| Istilah | Artinya |
|---|---|
| App ID | Nama unik terbalik, mis. `com.notion.app.desktop.notion` — dipakai di semua perintah |
| Remote | Sumber unduhan (Flathub, repo vendor) |
| Runtime | Pustaka dasar yang dipakai bersama banyak app; paling besar di disk |
| Sandbox | App hanya melihat izin yang dideklarasikan (`flatpak info --show-permissions`) |
| user vs system | `--user` di `~/.local/share/flatpak`; system di `/var/lib/flatpak` (butuh sudo) |

Data tiap app ada di `~/.var/app/<App ID>/`, terpisah dari `~/.config` biasa.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Cari app | `flatpak search <nama>` |
| Pasang dari Flathub | `flatpak install --user flathub <App ID>` |
| Jalankan | `flatpak run <App ID>` (atau dari menu aplikasi) |
| Daftar app terpasang | `flatpak list --app` |
| Daftar termasuk runtime + ukuran | `flatpak list --columns=application,name,size` |
| Update semua | `flatpak update` |
| Info + izin satu app | `flatpak info <App ID>` · `flatpak info --show-permissions <App ID>` |
| Lihat remote | `flatpak remotes --columns=name,options,url` |
| Copot app | `flatpak uninstall <App ID>` |
| Copot sekaligus datanya | `flatpak uninstall --delete-data <App ID>` |
| Bersihkan runtime yang tak terpakai | `flatpak uninstall --unused` |

---

## 3. Izin (sandbox)

| Saya ingin... | Perintah |
|---|---|
| Lihat izin efektif | `flatpak info --show-permissions <App ID>` |
| Cabut akses ke seluruh home | `flatpak override --user --nofilesystem=home <App ID>` |
| Beri akses satu folder | `flatpak override --user --filesystem=~/Documents <App ID>` |
| Lihat override milik saya | `flatpak override --user --show <App ID>` |
| Batalkan semua override | `flatpak override --user --reset <App ID>` |

Override tersimpan di `~/.local/share/flatpak/overrides/`. Nilai `home` dan `org.freedesktop.Flatpak=talk`
pada izin sebuah app berarti sandbox-nya longgar.

---

## 4. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| App baru tidak muncul di menu/Activities | Sesi login dimulai **sebelum** flatpak dipasang, jadi `gnome-shell` belum punya `XDG_DATA_DIRS` flatpak | Logout lalu login lagi (atau reboot) |
| `flatpak run` jalan tapi tidak ada ikon di menu | Sama seperti di atas | Sama |
| Gagal unduh, `No remote refs found` | Remote belum ditambahkan | `flatpak remotes`; tambah dengan `flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo` |
| Disk cepat penuh | Runtime lama menumpuk | `flatpak uninstall --unused` |
| App tidak bisa buka file di folder tertentu | Sandbox tidak punya izin ke folder itu | `flatpak override --user --filesystem=<folder> <App ID>` |

---

## 5. Jebakan

- Mode `--user` dan system punya daftar terpisah: `flatpak list` menampilkan keduanya, tapi `update`/`uninstall` perlu `--user` bila app-nya di sana.
- Perintah tanpa `--user` pada app mode user bisa meminta sudo atau mencari di tempat yang salah.
- Ukuran total (±2,4 GB di sini) sebagian besar runtime dan driver GL, bukan app-nya.
- App Flatpak terpasang tidak muncul di `apt list`/`dpkg -l`; kelola hanya lewat `flatpak`.
- `.desktop`-nya bisa mendaftarkan diri sebagai pembuka tipe file (lihat [notion](../desktop/notion.md): jadi pembuka `.md`).

---

## 6. Di setup saya

Mode user · remote `flathub` + `notion-origin` (no-enumerate) · runtime 25.08 + Mesa + NVIDIA 595.112.07
+ VAAPI Intel/NVIDIA + codecs-extra + tema Yaru-sage-dark · app terpasang: [notion](../desktop/notion.md).

---

← `snap.md` · → `README.md` (indeks)
