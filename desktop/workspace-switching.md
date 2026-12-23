# workspace-switching

> Pengaturan bawaan GNOME Shell: jumlah workspace, tombol lompatnya, dan apakah Alt+Tab (dan dock) menampilkan jendela dari semua workspace atau hanya yang aktif.

Bukan ekstensi; diatur lewat gsettings atau Settings → Multitasking → Application Switching.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Status Alt+Tab | `gsettings get org.gnome.shell.window-switcher current-workspace-only` |
| Alt+Tab hanya workspace aktif | `gsettings set org.gnome.shell.window-switcher current-workspace-only true` |
| Alt+Tab semua workspace (default GNOME) | `gsettings set org.gnome.shell.window-switcher current-workspace-only false` |
| Dock juga per workspace | `gsettings set org.gnome.shell.extensions.dash-to-dock isolate-workspaces true` |
| Pindah workspace | `Super+Page Up/Down` atau `Ctrl+Alt+←/→` |
| Lompat ke workspace 1–4 / bawa jendela | `Super+F1…F4` / `Super+Shift+F1…F4` |
| Jumlah workspace tetap | `gsettings set org.gnome.mutter dynamic-workspaces false` dan `gsettings set org.gnome.desktop.wm.preferences num-workspaces 4` |
| Kembali ke workspace dinamis | `gsettings reset org.gnome.mutter dynamic-workspaces` |
| Semua shortcut jendela/workspace/tiling | lihat [shortcut](shortcut.md) |

---

## 2. Jebakan

- `org.gnome.shell.app-switcher` punya kunci bernama sama tetapi sudah usang: mengubahnya tidak berefek dan tidak memunculkan error.
- Workspace tetap: nomor tidak bergeser walau ada yang kosong, tetapi tidak bertambah sendiri bila penuh.
- Alt+Tab dan dock diatur terpisah; mengubah `window-switcher` tidak mengisolasi ikon dock.

---

## 3. Di setup saya

| Schema | Kunci | Nilai |
|---|---|---|
| `org.gnome.mutter` | `dynamic-workspaces` | `false` (4 tetap: 1 coding, 2 remote, 3 browser dan catatan, 4 bebas) |
| `org.gnome.shell.window-switcher` | `current-workspace-only` | `true` |
| `org.gnome.shell.app-switcher` (usang) | `current-workspace-only` | `false` |
| `org.gnome.shell.extensions.dash-to-dock` | `isolate-workspaces` | `false` (dock masih gabungan) |

Ekstensi tiling-assistant juga bekerja per workspace, jadi setiap workspace terasa seperti desktop terpisah.

---

← `prime-gpu.md` · → `shortcut.md`
