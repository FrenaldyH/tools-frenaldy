# workspace-switching

> Pengaturan inti GNOME Shell yang mengontrol apakah Alt+Tab (dan dock) mencampur window dari semua workspace, atau memisahkannya per workspace.

---

# 🎯 Tujuan

Membatasi Alt+Tab (window switcher) supaya hanya menampilkan window dari
workspace yang sedang aktif — window di workspace lain tidak ikut nongol
atau tercampur saat berpindah aplikasi.

---

# 🤔 Kapan saya menggunakannya?

- Sengaja memisah konteks kerja per workspace (mis. workspace 1 untuk kuliah,
  workspace 2 untuk ngoding) dan tidak mau Alt+Tab melompat ke konteks lain.
- Banyak window terbuka sekaligus dan Alt+Tab jadi daftar panjang campur aduk.

---

# ❌ Kapan TIDAK digunakan?

Kalau justru sering butuh lompat cepat ke window di workspace lain tanpa
pindah workspace dulu — matikan lagi (`current-workspace-only=false`) supaya
Alt+Tab kembali menyatukan semua window seperti default GNOME.

---

# 🧠 Mental Model

```
   Alt+Tab ──memanggil──> window-switcher (schema inti GNOME Shell)
                                │
                    current-workspace-only?
                    ┌───────────┴───────────┐
                   false                   true
        (kumpulkan window SEMUA        (hanya window WORKSPACE
         workspace jadi 1 daftar)         AKTIF yang masuk daftar)
```

Ini **bukan** ekstensi terpisah — `window-switcher` adalah bagian inti GNOME
Shell, diatur lewat `gsettings`, bukan lewat GNOME Tweaks/Extensions.

Analogi: `false` = semua berkas dari segala rak ditumpuk jadi satu tumpukan
yang harus digeledah satu-satu; `true` = geledah cuma rak yang sedang Anda
buka.

---

# ⚙️ Konfigurasi Saya

Schema aktif: `org.gnome.shell.window-switcher`

| Kunci | Nilai |
|-------|-------|
| `current-workspace-only` | `true` |

> ⚠️ Ada schema lama `org.gnome.shell.app-switcher` dengan nama kunci yang
> sama persis (nilainya `false` di sistem ini) — itu **peninggalan versi
> GNOME lama** dan **tidak berpengaruh** lagi. Yang benar-benar dibaca GNOME
> Shell sekarang adalah `window-switcher`. Jangan tertukar saat mengecek.

Pengaturan dock (taskbar kiri, ekstensi `ubuntu-dock`) **terpisah** dan
**tidak ikut berubah** oleh setting di atas:

| Schema | Kunci | Nilai |
|--------|-------|-------|
| `org.gnome.shell.extensions.dash-to-dock` | `isolate-workspaces` | `false` (default) |

Artinya: Alt+Tab sudah terisolasi per workspace, tapi ikon di dock kiri
**masih** menampilkan window gabungan dari semua workspace. Kalau suatu saat
ingin dock juga terisolasi, itu kunci yang perlu diubah — bukan
`window-switcher`.

---

# ⭐ Level 1 (Wajib)

## Cek status saat ini

```bash
gsettings get org.gnome.shell.window-switcher current-workspace-only
```

## Ubah lewat GUI

Settings → Multitasking → bagian "Application Switching" → toggle
"Include applications from all workspaces" (OFF = isolasi per workspace).

---

# 🚀 Level 2 (Sering)

## Ubah lewat terminal

```bash
# Alt+Tab isolasi per workspace (tidak bergabung)
gsettings set org.gnome.shell.window-switcher current-workspace-only true

# Alt+Tab gabung semua workspace (default GNOME)
gsettings set org.gnome.shell.window-switcher current-workspace-only false
```

## Isolasi dock juga (opsional, setting berbeda)

```bash
gsettings set org.gnome.shell.extensions.dash-to-dock isolate-workspaces true
```

---

# 💻 Workflow

Pindah workspace pakai `Super+Page Up/Down` atau `Ctrl+Alt+←/→`

↓

Alt+Tab di workspace itu hanya menampilkan window yang memang ada di sana

↓

Butuh window di workspace lain? Pindah workspace dulu, baru Alt+Tab

---

# 🤝 Integrasi

## tiling-assistant

Ekstensi tiling yang juga aktif di sistem ini bekerja per-workspace juga —
kombinasi isolasi Alt+Tab + tiling membuat tiap workspace terasa seperti
"desktop" yang benar-benar terpisah dari yang lain.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira mengubah `app-switcher` akan berpengaruh.

Schema itu peninggalan versi lama GNOME dan sudah digantikan
`window-switcher` — mengubahnya tidak berefek apa pun di GNOME versi
sekarang.

## Salah

Mengira dock kiri (ikon aplikasi) ikut terisolasi begitu `window-switcher`
diubah.

Dock diatur ekstensi terpisah (`dash-to-dock`, kunci `isolate-workspaces`) —
dua pengaturan yang independen, harus diubah masing-masing.

---

# 🧠 Tips

Kalau ragu setting mana yang aktif, jangan tebak dari nama schema — cek
langsung nilainya dengan `gsettings get`, karena GNOME sering menyimpan
schema lama yang tidak lagi dipakai tapi masih bisa dibaca/diubah tanpa
error (tidak ada peringatan kalau Anda salah ubah yang usang).

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Cek status Alt+Tab | `gsettings get org.gnome.shell.window-switcher current-workspace-only` |
| Alt+Tab isolasi per workspace | `gsettings set org.gnome.shell.window-switcher current-workspace-only true` |
| Alt+Tab gabung semua workspace | `gsettings set org.gnome.shell.window-switcher current-workspace-only false` |
| Isolasi dock juga | `gsettings set org.gnome.shell.extensions.dash-to-dock isolate-workspaces true` |
| Ubah lewat GUI | Settings → Multitasking → Application Switching |

---

# 📖 Sebelumnya

← `vitals.md`

---

# 📖 Selanjutnya

→ `protege.md`
