# wezterm

> Terminal emulator modern berbasis GPU yang saya gunakan sebagai terminal utama di Linux.

---

# 🎯 Tujuan

WezTerm bertugas menampilkan terminal.

Fokusnya adalah:

- Rendering
- Font
- Tema
- Window
- Tab
- Split
- Performance

WezTerm **tidak menjalankan command**.

Command dijalankan oleh shell (Bash).

---

# 🤔 Kapan saya menggunakannya?

Setiap kali membuka terminal.

Semua aktivitas development saya dimulai dari WezTerm.

---

# ❌ Kapan TIDAK digunakan?

WezTerm bukan:

- Shell
- Prompt
- Git Client
- File Manager

---

# 🧠 Mental Model

```
Keyboard
      │
      ▼
 WezTerm
      │
      ▼
 Bash
      │
      ▼
 Linux
```

WezTerm hanya menjadi penghubung antara pengguna dan shell.

---

# ⚙️ Konfigurasi Saya

Lokasi konfigurasi

```
~/.config/wezterm/wezterm.lua
```

Konfigurasi saat ini:

## Font

| Pengaturan | Nilai |
|-----------|-------|
| `font` | JetBrainsMono Nerd Font |
| `font_size` | 10 |

## Tampilan

| Pengaturan | Nilai |
|-----------|-------|
| `color_scheme` | Kanagawa |
| `window_background_opacity` | 0.70 |
| `text_background_opacity` | 1.0 |
| `window_decorations` | `TITLE \| RESIZE` |
| `window_padding` | kiri/kanan 16, atas/bawah 12 |
| `enable_tab_bar` | true |

## Cursor

| Pengaturan | Nilai |
|-----------|-------|
| `default_cursor_style` | BlinkingBar |
| `cursor_blink_rate` | 700 ms |

## Performance

| Pengaturan | Nilai |
|-----------|-------|
| `max_fps` | 120 |
| `animation_fps` | 120 |
| `front_end` | WebGpu |

## Perilaku

| Pengaturan | Nilai |
|-----------|-------|
| `scrollback_lines` | 10000 |
| `hyperlink_rules` | default bawaan WezTerm |
| `copy_on_select` | false |

---

# ⭐ Level 1 (Wajib)

## Reload konfigurasi

```
Ctrl + Shift + R
```

atau buka ulang WezTerm.

---

## Edit konfigurasi

```bash
code ~/.config/wezterm/wezterm.lua
```

---

# 🚀 Level 2 (Sering)

## Mengubah Font

```lua
config.font = wezterm.font(...)
```

---

## Mengubah Theme

```lua
config.color_scheme = "Dracula"
```

---

## Mengubah Opacity

```lua
config.window_background_opacity = 0.88
```

Agar teks tetap terbaca walau background transparan,
opacity teks dijaga tetap solid:

```lua
config.text_background_opacity = 1.0
```

Dua pengaturan ini bekerja berpasangan.
Menurunkan `window_background_opacity` tanpa menjaga `text_background_opacity`
akan membuat tulisan ikut memudar dan sulit dibaca.

---

## Mengubah Padding

```lua
config.window_padding = {
    left = 16,
    right = 16,
    top = 12,
    bottom = 12,
}
```

---

## Mengatur Kecepatan Kedip Cursor

```lua
config.cursor_blink_rate = 700
```

Satuannya milidetik. Semakin kecil, semakin cepat berkedip.

---

## Mengganti Backend Rendering

```lua
config.front_end = "WebGpu"
```

Pilihan lain: `"OpenGL"` dan `"Software"`.

`WebGpu` umumnya paling cepat pada GPU modern.
Kalau terminal menampilkan artefak visual atau gagal render,
`"OpenGL"` bisa dijadikan fallback.

---

## Mengaktifkan Hyperlink

```lua
config.hyperlink_rules = wezterm.default_hyperlink_rules()
```

Dengan aturan bawaan ini, URL dan pola sejenis dikenali sebagai tautan.

Cara membukanya:

```
Ctrl + Klik
```

---

## Perilaku Copy

```lua
config.copy_on_select = false
```

Menyorot teks **tidak** otomatis menyalinnya ke clipboard.

Clipboard hanya berubah ketika menyalin secara eksplisit:

```
Ctrl + Shift + C
```

Ini mencegah clipboard tertimpa tanpa sengaja
saat hanya ingin menyorot teks untuk dibaca.

---

# 🕹️ Mode Interaksi

WezTerm punya beberapa "mode" overlay di atas mode Normal (mengetik biasa
di shell). Semua diaktifkan lewat shortcut, dan `Escape` selalu jadi cara
aman untuk keluar dari mode apa pun.

## Normal Mode (default)

Mode standar saat mengetik command di shell.

Tidak perlu diaktifkan — ini kondisi awal WezTerm setiap dibuka.

---

## Copy Mode

**Fungsi:** menggerakkan cursor (kotak highlight) di layar terminal dan
menyeleksi teks — **tanpa mouse**.

Masuk:

```
Ctrl + Shift + X
```

Keluar:

```
Escape   atau   q   atau   Ctrl + C   atau   Ctrl + G
```

Navigasi di dalamnya:

| Tombol | Aksi |
|--------|------|
| `↑ ↓ ← →` atau `h j k l` | Gerak per karakter |
| `w` / `b` | Loncat per kata (maju / mundur) |
| `0` / `$` | Awal / akhir baris |
| `g` / `G` | Awal / akhir scrollback |
| `H` / `M` / `L` | Atas / tengah / bawah area yang terlihat |
| `Space` | Mulai seleksi mode karakter |
| `V` | Mulai seleksi mode baris |
| `y` | Copy hasil seleksi, otomatis keluar dari Copy Mode |

---

## Search Mode

**Fungsi:** mencari teks di scrollback (history terminal) tanpa scroll manual.

Masuk:

```
Ctrl + Shift + F
```

Keluar:

```
Escape
```

Navigasi di dalamnya:

| Tombol | Aksi |
|--------|------|
| Ketik teks | Cari otomatis (live search) |
| `↓` / `Ctrl + N` | Match berikutnya |
| `↑` / `Ctrl + P` | Match sebelumnya |
| `Ctrl + R` | Ganti tipe pencarian (text / regex / case-sensitive) |
| `Ctrl + U` | Hapus kata kunci pencarian |
| `Enter` | Lompat ke match, kembali ke Normal Mode |

---

## Quick Select Mode

**Fungsi:** menyalin pola yang sering dibutuhkan (URL, path file, hash, IP,
angka) tanpa drag-select manual — WezTerm menempelkan label huruf di atas
tiap pola yang cocok di layar yang terlihat.

Masuk:

```
Ctrl + Shift + Space
```

Keluar:

```
Escape
```

Cara pakai: tekan huruf label yang muncul di atas teks target →
otomatis ter-copy ke clipboard, mode langsung tertutup.

---

## Command Palette

**Fungsi:** daftar semua aksi WezTerm yang bisa dicari (mirip Command
Palette di VS Code) — solusi kalau lupa shortcut untuk suatu aksi.

Masuk:

```
Ctrl + Shift + P
```

Keluar:

```
Escape
```

Cara pakai: ketik nama aksi (mis. "font size"), pilih dengan `↑ ↓`,
tekan `Enter` untuk menjalankan.

---

# 💻 Workflow

Ctrl + Alt + T

↓

WezTerm terbuka

↓

Menjalankan Bash

↓

Starship membuat prompt

↓

Terminal siap digunakan

---

# 🤝 Integrasi

## Bash

Shell utama yang dijalankan oleh WezTerm.

---

## Starship

Mengatur tampilan prompt.

---

## Nerd Font

Digunakan agar ikon pada terminal dapat ditampilkan dengan benar.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira WezTerm menjalankan command.

Tidak.

Command dijalankan oleh Bash.

---

## Salah

Menggunakan WezTerm untuk mengubah prompt.

Prompt merupakan tanggung jawab shell dan Starship.

---

## Salah

Mencampur konfigurasi UI dan konfigurasi shell.

Pengaturan tampilan berada di `wezterm.lua`, sedangkan perilaku shell berada di `.bashrc`.

---

# 🎨 Filosofi Saya

Saya menjaga konfigurasi WezTerm tetap minimal.

WezTerm hanya bertanggung jawab pada:

- Tampilan
- Rendering
- Window

Sedangkan informasi seperti:

- Git Branch
- Virtual Environment
- Prompt
- Alias

merupakan tanggung jawab Bash dan Starship.

Dengan pembagian yang jelas, konfigurasi menjadi lebih mudah dipahami dan dipelihara.

---

# 🧠 Tips

Jangan buru-buru menambahkan banyak plugin atau event.

Mulailah dari konfigurasi bawaan, kemudian tambahkan fitur hanya jika benar-benar meningkatkan workflow.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Edit konfigurasi | `code ~/.config/wezterm/wezterm.lua` |
| Reload konfigurasi | `Ctrl + Shift + R` |
| Lokasi konfigurasi | `~/.config/wezterm/wezterm.lua` |
| Salin teks | `Ctrl + Shift + C` |
| Tempel teks | `Ctrl + Shift + V` |
| Buka tautan | `Ctrl + Klik` |
| Ubah transparansi | `config.window_background_opacity` |
| Ubah backend render | `config.front_end` |
| Gerakkan cursor via keyboard | `Ctrl + Shift + X` (Copy Mode) |
| Cari teks di scrollback | `Ctrl + Shift + F` (Search Mode) |
| Copy cepat URL/path/IP | `Ctrl + Shift + Space` (Quick Select) |
| Cari aksi/shortcut yang lupa | `Ctrl + Shift + P` (Command Palette) |
| Keluar dari mode apa pun | `Escape` |

---

# 📖 Sebelumnya

← `09-bash.md`

---

# 📖 Selanjutnya

→ `11-fastfetch.md`
