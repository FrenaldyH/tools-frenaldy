# uninstall-apps

> Cara mengenali sebuah aplikasi dipasang lewat apa, lalu mencopotnya sampai bersih (termasuk sisa config, cache, dan repo apt).

Ubuntu 26.04. Tidak ada satu perintah untuk semua: tiap sistem pemasangan punya daftar sendiri. Inventaris bahasa
pemrograman ada di [terpasang](../bahasa/terpasang.md); catatan ini untuk aplikasi.

---

## 1. Peta konsep

| Cara pasang | Mengenali | Copot |
|---|---|---|
| **apt** (`.deb`) | `dpkg -S $(command -v x)` menyebut nama paket | `sudo apt purge x` lalu `sudo apt autoremove` |
| **snap** | path `/snap/bin/x`; terdaftar di `snap list` | `sudo snap remove --purge x` |
| **flatpak** | terdaftar di `flatpak list --app` | `flatpak uninstall --delete-data <App ID>` |
| **Manual** (tarball/AppImage/skrip) | tidak ada di daftar mana pun; biasanya di `~/Applications`, `/opt`, atau `/usr/local/bin` | hapus folder + `.desktop` + config + cache |
| **Per bahasa** | `npm ls -g`, `ls ~/go/bin`, `pip list --user` | `npm uninstall -g x` · `rm ~/go/bin/x` · `pip uninstall x` |

Analogi satu kalimat: tiap sistem pemasangan punya buku tamunya sendiri, jadi *check-out* harus di tempat yang sama dengan *check-in*.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Tahu x dipasang lewat apa | `type -a x` lalu `dpkg -S $(command -v x)`; kalau kosong cek `snap list`, `flatpak list --app`, `~/Applications` |
| Daftar paket apt yang saya pasang sendiri | `apt-mark showmanual` |
| Info versi/sumber paket apt | `dpkg -l x` · `apt policy x` |
| **Simulasi** copot (tidak mengubah apa pun) | `apt-get -s purge x` |
| Copot apt + config paket | `sudo apt purge x` |
| Bersihkan dependensi yatim | `sudo apt autoremove` |
| Copot snap tanpa menyimpan snapshot data | `sudo snap remove --purge x` |
| Copot flatpak + data | `flatpak uninstall --delete-data <App ID>` |
| Bersihkan runtime flatpak tak terpakai | `flatpak uninstall --unused` |
| Cari sisa setelah dicopot | `find ~ -maxdepth 4 -iname '*x*' -not -path '*/.git/*' 2>/dev/null` |

---

## 3. Prosedur copot bersih

1. **Tutup** aplikasinya (`pgrep -af x`).
2. **Simulasikan** bila apt: `apt-get -s purge x` — lihat apakah ada paket lain yang ikut tercabut.
3. **Copot** dengan perintah sesuai tabel di atas.
4. **Cari sisa** di folder rumah: `~/.config/x`, `~/.cache/x`, `~/.local/share/x`, `~/.local/share/applications/x.desktop`, `~/.local/bin/x`.
5. **Repo apt pihak ketiga** (bila ada): hapus berkas di `/etc/apt/sources.list.d/` **dan** kuncinya. Cari kuncinya dengan
   `grep -i signed-by /etc/apt/sources.list.d/x.*`.
6. **Catatan di `~/Tools`**: hapus/ubah catatannya, README, dan rantai navigasi `← →` tetangganya, lalu commit.

---

## 4. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Unable to locate package` / `not installed` | Salah sistem: aplikasi itu snap/flatpak/manual | Ulangi pengenalan di bagian 2 |
| `apt purge` mau mencabut paket lain yang saya pakai | Paket itu dependensi bersama | Batal; pakai `apt remove` + cek `apt-mark showmanual` |
| Ikon masih muncul di menu setelah dicopot | `.desktop` buatan manual tertinggal | `rm ~/.local/share/applications/x.desktop` |
| `apt update` masih menghubungi server vendor | Repo pihak ketiga belum dibuang | Langkah 5 di atas |
| Perintah `x` masih ada setelah dicopot | Salinan lain (`~/.local/bin`, `/usr/local/bin`, nvm) | `type -a x` |

---

## 5. Jebakan

- `apt remove` menyisakan konfigurasi di `/etc`; `apt purge` membuangnya. Pasang ulang setelah `remove` mengembalikan setelan lama.
- `snap remove` **tanpa** `--purge` menyimpan snapshot data dulu (disk terpakai, tersimpan beberapa hari); dengan `--purge` data langsung hilang.
- `autoremove` hanya membuang dependensi yang dulu otomatis terpasang; tidak menyentuh paket yang saya pasang sendiri.
- Pencopotan oleh package manager tidak menyentuh folder di rumah (`~/.config`, `~/.cache`, `~/.local/share`). Sisa Unity Hub dulu ±290 MB di luar editornya.
- Aplikasi manual tidak punya "buku tamu": tidak ada yang melacak berkasnya, jadi catat sendiri letak `.desktop`, config, dan cache.
- Untuk proyek di dalam folder kerja (mis. proyek Unity di repo tugas), copot aplikasinya tidak menghapus proyek; putuskan terpisah.

---

## 6. Di setup saya

Dicek 21 Des 2026. Daftar apt dari log `dpkg` (parsial), bukan inventaris lengkap.

| Cara | Aplikasi |
|---|---|
| apt (pihak ketiga, punya repo sendiri) | `code`, `google-chrome-stable`, `brave-browser`, `docker-ce`, `openvpn3-client`, `zoom`, pgAdmin 4, WezTerm, Python via PPA deadsnakes |
| apt (`.deb` lepas) | `staruml` (8.1.0, di `/opt/StarUML`), `projectlibre` (1.9.0) |
| apt (repo Ubuntu) | `gh`, `ffmpeg`, `printer-driver-escpr`, `flatpak`; 140 paket `apt-mark showmanual` |
| snap | `postman`, `speedtest`, `snap-store`, `firmware-updater` (sisanya runtime/sistem: core*, gnome-*, mesa-*, snapd) |
| flatpak (mode user) | [notion](../desktop/notion.md) · detail di [flatpak](../desktop/flatpak.md) |
| Manual | `~/Applications/{camunda-c8run-8.10.3, camunda-modeler-5.52.0, jaamsim, neo4j-desktop}`; `protege` di `~/.local/bin`; `ollama` di `/usr/local/bin` (skrip resmi, cara copot ikut dokumentasi Ollama — belum saya coba) |
| npm global | `@anthropic-ai/claude-code`, `@mnemon-dev/mnemon`, `corepack`, `npm` |
| Go (`~/go/bin`) | `gopls`, `swag`, `wails` |

Repo apt pihak ketiga yang aktif (`/etc/apt/sources.list.d/`): brave, deadsnakes, docker, google-chrome, openvpn3, pgadmin4, vscode, wezterm.
Sudah dicopot: Unity (Hub + Editor) dan Blender, 21 Des 2026 — contoh siklus lengkap bagian 3.

---

← `code.md` · → `README.md` (indeks)
