# grid-overview

> Ekstensi GNOME buatan sendiri: jendela di tampilan `Super` tersusun dalam grid sama besar, dan `Super+G` menata jendela asli ke grid yang sama.

GNOME Shell 50.1, Wayland. Sumber: [grid-overview@fren/](grid-overview@fren/).

---

## 1. Susunan

| Jumlah jendela | Grid (kolom × baris) |
|---|---|
| 1 / 2 | penuh / 2×1 |
| 3–4 | 2×2 |
| 5–6 | 3×2 |
| 7–9 | 3×3 |
| 10–12 / 13–16 | 4×3 / 4×4 |

Urutan = urutan jendela dibuka, kiri ke kanan lalu ke bawah. Sel sisa dibiarkan kosong.

---

## 2. Perintah harian

| Saya ingin... | Tombol / perintah |
|---|---|
| Lihat semua jendela di workspace ini | `Super` |
| Tata jendela asli di workspace dan monitor ini | `Super+G` |
| Perbesar satu jendela lagi | `Super+↑` |
| Matikan / nyalakan ekstensi | `gnome-extensions disable grid-overview@fren` / `enable` |
| Ganti tombolnya | `gsettings --schemadir ~/Tools/desktop/grid-overview@fren/schemas set org.gnome.shell.extensions.grid-overview tile-grid "['<Super>g']"` |
| Uji rumus grid | `gjs -m ~/Tools/desktop/grid-overview@fren/grid.test.js` |

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| Tidak berefek setelah kode diubah | Wayland hanya memuat kode ekstensi saat login | logout, lalu login |
| Mati setelah Ubuntu naik versi | `shell-version` di `metadata.json` belum memuat versi GNOME baru | uji dulu, lalu tambahkan versinya |
| Error | | `journalctl --user -b -g grid-overview` |

---

## 4. Jebakan

- `Super+G` tidak punya tombol "kembalikan": ukuran lama tidak disimpan.
- Aplikasi dengan ukuran minimum lebih besar dari sel akan menimpa tetangganya; di 1080p nyaman sampai 6 jendela.
- Jendela minimized, fullscreen, dan dialog dilewati.
- Ekstensi mengganti fungsi internal GNOME (`WorkspaceLayout._createBestLayout`), jadi bisa rusak di versi GNOME berikutnya.

---

## 5. Di setup saya

Dipasang lewat symlink `~/.local/share/gnome-shell/extensions/grid-overview@fren` → `~/Tools/desktop/grid-overview@fren`.
Skema diubah → `glib-compile-schemas ~/Tools/desktop/grid-overview@fren/schemas`. Berjalan bersama Tiling Assistant.

---

← `shortcut.md` · → `kanagawa.md`
