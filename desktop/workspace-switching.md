# workspace-switching

> Pengaturan bawaan GNOME Shell: apakah Alt+Tab (dan dock) menampilkan window dari semua workspace atau hanya workspace aktif.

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
| Semua shortcut jendela/workspace/tiling | lihat [shortcut](shortcut.md) |

---

## 2. Jebakan

- `org.gnome.shell.app-switcher` punya kunci bernama sama tetapi sudah usang: mengubahnya tidak berefek dan tidak memunculkan error.
- Alt+Tab dan dock diatur terpisah; mengubah `window-switcher` tidak mengisolasi ikon dock.

---

## 3. Di setup saya

| Schema | Kunci | Nilai |
|---|---|---|
| `org.gnome.shell.window-switcher` | `current-workspace-only` | `true` |
| `org.gnome.shell.app-switcher` (usang) | `current-workspace-only` | `false` |
| `org.gnome.shell.extensions.dash-to-dock` | `isolate-workspaces` | `false` (dock masih gabungan) |

Ekstensi tiling-assistant juga bekerja per workspace, jadi setiap workspace terasa seperti desktop terpisah.

---

← `prime-gpu.md` · → `shortcut.md`
