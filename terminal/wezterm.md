# wezterm

> Terminal emulator berbasis GPU: jendela, font, tema, tab. Tidak menjalankan perintah (itu tugas bash).

Konfigurasi: `~/.config/wezterm/wezterm.lua` (Lua). Muat ulang: `Ctrl+Shift+R`.

---

## 1. Tombol harian

| Saya ingin... | Tombol |
|---|---|
| Salin / tempel | `Ctrl+Shift+C` / `Ctrl+Shift+V` |
| Buka tautan | `Ctrl+Klik` |
| Cari di scrollback | `Ctrl+Shift+F` (↑/↓ pindah hasil, `Ctrl+R` ganti teks/regex) |
| Salin URL/path/IP/hash tanpa mouse | `Ctrl+Shift+Space` lalu huruf label |
| Gerak dan seleksi pakai keyboard | `Ctrl+Shift+X` (copy mode: `hjkl`, `w/b`, `V` baris, `y` salin) |
| Cari aksi yang lupa tombolnya | `Ctrl+Shift+P` |
| Keluar dari mode apa pun | `Escape` |
| Muat ulang konfigurasi | `Ctrl+Shift+R` |
| Tab baru langsung ke server DPTSI | `Ctrl+Shift+S` (tab berikutnya dari tab itu: `+` atau `Ctrl+Shift+T`) |

---

## 2. Potongan konfigurasi

```lua
config.font = wezterm.font("JetBrainsMono Nerd Font")
config.window_background_opacity = 0.95   -- latar transparan...
config.text_background_opacity = 1.0      -- ...teks tetap solid; keduanya berpasangan
config.front_end = "WebGpu"               -- bila artefak/gagal render: "OpenGL"
config.copy_on_select = false             -- sorot teks tidak menimpa clipboard
config.hyperlink_rules = wezterm.default_hyperlink_rules()
```

---

## 3. Jebakan

- Mengatur prompt atau alias di sini → salah tempat; itu urusan starship dan `.bashrc`.
- Font tanpa Nerd Font → ikon eza/starship tampil sebagai kotak.
- Tab yang menjalankan `ssh` biasa tetap tab **lokal**: `+` membuka shell lokal. Hanya tab di dalam SSH domain yang diwariskan `+` (bawaan `+` dan `Ctrl+Shift+T` = `SpawnTab(CurrentPaneDomain)`).

---

## 4. Di setup saya (dicek 7 Des 2026)

| Pengaturan | Nilai |
|---|---|
| Font | JetBrainsMono Nerd Font, ukuran 10 |
| Tema | `Kanagawa (Gogh)` (alternatif dikomentari di berkas: Tokyo Night, Catppuccin, Nord, Gruvbox, Monokai Pro) |
| Opacity latar / teks | 0.95 / 1.0 |
| Render | WebGpu, `max_fps` 120 |
| Kursor | BlinkingBar, 700 ms |
| Scrollback | 10000 baris |
| Dekorasi | `TITLE \| RESIZE`, padding 16/12, tab bar aktif |
| Border | `window_frame.border_*` 2px, `#7E9CD8` (Kanagawa crystalBlue) |
| SSH domain (23 Des 2026) | `server` → alias `dptsi-<akun>-ts` dari `~/.ssh/config`, `multiplexing = "None"` (tanpa wezterm di server); tombol `Ctrl+Shift+S`. Belum diuji dengan login sungguhan |
| Versi / sesi | 20240203, Wayland (GNOME), `front_end` WebGpu, GPU mode `on-demand` |

---

← `bash.md` · → `fastfetch.md`
