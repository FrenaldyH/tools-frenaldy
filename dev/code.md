# code

> Editor kode (VS Code) — GUI, tapi punya CLI `code` untuk membuka file/folder & mengelola ekstensi dari terminal. Yang dicatat di sini: CLI + shortcut inti.

---

# 🎯 Tujuan

Mengedit kode dengan editor kaya fitur (LSP, debugging, ekstensi), sambil
memanfaatkan **CLI `code`** untuk membuka proyek langsung dari terminal dan
mengelola ekstensi.

---

# 🤔 Kapan saya menggunakannya?

- Menyunting proyek/berkas apa pun dengan bantuan (autocomplete, git, debugger).
- Membuka folder proyek cepat dari terminal (`code .`).
- Membandingkan dua file (`code --diff`).

---

# ❌ Kapan TIDAK digunakan?

- Edit kilat satu baris di server tanpa GUI → `nano`/`vim`.
- Sekadar melihat isi file di terminal → [bat](bat.md)/[eza](eza.md).

---

# 🧠 Mental Model

```
   Terminal ──`code .`──► buka folder ini sebagai workspace di GUI
   Ekstensi ──menambah kemampuan (bahasa, linter, tema) sesuai kebutuhan
```

VS Code = editor inti + **ekstensi**. CLI `code` adalah **jembatan** dari
terminal ke GUI: apa yang Anda ketik di shell langsung terbuka di editor.

---

# ⚙️ Konfigurasi Saya

VS Code **1.134.0**. Contoh pemakaian CLI di `.bashrc` saya:

```bash
alias bashrc='code ~/.bashrc'    # buka .bashrc di VS Code
```

---

# ⭐ Level 1 (Wajib) — CLI

```bash
code .                     # buka folder saat ini sebagai workspace
code file.txt              # buka satu file
code -g file.py:42         # buka file langsung di baris 42
code --diff a.txt b.txt    # bandingkan dua file
```

---

# 🚀 Level 2 (Sering)

## Kelola ekstensi dari terminal

```bash
code --list-extensions             # daftar ekstensi terpasang
code --install-extension <id>      # pasang ekstensi
code --uninstall-extension <id>    # copot ekstensi
```

## Shortcut editor yang wajib hafal

| Aksi | Shortcut |
|------|----------|
| Command Palette (semua perintah) | `Ctrl+Shift+P` |
| Quick Open (loncat ke file) | `Ctrl+P` |
| Toggle terminal terintegrasi | `` Ctrl+` `` |
| Cari di semua file | `Ctrl+Shift+F` |
| Multi-cursor (tambah kursor) | `Ctrl+Alt+↓/↑` |
| Pilih semua kemunculan kata | `Ctrl+Shift+L` |
| Format dokumen | `Shift+Alt+F` |

---

# 💻 Workflow

Di terminal proyek → `code .` → koding dengan bantuan ekstensi/LSP → pakai
terminal terintegrasi (`` Ctrl+` ``) tanpa pindah jendela → commit lewat panel
Git bawaan atau [lazygit](../terminal/lazygit.md).

---

# 🤝 Integrasi

## git / lazygit

VS Code punya panel Git bawaan (stage, commit, diff visual). Untuk operasi cepat
di terminal tetap ada [git](git.md)/[lazygit](../terminal/lazygit.md).

## terminal terintegrasi

`` Ctrl+` `` membuka shell di dalam editor — semua CLI di `~/Tools` bisa dipakai
tanpa keluar dari VS Code.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

`code` tak dikenal di terminal setelah install via GUI.

Aktifkan lewat Command Palette → "Shell Command: Install 'code' command in PATH".
(Di sistem ini `code` sudah ada di `/usr/bin/code`.)

## Salah

Memasang ekstensi berlebihan → editor berat.

Pasang seperlunya; `code --list-extensions` untuk audit berkala.

---

# 🎨 Filosofi Saya

Editor kuat, tapi CLI-nya yang membuatnya menyatu dengan alur terminal saya:
`code .` menjembatani shell ke GUI tanpa friksi. Ekstensi sehemat mungkin.

---

# 🧠 Tips

Hafalkan **`Ctrl+Shift+P`** (Command Palette) — pintu ke *semua* fitur tanpa
menghafal ratusan shortcut. Dan `code -g file:line` enak untuk loncat dari
output error langsung ke barisnya.

---

# 📌 Ringkasan

| Saya ingin... | Perintah/Shortcut |
|--------------|-------------------|
| Buka folder | `code .` |
| Buka di baris tertentu | `code -g file:42` |
| Bandingkan file | `code --diff a b` |
| Daftar ekstensi | `code --list-extensions` |
| Pasang ekstensi | `code --install-extension <id>` |
| Command Palette | `Ctrl+Shift+P` |
| Quick Open | `Ctrl+P` |
| Terminal terintegrasi | `` Ctrl+` `` |

---

# 📖 Sebelumnya

← `wails.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `dev/` untuk saat ini.
