# shortcut

> Daftar shortcut keyboard yang aktif di laptop ini, pada tingkat sistem (GNOME): jendela, workspace, tiling, aplikasi di dock, layar, dan shortcut global aplikasi.

GNOME Shell 50.1, sesi **Wayland**, Ubuntu Tiling Assistant (versi 54) aktif. Dicek 24 Des 2026.
Shortcut terminal, editor, dan shell **tidak disalin ke sini**; lihat bagian 8.

---

## 1. Cara membaca daftar

- **Asal** `bawaan` = nilainya sama dengan bawaan skema GNOME/ekstensi. Yang saya ubah sendiri ditandai **diubah**; daftarnya di bagian 11.
- `Super` = tombol Windows. `KP_n` = angka di keypad. Satu aksi bisa punya lebih dari satu tombol.
- Menekan `Super` saja membuka Activities (kunci `overlay-key = 'Super'`).

---

## 2. Jendela dan workspace

| Saya ingin... | Tombol | Asal |
|---|---|---|
| Pindah antar jendela | `Alt+Tab` / `Shift+Alt+Tab` | bawaan |
| Pindah antar aplikasi | `Super+Tab` / `Shift+Super+Tab` | bawaan |
| Pindah antar jendela satu aplikasi | `Super+Above_Tab` atau `Alt+Above_Tab` (tombol di atas Tab, biasanya `` ` ``) | bawaan |
| Pindah jendela tanpa popup | `Alt+Esc` / `Shift+Alt+Esc` | bawaan |
| Tutup jendela | `Alt+F4` | bawaan |
| Minimalkan | `Super+H` | bawaan |
| Maksimalkan / kembalikan | `Alt+F10` | bawaan |
| Menu jendela | `Alt+Space` | bawaan |
| Pindahkan / ubah ukuran dengan keyboard | `Alt+F7` / `Alt+F8` | bawaan |
| Tampilkan desktop | `Super+D`, `Ctrl+Alt+D`, `Ctrl+Super+D` | bawaan |
| Jalankan perintah | `Alt+F2` | bawaan |
| Buka / sembunyikan popup Tugas | `Super+T` | [panel-pintas](panel-pintas.md) (buatan sendiri) |
| Buka / sembunyikan popup kalender | `Super+C` | [panel-pintas](panel-pintas.md) (buatan sendiri) |
| Lompat ke workspace 1–12 | `Super+F1` … `Super+F12` | diubah |
| Bawa jendela ke workspace 1–12 | `Super+Shift+F1` … `Super+Shift+F12` | diubah |
| Pindah workspace kiri / kanan | `Super+PageUp` / `Super+PageDown`, `Super+Alt+←/→`, `Ctrl+Alt+←/→` | bawaan |
| Pindah workspace atas / bawah | `Ctrl+Alt+↑` / `Ctrl+Alt+↓` | bawaan |
| Ke workspace pertama / terakhir | `Super+Home` / `Super+End` | bawaan |
| Bawa jendela ke workspace lain | `Super+Shift+PageUp/PageDown`, `Super+Shift+Alt+←/→`, `Ctrl+Shift+Alt+←/→/↑/↓` | bawaan |
| Bawa jendela ke workspace pertama / terakhir | `Super+Shift+Home` / `Super+Shift+End` | bawaan |
| Bawa jendela ke monitor lain | `Super+Shift+←/→/↑/↓` | bawaan |
| Geser overview ke atas / bawah (`shift-overview-up/down`) | `Super+Alt+↑` / `Super+Alt+↓` (fungsi persisnya belum saya uji) | bawaan |
| Pindah fokus panel (GNOME Shell) | `Ctrl+Alt+Tab` / `Shift+Ctrl+Alt+Tab`; `Ctrl+Alt+Esc` | bawaan |

Perilaku `Alt+Tab` (semua workspace atau hanya workspace aktif) dijelaskan di [workspace-switching](workspace-switching.md).

---

## 3. Tiling (ekstensi Tiling Assistant)

| Saya ingin... | Tombol | Asal |
|---|---|---|
| Setengah kiri / kanan | `Super+←` / `Super+→` (atau `Super+KP_4` / `Super+KP_6`) | bawaan ekstensi |
| Maksimal | `Super+↑` (atau `Super+KP_5`) | bawaan ekstensi |
| Kembalikan ukuran | `Super+↓` | bawaan ekstensi |
| Setengah atas / bawah | `Super+KP_8` / `Super+KP_2` | bawaan ekstensi |
| Tata semua jendela di workspace ini ke grid rapi | `Super+G` | [grid-overview](grid-overview.md) (buatan sendiri) |
| Seperempat layar | `Super+KP_7` kiri-atas · `Super+KP_9` kanan-atas · `Super+KP_1` kiri-bawah · `Super+KP_3` kanan-bawah | bawaan ekstensi |

Tiling Assistant menonaktifkan versi bawaan mutter (`toggle-tiled-left/right` dan tiling di tepi layar) agar tidak bentrok; itu dicatat sendiri oleh
ekstensi di kunci `overridden-settings`, bukan pengaturan manual. Popup tiling aktif (`enable-tiling-popup`).

---

## 4. Aplikasi di dock

| Saya ingin... | Tombol | Asal |
|---|---|---|
| Buka / fokus aplikasi ke-1…9 di dock | `Super+1` … `Super+9` | bawaan |
| Buka **jendela baru** aplikasi ke-1…9 | `Super+Ctrl+1` … `Super+Ctrl+9` | bawaan |
| Daftar aplikasi | `Super+A` | bawaan |
| Pengaturan cepat (Wi-Fi, volume, dsb.) | `Super+S` | bawaan |
| Pusat pesan / notifikasi | `Super+V` atau `Super+M` | bawaan |
| Fokus ke notifikasi aktif | `Super+N` | bawaan |
| Buka terminal | `Ctrl+Alt+T` | bawaan (lihat catatan di bagian 7) |

Nomor menunjukkan **urutan ikon di dock**, jadi berubah kalau susunan ikon diubah.

---

## 5. Layar

| Saya ingin... | Tombol | Asal |
|---|---|---|
| Antarmuka tangkapan layar | `Print` | bawaan |
| Tangkap seluruh layar langsung | `Shift+Print` | bawaan |
| Tangkap jendela aktif | `Alt+Print` | bawaan |
| Rekam layar | `Ctrl+Shift+Alt+R` | bawaan |
| Kunci layar | `Super+L` | bawaan |
| Dialog keluar | `Ctrl+Alt+Delete` | bawaan |
| Kecerahan, volume, media, mic | tombol multimedia `XF86…` pada keyboard | bawaan |

---

## 6. Input dan aksesibilitas

| Saya ingin... | Tombol | Asal |
|---|---|---|
| Ganti bahasa/susunan input | `Super+Space` / `Shift+Super+Space` | bawaan |
| Bantuan | tidak ada (bawaannya `Super+F1`, dipakai untuk workspace 1) | diubah |
| Pembesar layar (magnifier) | `Alt+Super+8`; perbesar `Alt+Super+=`; perkecil `Alt+Super+-` | bawaan |
| Pembaca layar | `Alt+Super+S` | bawaan |

---

## 7. Global per aplikasi dan yang perlu dicurigai

| Aplikasi | Tombol | Catatan |
|---|---|---|
| Notion | `Ctrl+Shift+J`, `Ctrl+Shift+K` | Terdaftar sebagai shortcut global di dconf (`global-shortcuts`). **Fungsi persisnya belum saya cek**; sistem hanya mencatat deskripsi "Notion shortcut: …". Berpotensi bentrok dengan aplikasi lain yang memakai tombol sama (belum diuji) |
| Zoom | `Ctrl+Alt+Shift+H` | Tercatat sebagai entri `custom0` di dconf (`ZMHKey…`) yang memanggil layanan Zoom lewat D-Bus. Daftar `custom-keybindings` GNOME **kosong**, jadi entri ini "menggantung"; belum saya verifikasi apakah itu perilaku normal Zoom |

Catatan lain:

- `Ctrl+Alt+T` memanggil `xdg-terminal-exec`, yang membuka **WezTerm** (`~/.config/ubuntu-xdg-terminals.list`; cek: `xdg-terminal-exec --print-id`).
- **Kemungkinan bentrok:** GNOME memakai `Ctrl+Alt+↑/↓` untuk pindah workspace, sedangkan [code](../dev/code.md) mencatat tombol yang sama
  untuk menambah kursor di VS Code. Di Wayland, GNOME biasanya menangkap tombol itu lebih dulu; belum saya uji.

---

## 8. Shortcut alat lain (tidak disalin)

| Alat | Catatan |
|---|---|
| WezTerm (terminal) | [wezterm](../terminal/wezterm.md): bawaan WezTerm, ditambah `Ctrl+Shift+S` untuk memilih remote. `Ctrl+Shift+Alt+panah` (ukuran panel) kalah oleh GNOME |
| VS Code | [code](../dev/code.md): tidak ada `keybindings.json`, jadi semuanya bawaan |
| Shell: riwayat, file, folder | [fzf](../terminal/fzf.md) (`Ctrl+R`, `Ctrl+T`, `Alt+C`), [bash](../terminal/bash.md) |
| `Alt+Tab` per workspace | [workspace-switching](workspace-switching.md) |

---

## 9. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| Shortcut tidak jalan | Tombol ditangkap aplikasi/lapisan lain, atau sesi Wayland membatasi aplikasi | Cek bagian 7; uji di jendela lain |
| Tombol bentrok dengan aplikasi | Dua lapisan memakai kombinasi sama | `gsettings list-recursively org.gnome.desktop.wm.keybindings \| grep -i '<Tombol>'` |
| Mau tahu apa yang berlaku sekarang | Nilai tersebar di beberapa skema | `gsettings list-recursively org.gnome.desktop.wm.keybindings` · `…org.gnome.shell.keybindings` · `…org.gnome.settings-daemon.plugins.media-keys` |
| Mau tahu mana yang pernah diubah | `dconf` hanya menyimpan nilai yang ditulis ke sana | `dconf dump /org/gnome/desktop/wm/keybindings/`; kosong = semua bawaan (ekstensi kadang menulis nilai bawaannya juga) |
| Mengembalikan satu shortcut ke bawaan | Nilainya pernah diubah | `gsettings reset org.gnome.desktop.wm.keybindings <kunci>` |
| Pantau perubahan secara langsung | | `dconf watch /org/gnome/` |

---

## 10. Jebakan

- `gsettings` menampilkan **semua** nilai, termasuk bawaan; untuk tahu yang diubah pakai `dconf dump`, bukan `gsettings list-recursively`.
- Satu aksi bisa punya beberapa tombol; mengosongkan satu tidak menghapus yang lain.
- `Super+1…9` mengikuti urutan ikon di dock, bukan nama aplikasinya.
- Tombol keypad (`KP_n`) tidak aktif tanpa NumLock.
- Perilaku tiling berubah kalau ekstensi Tiling Assistant dimatikan: shortcut `Super+←/→` kembali ke versi mutter.

---

## 11. Di setup saya

Shortcut GNOME yang saya ubah (23 Des 2026): `switch-to-workspace-1…12` dan `move-to-workspace-1…12` (`Super[+Shift]+F1…F12`), serta `help` yang dikosongkan.
Jumlah workspace dinamis (bawaan), lihat [workspace-switching](workspace-switching.md).
Perbedaan lain dari bawaan berasal dari ekstensi Tiling Assistant (membuat `toggle-tiled-left/right` dan tiling tepi layar
dikosongkan) serta `Super+G` dari [grid-overview](grid-overview.md) dan `Super+T` serta `Super+C` dari [panel-pintas](panel-pintas.md), plus opsi `maximize-with-gap` dan `tiling-popup-all-workspace` yang bernilai `true` (siapa yang mengaturnya belum saya cek).
Dock di sisi kiri dan tetap (`dock-fixed`). Shortcut global aplikasi: Notion dan Zoom (bagian 7).
`Alt+Tab` hanya menampilkan jendela di workspace aktif: itu juga **nilai bawaan skema** di sistem ini (`current-workspace-only = true`, `dconf` kosong), bukan
setelan yang saya ubah.

---

← `workspace-switching.md` · → `grid-overview.md`
