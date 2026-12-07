# variety

> Wallpaper changer otomatis — mengunduh dan mengganti wallpaper dari berbagai sumber online.

---

# 🎯 Tujuan

Mengganti wallpaper desktop secara otomatis dalam interval tertentu,
dengan gambar yang diunduh sendiri dari sumber seperti Bing, NASA APOD,
Unsplash, dan Earth View.

Berjalan sebagai daemon di background, dikendalikan lewat tray icon atau CLI.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Ingin wallpaper berganti otomatis tanpa mengurusnya manual.
- Ingin wallpaper berkualitas dari sumber kurasi (Bing, NASA).
- Ingin menyimpan gambar bagus ke Favorites untuk dipakai lagi.

Variety berjalan otomatis saat login (autostart aktif).

---

# ❌ Kapan TIDAK digunakan?

Variety bukan:

- Image viewer → gunakan Loupe / Shotwell.
- Image editor → gunakan GIMP.
- Screenshot tool → gunakan GNOME Snapshot.

Variety hanya mengurus **wallpaper**.

---

# 🧠 Mental Model

```
   Variety (daemon, autostart)
            │
            ▼
   Unduh gambar dari sumber online
            │
            ▼
   Simpan ke ~/.config/variety/Downloaded/
            │
            ▼
   Setiap N detik → ganti wallpaper
            │
            ▼
   Tulis ke gsettings org.gnome.desktop.background
```

Variety **tidak menggambar** wallpaper sendiri.

Ia hanya mengunduh file, lalu menyuruh GNOME memasangnya —
mekanisme yang sama seperti mengganti wallpaper manual lewat Settings.

---

# ⚙️ Konfigurasi Saya

Lokasi konfigurasi:

```
~/.config/variety/variety.conf
```

Struktur folder:

| Folder | Isi |
|--------|-----|
| `Downloaded/` | Gambar hasil unduhan, dipisah per sumber |
| `Favorites/` | Gambar yang saya tandai favorit |
| `Fetched/` | Gambar dari URL yang saya berikan manual |
| `wallpaper/` | Wallpaper yang sedang aktif |

Pengaturan saat ini:

- `change_interval = 300` → ganti tiap 5 menit
- `change_on_start = False` → tidak langsung ganti saat login
- `quotes_enabled = True` → overlay kutipan aktif
- `clock_enabled = False` → overlay jam nonaktif

Sumber aktif (terlihat dari folder `Downloaded/`):

- Bing
- NASA APOD
- Earth View
- Unsplash

---

# ⭐ Level 1 (Wajib)

## Wallpaper berikutnya

```bash
variety --next
```

atau

```bash
variety -n
```

---

## Wallpaper sebelumnya

```bash
variety --previous
```

---

## Lihat wallpaper yang sedang aktif

```bash
variety --get
```

---

## Simpan ke Favorites

```bash
variety --favorite
```

---

## Buang gambar yang tidak disukai

```bash
variety --trash
```

---

# 🚀 Level 2 (Sering)

## Jeda / lanjutkan pergantian otomatis

```bash
variety --pause
variety --resume
variety --toggle-pause
```

---

## Pasang gambar tertentu sebagai wallpaper

```bash
variety --set /path/absolut/ke/gambar.jpg
```

Path harus **absolut**, bukan relatif.

---

## Lihat metadata gambar aktif

```bash
variety --meta
```

Berguna untuk tahu sumber & kredit gambar.

---

## Ganti kutipan

```bash
variety --quotes-next
```

---

## Keluar dari daemon

```bash
variety --quit
```

---

# 💻 Workflow

Login

↓

Variety autostart di background

↓

Setiap 5 menit wallpaper berganti

↓

Lihat gambar bagus

↓

```bash
variety --favorite
```

↓

Gambar tersimpan di `~/.config/variety/Favorites/`

---

# 🤝 Integrasi

## GNOME

Variety menulis ke `org.gnome.desktop.background` (`picture-uri` dan `picture-uri-dark`).

Bisa dicek manual:

```bash
gsettings get org.gnome.desktop.background picture-uri
```

---

## ImageMagick

Dipakai Variety untuk efek gambar (blur, oil painting, dsb).

Terpasang otomatis sebagai dependensi.

---

## Fortune

Fitur kutipan memakai database `fortunes-min`,
yang juga terpasang otomatis sebagai dependensi.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menjalankan `variety --next` padahal daemon belum jalan.

Sebagian besar command hanya bekerja jika instance Variety sedang berjalan.

Cek dulu:

```bash
pgrep -a variety
```

---

## Salah

Memakai path relatif pada `--set`.

```bash
variety --set ./gambar.jpg   # tidak bekerja
```

## Benar

```bash
variety --set ~/Pictures/gambar.jpg
```

---

## Salah

Membiarkan folder `Downloaded/` tumbuh tanpa dipantau.

Gambar terus diunduh selama Variety berjalan, dan ukurannya bisa membengkak
tanpa disadari karena tersembunyi di `~/.config/`.

---

# 🧠 Tips

Interval yang terlalu pendek membuat unduhan menumpuk lebih cepat.

Kalau ruang disk jadi perhatian, perbesar `change_interval`
atau pangkas isi `Downloaded/` secara berkala.

Cek ukurannya dengan:

```bash
du -sh ~/.config/variety/Downloaded/
```

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Wallpaper berikutnya | `variety -n` |
| Wallpaper sebelumnya | `variety -p` |
| Lihat wallpaper aktif | `variety --get` |
| Lihat sumber/kredit | `variety --meta` |
| Simpan favorit | `variety --favorite` |
| Buang gambar | `variety --trash` |
| Jeda otomatis | `variety --toggle-pause` |
| Pasang gambar tertentu | `variety --set /path/absolut.jpg` |
| Cek ukuran unduhan | `du -sh ~/.config/variety/Downloaded/` |

---

# 📖 Sebelumnya

Tool pertama di kategori `desktop/`.

---

# 📖 Selanjutnya

Belum ada.
