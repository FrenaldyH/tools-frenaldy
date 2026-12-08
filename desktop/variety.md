# variety

> Daemon pengganti wallpaper otomatis: unduh gambar dari Bing, NASA APOD, Earth View, Unsplash, lalu pasang ke GNOME.

Autostart saat login. Variety tidak menggambar apa-apa: ia mengunduh berkas lalu menulis ke
`gsettings org.gnome.desktop.background` (sama seperti mengganti lewat Settings).

---

## 1. Perintah harian (daemon harus berjalan)

| Saya ingin... | Perintah |
|---|---|
| Berikutnya / sebelumnya | `variety -n` / `variety -p` |
| Simpan ke favorit / buang | `variety --favorite` / `variety --trash` |
| Path wallpaper aktif / sumber dan kredit | `variety --get` / `variety --meta` |
| Jeda / lanjut otomatis | `variety --toggle-pause` |
| Pasang gambar tertentu (path absolut) | `variety --set ~/Pictures/gambar.jpg` |
| Kutipan berikutnya | `variety --quotes-next` |
| Matikan daemon | `variety --quit` |
| Cek daemon jalan | `pgrep -a variety` |
| Ukuran unduhan | `du -sh ~/.config/variety/Downloaded/` |
| Wallpaper menurut GNOME | `gsettings get org.gnome.desktop.background picture-uri` |

---

## 2. Jebakan

- Perintah tidak berefek → daemon belum jalan.
- `--set ./gambar.jpg` (relatif) tidak bekerja.
- `Downloaded/` tersembunyi di `~/.config` dan terus membengkak → pangkas berkala atau perbesar interval.

---

## 3. Di setup saya

Konfigurasi `~/.config/variety/variety.conf`: ganti tiap 300 detik, tidak ganti saat login, kutipan aktif, jam mati.
Folder: `Downloaded/` (per sumber) · `Favorites/` · `Fetched/` (URL manual) · `wallpaper/` (yang aktif).
Dependensi: ImageMagick (efek), `fortunes-min` (kutipan).

---

← `README.md` (indeks) · → `blanket.md`
