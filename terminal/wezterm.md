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
| Tab baru ke server yang sama dengan tab aktif | `+` atau `Ctrl+Shift+T` (juga untuk `ssh` yang diketik manual; password diminta lagi) |
| Bagi panel ke samping / ke bawah | `Ctrl+Shift+Alt+5` / `Ctrl+Shift+Alt+'` |
| Pindah panel / perbesar panel sementara | `Ctrl+Shift+←/→/↑/↓` / `Ctrl+Shift+Z` |
| Buka tab ke remote mana pun | `Ctrl+Shift+S`, ketik nama host, Enter (tab berikutnya ke remote yang sama: `+` atau `Ctrl+Shift+T`) |

---

## 2. Potongan konfigurasi

```lua
config.font = wezterm.font("JetBrainsMono Nerd Font")
config.window_background_opacity = 0.95   -- latar transparan...
config.text_background_opacity = 1.0      -- ...teks tetap solid; keduanya berpasangan
config.front_end = "OpenGL"               -- jangan "WebGpu" di versi 20240203, lihat Jebakan
config.animation_fps = 1                  -- kursor berkedip tanpa efek pudar; 120 = terus menggambar ulang
config.window_close_confirmation = "AlwaysPrompt"  -- shell yang diam tetap langsung tertutup
config.hyperlink_rules = wezterm.default_hyperlink_rules()

-- Semua Host di ~/.ssh/config menjadi domain; host baru ikut sendiri
config.ssh_domains = {}
for _, domain in ipairs(wezterm.default_ssh_domains()) do
    if domain.multiplexing == "None" and not domain.name:find(".host", 1, true) then
        table.insert(config.ssh_domains, domain)
    end
end
```

| Saya ingin mengubah... | Di `wezterm.lua` |
|---|---|
| Warna tepi atau urutannya | daftar `border_colors` |
| Tebal tepi | `4px` di fungsi `border` |
| Cara warna dibagikan ke jendela | event `window-config-reloaded` |

Cek konfigurasi tanpa membuka jendela: `wezterm ls-fonts 2>&1 | grep ERROR` (diam = sintaks benar).
`wezterm show-keys` **tidak** melaporkan error: ia diam-diam memakai konfigurasi bawaan. Nama opsi yang salah ketik hanya
ketahuan bila berkas memakai `wezterm.config_builder()`, bukan `{}`.

---

## 3. Jebakan

- Mengatur prompt atau alias di sini → salah tempat; itu urusan starship dan `.bashrc`.
- Font tanpa Nerd Font → ikon eza/starship tampil sebagai kotak.
- `front_end = "WebGpu"` + Wayland: panic `BadDisplay` (`wgpu-hal ... egl.rs`) saat WezTerm keluar, dan CPU diam ±21% (OpenGL 2–4%). Cek: `journalctl --user -g "panicked at"`.
- Bawaan WezTerm: tab yang menjalankan `ssh` manual dianggap tab **lokal**, jadi `+` membuka shell lokal. Di sini diatasi fungsi `new_tab` di `wezterm.lua`:
  perintah `ssh host` diulang di tab baru. `ssh host perintah` dan terowongan `-N`/`-f` sengaja tidak diulang. Klik kanan `+` tetap membuka daftar.
- Ubah ukuran panel (`Ctrl+Shift+Alt+panah`) bentrok dengan GNOME, yang memakainya untuk memindah jendela antar workspace. Seret garis batas panel dengan mouse.
- `front_end` baru berlaku setelah semua jendela WezTerm ditutup; `Ctrl+Shift+R` tidak cukup.

---

## 4. Di setup saya (dicek 23 Des 2026)

| Pengaturan | Nilai |
|---|---|
| Font | JetBrainsMono Nerd Font, ukuran 10 |
| Tema | `Kanagawa (Gogh)` (alternatif dikomentari di berkas: Tokyo Night, Catppuccin, Nord, Gruvbox, Monokai Pro) |
| Opacity latar / teks | 0.95 / 1.0 |
| Render | OpenGL (dari WebGpu, 23 Des 2026), `max_fps` 120, `animation_fps` 1 |
| Kursor | BlinkingBar, 700 ms |
| Scrollback | 10000 baris |
| Dekorasi | `TITLE \| RESIZE`, padding 16/12, tab bar aktif |
| Border | 4px, warna berbeda per jendela (8 warna Kanagawa, unik di semua workspace selama ≤ 8 jendela) |
| Tutup jendela | `AlwaysPrompt`: hanya bertanya bila masih ada program berjalan (`ssh`, `nano`) |
| SSH domain (23 Des 2026) | otomatis dari semua `Host` di `~/.ssh/config` lewat `default_ssh_domains()`, tanpa `SSHMUX:*` dan `.host`. Belum diuji dengan login sungguhan |
| Versi / sesi | 20240203, Wayland (GNOME), GPU mode `on-demand` |

---

← `bash.md` · → `fastfetch.md`
