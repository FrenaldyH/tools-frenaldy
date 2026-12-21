# apt

> Pemasang paket resmi Ubuntu (`.deb`): memasang, memperbarui, dan mencopot program beserta dependensinya dari repositori.

apt 3.2.2 di Ubuntu 26.04 (resolute). 2.300 paket terpasang, 140 di antaranya saya pasang sendiri (`apt-mark showmanual`).
Pilihan lain untuk memasang aplikasi: [snap](snap.md), [flatpak](flatpak.md).

---

## 1. Peta konsep

| Alat | Peran |
|---|---|
| `apt` | Antarmuka untuk manusia (progress bar, ringkas) |
| `apt-get` / `apt-cache` | Antarmuka stabil untuk skrip; opsi simulasi `-s` ada di sini |
| `dpkg` | Mesin di bawahnya: mengurus satu berkas `.deb`, tidak mengurus dependensi |
| Repositori | Daftar sumber di `/etc/apt/sources.list.d/` (+ `ubuntu.sources`) |
| Kunci (keyring) | Tanda tangan yang membuktikan repositori asli; dipakai lewat `signed-by` |

**Dipasang lewat apa?** Cek berurutan; yang pertama cocok adalah jawabannya.

| Cek | Kalau cocok |
|---|---|
| `dpkg -S $(command -v x)` menyebut nama paket | apt (halaman ini) |
| `snap list x` | [snap](snap.md) |
| `flatpak list --app` memuatnya | [flatpak](flatpak.md) |
| Ada di `npm ls -g` / `ls ~/go/bin` / `pip list --user` | per bahasa: [node](../bahasa/node.md), [go](../bahasa/go.md), [python](../bahasa/python.md) |
| Tidak ada di mana pun | manual (tarball/AppImage/skrip): hapus foldernya, `.desktop`, config, cache |

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Segarkan daftar paket | `sudo apt update` |
| Naikkan versi semua | `sudo apt upgrade` |
| Cari paket | `apt search kata` |
| Info + versi tersedia | `apt policy x` · `apt show x` |
| Pasang | `sudo apt install x` |
| Daftar yang saya pasang sendiri | `apt-mark showmanual` |
| Paket ini milik siapa (berkas ke paket) | `dpkg -S /usr/bin/x` |
| Isi berkas sebuah paket | `dpkg -L x` |
| Terpasang atau tidak | `dpkg -l x` (baris `ii` = terpasang) |
| **Simulasi** copot (tidak mengubah apa pun) | `apt-get -s purge x` |
| Copot program, config tetap | `sudo apt remove x` |
| Copot program **dan** config paket | `sudo apt purge x` |
| Buang dependensi yatim | `sudo apt autoremove` (cek dulu: `apt-get -s autoremove`) |

---

## 3. Copot bersih

1. Tutup aplikasinya (`pgrep -af x`).
2. `apt-get -s purge x`: lihat baris `Remv`/`Purg`; kalau ada paket lain yang tidak saya inginkan ikut tercabut, batalkan.
3. `sudo apt purge x` lalu `sudo apt autoremove`.
4. Cari sisa di folder rumah (tidak disentuh apt): `find ~ -maxdepth 4 -iname '*x*' -not -path '*/.git/*' 2>/dev/null`
   → `~/.config/x`, `~/.cache/x`, `~/.local/share/x`, `~/.local/share/applications/x.desktop`.
5. Bila paketnya dari repo pihak ketiga: buang repo + kuncinya (bagian 4).

---

## 4. Repo pihak ketiga

Aplikasi non-Ubuntu biasanya menambah satu berkas di `/etc/apt/sources.list.d/` dan satu kunci. Mencopot aplikasinya
**tidak** membuang keduanya, jadi `apt update` tetap menghubungi server vendor.

| Saya ingin... | Perintah |
|---|---|
| Lihat semua sumber | `ls /etc/apt/sources.list.d/` |
| Cari kunci sebuah repo | `grep -i signed-by /etc/apt/sources.list.d/x.*` |
| Buang repo + kunci | `sudo rm /etc/apt/sources.list.d/x.list <path signed-by>` lalu `sudo apt update` |
| Buang PPA | `sudo add-apt-repository --remove ppa:<pemilik>/<nama>` (belum saya coba) |

---

## 5. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Unable to locate package` | Salah nama, belum `update`, atau bukan paket apt | `apt search`, `sudo apt update`, cek bagian 1 |
| `NO_PUBKEY` / `not signed` saat `update` | Kunci repo hilang atau salah | Periksa jalur `signed-by` di berkas repo |
| `Could not get lock /var/lib/dpkg/lock` | apt/Software Updater lain sedang jalan | Tunggu; jangan hapus berkas lock |
| `apt purge` mau mencabut banyak paket | Paket itu dependensi bersama | Batal; simulasikan dulu dengan `-s` |
| Perintah `x` masih ada setelah dicopot | Salinan lain (`~/.local/bin`, `/usr/local/bin`, nvm) | `type -a x` |

---

## 6. Jebakan

- `remove` menyisakan config di `/etc`; `purge` membuangnya. Pasang ulang setelah `remove` mengembalikan setelan lama.
- `autoremove` hanya membuang dependensi yang dulu ikut otomatis, bukan paket yang saya pasang sendiri.
- apt tidak menyentuh `~/.config`, `~/.cache`, `~/.local/share`: sisa Unity Hub dulu ±290 MB di luar editornya.
- Hanya `apt` yang tahu paket `.deb`; aplikasi snap/flatpak/manual tidak muncul di `apt list` / `dpkg -l`.
- `dpkg -i x.deb` memasang tanpa mengurus dependensi; lebih aman `sudo apt install ./x.deb`.

---

## 7. Di setup saya

2.300 paket terpasang · 140 manual · 0 ditahan (`apt-mark showhold`) · `autoremove`: kosong (dicek 21 Des 2026).

Repo pihak ketiga (`/etc/apt/sources.list.d/`) dan kuncinya:

| Repo | Kunci |
|---|---|
| brave | `/usr/share/keyrings/brave-browser-archive-keyring.gpg` |
| google-chrome | `/usr/share/keyrings/google-chrome.gpg` |
| vscode | `/usr/share/keyrings/microsoft.gpg` |
| wezterm | `/usr/share/keyrings/wezterm-fury.gpg` |
| docker | `/etc/apt/keyrings/docker.asc` |
| openvpn3 | `/etc/apt/keyrings/openvpn.asc` |
| pgadmin4 | `/etc/apt/keyrings/packages-pgadmin-org.gpg` |
| deadsnakes (PPA, `python3.10` 3.10.22) | tertulis di berkas `.sources` (belum saya periksa isinya) |

`.deb` lepas: `staruml` ([staruml](../desktop/staruml.md)), `projectlibre`. Paket dari repo di atas: [code](../dev/code.md),
[docker](../devops/docker.md), [pgadmin](../data/pgadmin.md), [wezterm](../terminal/wezterm.md), [openvpn3](../cyber/openvpn3.md).
Cadangan sumber Ubuntu: `ubuntu.sources.bak`, `ubuntu.sources.curtin.orig`.

---

← `README.md` (indeks) · → `snap.md`
