# bash

> Shell utama saya: membaca perintah, menjalankan program, memuat alias dan konfigurasi dari `~/.bashrc`.

Urutan: WezTerm (jendela) → bash (shell) → program. Starship hanya mengurus tampilan prompt.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Muat ulang konfigurasi | `reload` (= `source ~/.bashrc`) |
| Edit konfigurasi | `bashrc` (= `code ~/.bashrc`) |
| Naik satu folder / ke home | `..` / `....` |
| Lihat alias yang aktif | `alias` |
| Lihat apa sebenarnya sebuah perintah | `type ll` |
| Jalankan perintah asli, lewati alias | `command ls` atau `\ls` |
| Ulang perintah terakhir / argumen terakhir | `!!` / `!$` (atau `Alt+.`) |

---

## 2. Menambah sesuatu ke `~/.bashrc`

```bash
alias gs='git status'                  # alias = penggantian teks sebelum dijalankan
hello() { echo "Hello $1"; }           # fungsi, bila butuh argumen/logika
export EDITOR=code                     # variabel lingkungan untuk program lain
```

Lalu `reload`.

---

## 3. Jebakan

- `.bashrc` hanya dibaca saat shell interaktif dibuka, bukan tiap perintah → `reload` setelah mengubah.
- Alias tidak berlaku di skrip (`#!/bin/bash`) → tulis perintah lengkap di skrip.
- Variabel tanpa `export` tidak terlihat oleh program anak.

---

## 4. Di setup saya

- `.bashrc` memuat: starship, alias eza/bat/fd, zoxide, fzf, judul jendela WezTerm, alias `reload` dan `bashrc`.
- `alias ..='cd ..'` dan `alias ....='cd ~'`. `....` dulunya `cd ../..`, diubah 1 Nov 2026 agar sekali ketik langsung ke home.
- Prinsip: satu tool satu tanggung jawab; tidak ada skrip latar belakang hanya untuk mempercantik terminal.

---

← `starship.md` · → `wezterm.md`
