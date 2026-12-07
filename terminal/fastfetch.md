# fastfetch

> Menampilkan ringkasan informasi sistem di terminal, dengan logo distro.

---

# 🎯 Tujuan

Menampilkan info sistem secara ringkas dan cepat:

- OS & versi
- Kernel
- Uptime
- Shell & terminal
- CPU, GPU, RAM, Disk
- IP lokal
- Baterai

Ditulis dalam bahasa C, sehingga jauh lebih cepat dibanding `neofetch` yang ditulis dengan Bash.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Ingin cek spesifikasi mesin dengan cepat.
- Screenshot setup terminal (ricing).
- Memastikan versi kernel/driver setelah update.
- Cek mesin baru / VM / server yang belum familiar.

---

# ❌ Kapan TIDAK digunakan?

`fastfetch` hanya **menampilkan**, tidak menganalisis.

| Tujuan | Tool |
|--------|------|
| Ringkasan sistem sekilas | `fastfetch` |
| Monitoring proses realtime | `htop` / `btop` |
| Detail hardware lengkap | `lshw`, `inxi` |
| Sisa disk per partisi | `df -h` |

---

# 🧠 Mental Model

```
fastfetch
     │
     ▼
Baca config.jsonc
     │
     ▼
Jalankan tiap "module" (os, cpu, gpu, ...)
     │
     ▼
Cetak logo di kiri + hasil module di kanan
```

Setiap baris output = satu **module**.

Mengatur tampilan = menambah/mengurangi/mengurutkan module.

---

# ⚙️ Konfigurasi Saya

Lokasi:

```
~/.config/fastfetch/config.jsonc
```

Module yang saya aktifkan:

`title`, `separator`, `os`, `host`, `kernel`, `uptime`, `shell`, `terminal`,
`cpu`, `gpu`, `memory`, `disk`, `localip`, `battery`, `break`, `colors`

Format file adalah **JSONC** (JSON + komentar `//`), jadi boleh menyimpan
konfigurasi cadangan dalam bentuk komentar.

---

# ⭐ Level 1 (Wajib)

## Menampilkan info sistem

```bash
fastfetch
```

---

## Tanpa logo

```bash
fastfetch -l none
```

---

## Abaikan config (pakai bawaan)

```bash
fastfetch -c none
```

Berguna untuk mengecek apakah masalah ada di config atau di fastfetch itu sendiri.

---

# 🚀 Level 2 (Sering)

## Melihat semua module yang tersedia

```bash
fastfetch --list-modules
```

---

## Menampilkan satu module saja

```bash
fastfetch -s cpu
```

---

## Melihat nilai valid sebuah opsi

```bash
fastfetch --help logo-type
```

Sangat berguna saat config error karena nilai enum salah.

---

## Membuat config awal

```bash
fastfetch --gen-config
```

---

# 💻 Workflow

Buka terminal

↓

```bash
fastfetch
```

↓

Cek OS, kernel, RAM, GPU sekilas

↓

Lanjut kerja

---

# 🤝 Integrasi

## bash

Bisa dipanggil otomatis di akhir `~/.bashrc` agar muncul setiap membuka terminal.

Catatan: ini menambah waktu start shell (walau fastfetch sendiri hanya ~0.02 detik).

---

## wezterm

Logo berupa gambar asli (bukan ASCII) butuh dukungan protokol gambar dari terminal.

WezTerm mendukung protokol **iTerm2** dan **sixel**.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah — `logo.type` diisi `"image"`

```jsonc
"logo": {
  "type": "image",
  "source": "~/.config/fastfetch/logo.png"
}
```

`"image"` **bukan** nilai yang valid.

Akibatnya seluruh config ditolak dengan pesan:

```
JsonConfig Error: Invalid enum string
```

dan fastfetch tidak menampilkan apa pun.

---

## Benar

Nilai valid untuk `logo.type`:

```
auto, builtin, small, file, file-raw, data, data-raw,
sixel, kitty, kitty-direct, kitty-icat, iterm, chafa, raw, none
```

Untuk gambar asli di WezTerm:

```jsonc
"logo": {
  "type": "iterm",
  "source": "~/.config/fastfetch/logo.png"
}
```

---

## Salah — menunjuk file logo yang belum ada

`source` harus menunjuk file yang benar-benar ada.

Kalau file belum disiapkan, lebih aman hapus blok `logo` sepenuhnya
supaya fastfetch memakai logo distro bawaan.

---

## Salah — mengira config error hanya mematikan sebagian fitur

Satu nilai salah membuat **seluruh** config ditolak, bukan hanya baris itu.

Selalu tes ulang dengan `fastfetch` setelah mengedit config.

---

# 🧠 Tips

Kalau output tiba-tiba kosong atau error, urutan diagnosa tercepat:

```bash
fastfetch -c none      # fastfetch-nya sehat?
```

↓

Kalau sehat → masalah ada di `config.jsonc`.

↓

```bash
fastfetch --help <nama-opsi>
```

untuk melihat nilai yang valid.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Lihat info sistem | `fastfetch` |
| Tanpa logo | `fastfetch -l none` |
| Abaikan config | `fastfetch -c none` |
| Daftar module | `fastfetch --list-modules` |
| Satu module saja | `fastfetch -s cpu` |
| Nilai valid opsi | `fastfetch --help logo-type` |
| Buat config baru | `fastfetch --gen-config` |

---

# 📖 Sebelumnya

← `10-wezterm.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `terminal/` untuk saat ini.
