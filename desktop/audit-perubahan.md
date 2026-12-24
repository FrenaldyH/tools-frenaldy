# audit-perubahan

> Daftar semua perubahan di laptop pada 22–24 Des 2026: letaknya, nilai lama, cara memeriksa, dan cara membatalkan. Untuk diaudit sendiri.

Catatan lain menjelaskan cara pakai; berkas ini hanya untuk memeriksa apa yang diubah.

---

## 1. Kejadian 24 Des: semua ekstensi mati setelah restart

| Waktu | Yang terjadi | Bukti |
|---|---|---|
| 14.59.04 | login pertama dengan `panel-pintas` aktif | `journalctl -g "GNOME Shell started"` |
| 14.59.49 | GNOME Shell crash: `free(): invalid pointer` | `/var/crash/_usr_bin_gnome-shell.1000.crash` |
| 14.59.58 | GNOME mematikan **semua** ekstensi pengguna sebagai pengaman | unit `org.gnome.Shell-disable-extensions.service` |
| 15.01 dan 16.01 | restart; saklarnya tersimpan, jadi ekstensi tetap mati | `gsettings get org.gnome.shell disable-user-extensions` = `true` |

**Penyebab:** kesalahan di `panel-pintas`. Ia membaca token dari keyring di dalam proses GNOME Shell, padahal GNOME Shell juga yang menggambar dialog password keyring.
Bila dialog itu sedang terbuka karena diminta program lain, memori rusak. Diulang di sesi terpisah: crash 3 dari 3; tanpa panggilan itu 0.

**Mengapa saat login:** login otomatis aktif, jadi keyring selalu terkunci dan dialog password muncul tiap login.

**Mengapa lolos uji:** uji sebelumnya memakai server Notion tiruan dan tidak pernah memakai keyring yang terkunci.

**Perbaikan:** token dibaca program terpisah (`token.js`) yang tidak pernah memunculkan dialog. Uji di keadaan yang sama: 0 crash dari 4.

**Belum tuntas:** `gnome-keyring-daemon` juga crash sekitar 1 menit setelah login (15.02 dan 16.02), saat ekstensi mati, jadi bukan dari ekstensi.
Pesannya `perform_next_unlock: assertion failed`: beberapa program meminta kunci bersamaan. Baru muncul 24 Des; dugaan: sejak akun Google ditambahkan di Online Accounts.

---

## 2. Berkas yang diubah atau dibuat

| Letak | Perubahan | Nilai lama / batal |
|---|---|---|
| `~/.bashrc` | nvm dimuat saat dipakai, judul tab, riwayat 50.000 | `~/.bashrc.bak-2026-12-23`; bandingkan dengan `diff` |
| `~/.config/wezterm/wezterm.lua` | OpenGL, `animation_fps` 1, warna tepi, SSH domain, `+` mengikuti ssh, konfirmasi tutup | tidak ada cadangan; nilai lama: `WebGpu`, 120, tepi 2px `#7E9CD8`, `NeverPrompt` |
| `~/.config/Code/User/settings.json` | tema `Kanagawa`; 3 opsi `peacock.surpriseMe…`; `peacock.keepBadgeColor`; `workbench.settings.applyToAllProfiles`; 9 warna favorit diganti warna redup | `settings.json.bak-2026-12-24` = sebelum warna redup; tema lama `Catppuccin Frappé` |
| `~/.config/variety/variety.conf` | sumber = folder lukisan, tiap 1 jam | `variety.conf.bak-2026-12-24` |
| `~/.config/git/ignore` | baris `.vscode/` | hapus baris itu |
| `~/.ssh/dptsi/config` (22 Des) | alias `dptsi-<akun>[-ts]` | alias lama per GPU dan `vpn-up.sh` dihapus |
| `~/Pictures/Kanagawa/` | 7 lukisan + versi berbingkai | hapus foldernya |
| `~/.local/share/gnome-shell/extensions/` | symlink `grid-overview@fren`, `panel-pintas@fren` | hapus symlink-nya |
| `~/.local/share/applications/id.fren.Tugas.desktop` | aplikasi Tugas (Notion mini) | hapus berkasnya |
| `~/.vscode/extensions/` | `qufiwefefwoyn.kanagawa` | `code --uninstall-extension qufiwefefwoyn.kanagawa` |

Peacock juga menulis `.vscode/settings.json` sendiri di setiap proyek yang dibuka. Empat yang sudah ada diganti ke warna redup (24 Des): `DPTSI-2026`, `abmas-sementara`,
`~`, dan `Latihan` (ICPC); warna lamanya `#dd0531`, `#007fff`, `#f9e64f`, `#215732`.

---

## 3. Pengaturan GNOME

| Kunci | Sekarang | Sebelumnya |
|---|---|---|
| `org.gnome.shell` `enabled-extensions` | ditambah `grid-overview@fren` dan `panel-pintas@fren` | tanpa keduanya |
| `org.gnome.shell` `disable-user-extensions` | `false` | sempat `true` akibat crash |
| `org.gnome.desktop.interface` `accent-color` | `blue` | `slate` |
| `… gtk-theme` dan `icon-theme` | `Yaru-blue-dark` | `Yaru-sage-dark` |
| `…dash-to-dock` `dock-fixed` | `false` | `true` |
| `…wm.keybindings` `switch-to-workspace-1…12`, `move-to-workspace-1…12` | `Super[+Shift]+F1…F12` | 1 = `Super[+Shift]+Home`, lainnya kosong |
| `…media-keys` `help` | kosong | `Super+F1` |
| `Super+G`, `Super+T`, dan `Super+C` | dari ekstensi `grid-overview` dan `panel-pintas` | belum dipakai |
| `…vitals` `hot-sensors` | 3 sensor, lalu ditambah sendiri lewat menu | 8 sensor, lihat [kanagawa](kanagawa.md) |

---

## 4. Di luar laptop

| Tempat | Perubahan |
|---|---|
| Notion | database kosong **Tugas** dibuat 24 Des, tidak dipakai, boleh dihapus |
| Keyring GNOME | entri "Token Notion untuk panel-pintas" (disimpan sendiri lewat `simpan-token.py`) |

---

## 5. Memeriksa sendiri

| Saya ingin... | Perintah |
|---|---|
| Semua perubahan catatan dan ekstensi | `cd ~/Tools && git log --since=2026-12-22 --stat` |
| Isi satu commit | `git show <hash>` |
| Perbedaan `.bashrc` | `diff ~/.bashrc.bak-2026-12-23 ~/.bashrc` |
| Perbedaan Variety | `diff ~/.config/variety/variety.conf.bak-2026-12-24 ~/.config/variety/variety.conf` |
| Pengaturan GNOME yang bukan bawaan | `dconf dump /org/gnome/ \| less` |
| Status ekstensi | `gnome-extensions list --enabled` · `gnome-extensions info <uuid>` |
| Crash GNOME Shell | `journalctl -g "GNOME Shell crashed"` |

Ekstensi mati semua lagi → `gsettings set org.gnome.shell disable-user-extensions false`.
Curiga satu ekstensi → `gnome-extensions disable <uuid>` dulu, baru nyalakan saklarnya.

---

← `google-calendar.md` · → `protege.md`
