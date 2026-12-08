# fastfetch

> Ringkasan info sistem sekali lihat (OS, kernel, CPU, GPU, RAM, disk) dengan logo distro. Pengganti cepat neofetch.

Konfigurasi: `~/.config/fastfetch/config.jsonc` (JSON + komentar `//`). Setiap baris output = satu *module*.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Info sistem | `fastfetch` |
| Tanpa logo | `fastfetch -l none` |
| Abaikan config (cek config rusak atau tidak) | `fastfetch -c none` |
| Satu module saja | `fastfetch -s cpu` |
| Daftar module | `fastfetch --list-modules` |
| Nilai valid sebuah opsi | `fastfetch --help logo-type` |
| Buat config awal | `fastfetch --gen-config` |

---

## 2. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| Output kosong, `JsonConfig Error: Invalid enum string` | nilai opsi salah (mis. `logo.type: "image"`) | `fastfetch --help <opsi>`; untuk gambar di WezTerm pakai `"iterm"` |
| Logo tidak muncul | `source` menunjuk berkas yang tidak ada | hapus blok `logo` → logo distro bawaan |

Satu nilai salah membuat **seluruh** config ditolak; uji `fastfetch` setiap selesai mengedit.

---

## 3. Di setup saya

Module: `title, separator, os, host, kernel, uptime, shell, terminal, cpu, gpu, memory, disk, localip, battery, break, colors`.

Butuh pemantauan terus-menerus → [btop](btop.md); fastfetch hanya potret sekali.

---

← `wizterm.md` · → `btop.md`
