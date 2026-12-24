# notion

> Aplikasi desktop Notion (catatan, dokumen, proyek, database) — klien Electron dari repo resmi Notion.

Terpasang sebagai [flatpak](../package-manager/flatpak.md) mode user: `com.notion.app.desktop.notion`, branch `stable`, ±388 MB,
remote `notion-origin` (`app.linux-packages.notion.com`). Bukan dari Flathub dan bukan apt.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Buka | menu aplikasi, atau `flatpak run com.notion.app.desktop.notion` |
| Update | `flatpak update com.notion.app.desktop.notion` |
| Lihat versi/info | `flatpak info com.notion.app.desktop.notion` |
| Lihat izin sandbox | `flatpak info --show-permissions com.notion.app.desktop.notion` |
| Copot (data ikut dihapus) | `flatpak uninstall --delete-data com.notion.app.desktop.notion` |
| Lokasi data/cache app | `~/.var/app/com.notion.app.desktop.notion/` (terbentuk setelah dijalankan pertama kali) |

---

## 2. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| Tidak muncul di menu aplikasi / ikon GNOME | Flatpak dipasang setelah sesi login; `gnome-shell` belum tahu folder `exports` flatpak | **Logout lalu login lagi.** Bisa dijalankan dulu lewat `flatpak run …` |
| Klik file `.md` malah membuka Notion | `.desktop` Notion mendaftar `text/markdown` dan sekarang jadi pembuka bawaan | `xdg-mime default <editor>.desktop text/markdown` (cek: `xdg-mime query default text/markdown`) |
| Link `notion://` dibuka di app yang salah | Notion juga pemegang skema `notion://` dan `notion-agents://` | `xdg-mime query default x-scheme-handler/notion` |
| Notion tak bisa baca file di luar home | Sandbox | `flatpak override --user --filesystem=<path> com.notion.app.desktop.notion` |

---

## 3. Jebakan

- Izin sandbox-nya longgar: akses penuh `home`, `devices=all`, dan boleh bicara ke `org.freedesktop.Flatpak`. Anggap
  ini app biasa, bukan app terisolasi.
- `flatpak update` tanpa argumen juga menarik runtime lain; tak masalah, tapi unduhan bisa besar.
- Setelah pemasangan, tipe file `.md` otomatis jadi milik Notion; ini mengubah perilaku klik dua kali di file manager.

---

## 4. Di setup saya

Flatpak mode user · app ID `com.notion.app.desktop.notion` · pembuka bawaan `text/markdown` dan `notion://` = Notion
(per 2026-12-21). Folder data `~/.var/app/com.notion.app.desktop.notion` belum ada saat dicatat (belum pernah dijalankan).

Tugas: database `College` dan `Life`, digabung di halaman *Gabungan*. Koneksi API `fren-ubuntu` (24 Des 2026) dipakai [panel-pintas](panel-pintas.md)
untuk menampilkan, mencentang, dan menambah tugas dari panel atas.

---

← `staruml.md` · → `README.md` (indeks)
