# code (VS Code)

> Editor kode; CLI `code` membuka file/folder dan mengelola ekstensi dari terminal.

VS Code 1.149.0, di `/usr/bin/code`.

---

## 1. CLI

| Saya ingin... | Perintah |
|---|---|
| Buka folder sebagai workspace | `code .` |
| Buka berkas di baris tertentu | `code -g file.py:42` |
| Bandingkan dua berkas | `code --diff a.txt b.txt` |
| Daftar / pasang / copot ekstensi | `code --list-extensions` / `--install-extension <id>` / `--uninstall-extension <id>` |
| Buka di jendela yang sudah ada | `code -r file` |

---

## 2. Shortcut

| Aksi | Shortcut |
|---|---|
| Semua perintah | `Ctrl+Shift+P` |
| Lompat ke berkas | `Ctrl+P` |
| Terminal terintegrasi | `` Ctrl+` `` |
| Cari di semua berkas (ripgrep) | `Ctrl+Shift+F` |
| Tambah kursor atas/bawah | `Ctrl+Alt+↑/↓` |
| Pilih semua kemunculan kata | `Ctrl+Shift+L` |
| Format dokumen | `Shift+Alt+F` |

---

## 3. Jebakan

- `code` tidak dikenal di terminal → Command Palette → "Shell Command: Install 'code' command in PATH".
- Ekstensi berlebihan → editor berat; audit dengan `code --list-extensions`.
- Ganti nama/pindah folder proyek → riwayat editor dan sesi Claude Code per path ikut "hilang" (data lama masih di `~/.claude/projects/`).

---

## 4. Di setup saya

`alias bashrc='code ~/.bashrc'`. Claude Code berjalan sebagai ekstensi VS Code.

Peacock memberi warna otomatis ke setiap proyek yang belum berwarna (`peacock.surpriseMeOnStartup`, urut dari 9 warna favorit gelap bernuansa Kanagawa; semua profil).
Cara Peacock memilih: proyek yang sudah punya `peacock.color` dibiarkan; yang belum mendapat warna favorit berikutnya menurut penghitungnya sendiri.
Ia **tidak** memeriksa warna yang sudah dipakai proyek lain, jadi:

- warna yang dipasang manual tidak menggeser penghitung, dan bisa kembar dengan proyek baru;
- mengubah daftar favorit mengulang penghitung dari atas → taruh warna yang belum terpakai paling atas;
- proyek ke-10 dan seterusnya pasti mengulang (hanya ada 9 warna).

Berlaku di semua profil lewat `workbench.settings.applyToAllProfiles` (24 Des 2026), asalkan Peacock terpasang di profil itu:
`code --install-extension johnpapa.vscode-peacock --profile "<nama>"`. Tema (`Kanagawa`) tetap per profil.
Warnanya disimpan di `.vscode/settings.json` proyek itu. Folder `.vscode/` diabaikan di semua repo lewat
`~/.config/git/ignore` (gitignore global); untuk repo yang memang ingin membagikannya: `git add -f .vscode/<berkas>`. Ganti: `Ctrl+Shift+P` → "Peacock: Change to a Favorite Color".

---

← `wails.md` · → `gh.md`
