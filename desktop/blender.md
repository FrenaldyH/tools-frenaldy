# blender

> Suite 3D open-source — modeling, animasi, dan render. Versi 4.2.23 LTS, jalan dari tarball di `~/Applications/blender-4.2/` (bukan apt).

---

# 🎯 Tujuan

Membuat dan merender konten 3D: model, material, animasi, dan gambar/video hasil akhir.

Blender punya dua wajah yang memakai mesin yang sama:

- **GUI** → untuk mengerjakan scene secara interaktif.
- **Headless** (`-b`) → untuk merender atau menjalankan skrip Python tanpa jendela.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Membuat atau mengedit model 3D dan file `.blend`.
- Merender gambar atau animasi.
- Mengotomasi pekerjaan 3D lewat Python (`bpy`).

---

# ❌ Kapan TIDAK digunakan?

Blender bukan:

- Editor video utama → ada VSE bawaan, tapi untuk editing berat pakai tool khusus.
- Game engine → Blender 2.8+ tidak lagi punya game engine bawaan.
- Tool CAD presisi teknik → Blender memodelkan **mesh** (permukaan), bukan solid parametrik.

---

# 🧠 Mental Model

```
   File .blend  (satu file berisi SELURUH scene)
        │   objek, mesh, material, kamera, lampu, animasi
        ▼
   Render engine  ← pilih salah satu
        ├── Workbench : preview cepat, tanpa realisme
        ├── Eevee     : real-time (rasterisasi di GPU via OpenGL)
        └── Cycles    : path tracing (akurat, lambat) di CPU atau GPU
        ▼
   Gambar (PNG/EXR) atau video
```

Kuncinya: **model dan render adalah dua tahap terpisah.** Scene yang sama bisa
dirender dengan engine berbeda tanpa mengubah modelnya.

GUI dan headless membaca file `.blend` yang sama; bedanya hanya ada tidaknya jendela.

---

# ⚙️ Konfigurasi Saya

Instalasi (tarball Linux x64, bukan lewat apt):

```
~/Applications/blender-4.2/     ← binary + Python bawaan (±1,3 GB) + blender-4.2.23.sha256
~/.config/blender/4.2/          ← preferensi user (config/, extensions/)
```

| Hal | Kondisi (dicek 2026-11-04) |
|-----|----------------------------|
| Versi | 4.2.23 LTS, build 2026-07-21 |
| Ada di `PATH`? | **Tidak** → jalankan dengan path lengkap |
| Launcher di menu aplikasi? | **Tidak ada** di `~/.local/share/applications` |
| Python bawaan | 3.11.7 (terpisah dari Python sistem) |
| `blender.desktop` | Ada di folder Blender, tapi `Exec=blender %f` bersifat relatif, jadi tidak berfungsi apa adanya |

## Soal checksum

`~/Applications/blender-4.2/blender-4.2.23.sha256` adalah daftar checksum rilis resmi
**semua platform** (macOS, Windows, Linux). Baris yang relevan:

```
bea0eb3146be13eae6225409a117b215184f41b7f79e799f97cb3abb8f6dc404  blender-4.2.23-linux-x64.tar.xz
```

Arsip `.tar.xz`-nya sudah tidak ada, jadi unduhan **tidak bisa diverifikasi ulang**
sekarang. Kalau ingin memverifikasi lagi, unduh ulang arsipnya lalu:

```bash
sha256sum -c --ignore-missing blender-4.2.23.sha256
```

## Status GPU (2026-11-04) ⚠️

Cycles saat ini **hanya melihat CPU** (Intel i7-13650HX). RTX 4050 tidak terdaftar
di backend CUDA maupun OptiX.

Penyebab yang terbukti dari pemeriksaan:

- `nvidia-smi` gagal berkomunikasi dengan driver.
- Modul kernel `nvidia` **tidak termuat** (`lsmod` hanya menunjukkan `nvidia_wmi_ec_backlight`).
- Kernel yang berjalan `7.0.0-42-generic` tidak punya `nvidia.ko`. Paket
  `linux-modules-nvidia-595-open-*` hanya terpasang untuk kernel **-34 dan -38**.

Artinya update kernel membawa -42, tetapi modul NVIDIA bawaannya belum ikut.
Library CUDA/OptiX (`libcuda`, `libnvoptix`) sendiri sudah ada; yang hilang hanya modul kernel-nya.

Cek ulang kapan saja:

```bash
lsmod | grep '^nvidia '        # kosong = modul belum termuat
nvidia-smi                     # harus menampilkan RTX 4050
```

Perbaikan (belum dicoba, perlu `sudo`):

```bash
# Package name follows the pattern of the installed -34 / -38 packages;
# whether -42 exists in the repo yet is unverified.
sudo apt install linux-modules-nvidia-595-open-$(uname -r)
```

Alternatif tanpa instalasi: boot ke kernel -38 lewat menu GRUB (Advanced options).

---

# ⭐ Level 1 (Wajib)

## Menjalankan Blender

```bash
~/Applications/blender-4.2/blender
```

Dengan file:

```bash
~/Applications/blender-4.2/blender scene.blend
```

Cek versi tanpa membuka GUI:

```bash
~/Applications/blender-4.2/blender --version
```

---

## Navigasi viewport

| Aksi | Kontrol |
|------|---------|
| Putar (orbit) | Tahan klik tengah (MMB) + geser |
| Geser (pan) | Shift + MMB |
| Zoom | Scroll |
| Fokus ke objek terpilih | Numpad `.` |

---

## Transformasi & mode

| Aksi | Tombol |
|------|--------|
| Pindah / Putar / Skala | `G` / `R` / `S` |
| Batasi ke sumbu | Tambah `X`, `Y`, atau `Z` setelahnya |
| Tambah objek | Shift + `A` |
| Hapus | `X` |
| Edit mode ↔ Object mode | `Tab` |
| Pilih semua | `A` |

---

## Render & simpan

| Aksi | Tombol |
|------|--------|
| Render gambar | `F12` |
| Simpan | Ctrl + `S` |

---

# 🚀 Level 2 (Sering)

## Render dari terminal (headless)

```bash
# Render a single frame (frame 1) of scene.blend to PNG
~/Applications/blender-4.2/blender -b scene.blend -E CYCLES -o //out_#### -F PNG -f 1
```

| Flag | Arti |
|------|------|
| `-b` | Background — tanpa GUI |
| `-E CYCLES` | Pilih render engine |
| `-o //out_####` | Pola output; `//` = folder file `.blend`, `####` = nomor frame |
| `-F PNG` | Format gambar |
| `-f 1` | Render frame 1 |
| `-a` | Render seluruh animasi |
| `-s 1 -e 50` | Batasi rentang frame (harus sebelum `-a`) |

---

## Memilih device Cycles dari CLI

```bash
~/Applications/blender-4.2/blender -b scene.blend -E CYCLES -f 1 -- --cycles-device OPTIX
```

Argumen setelah `--` diteruskan ke Cycles. Nilai: `CPU`, `CUDA`, `OPTIX`.
Percuma dipilih kalau GPU belum terdeteksi (lihat **Status GPU** di atas).

---

## Mengecek device Cycles yang terdeteksi

```bash
# List compute devices Cycles can see, per backend
~/Applications/blender-4.2/blender -b --factory-startup --python-expr "
import bpy
p = bpy.context.preferences.addons['cycles'].preferences
for t in ('CUDA', 'OPTIX'):
    p.compute_device_type = t
    p.refresh_devices()
    print(t, [d.name for d in p.devices])
" | grep -E 'CUDA|OPTIX'
```

Hasil 2026-11-04: kedua backend hanya menampilkan CPU.

Di GUI: **Edit → Preferences → System → Cycles Render Devices**.

---

## Menjalankan skrip Python

```bash
~/Applications/blender-4.2/blender -b scene.blend --python script.py
```

Skrip berjalan di Python **bawaan Blender** (3.11.7), bukan Python sistem.
Modul `bpy` hanya tersedia di sana.

---

## Membuka GUI dengan RTX (offload OpenGL)

Mengikuti mekanisme di `prime-gpu.md`:

```bash
__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia ~/Applications/blender-4.2/blender
```

Ini mempengaruhi **viewport** (OpenGL, termasuk Eevee). Render **Cycles** di GPU
adalah jalur terpisah: ia memakai CUDA/OptiX langsung ke driver, lewat pengaturan
Preferences, tidak lewat variabel di atas. (Ini pemahaman saya tentang arsitekturnya,
belum saya uji karena modul NVIDIA sedang tidak termuat.)

---

# 💻 Workflow

Buat scene (model, material, lampu, kamera)

↓

Pratinjau cepat dengan Workbench/Eevee

↓

Pilih engine akhir; kalau Cycles, cek device di Preferences

↓

`F12` untuk satu gambar, atau render CLI untuk animasi panjang

↓

Simpan `.blend` (Ctrl+S) sebelum merender dari terminal

---

# 🤝 Integrasi

## prime-gpu

Menentukan GPU mana yang menggambar viewport. Lihat `desktop/prime-gpu.md`.

---

## nvidia-smi

Membuktikan RTX benar-benar bekerja saat render Cycles (proses `blender`
muncul di daftar Processes). Saat ini perintah itu sendiri gagal, lihat **Status GPU**.

---

## btop

Memantau beban CPU selama render CPU yang lama.

---

## git

File `.blend` berupa biner. Bisa disimpan di git, tapi `git diff` tidak
menunjukkan perubahan yang bermakna dan repo cepat membengkak.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengetik `blender` dan mengira perintahnya ada.

Blender di sini tidak ada di `PATH`. Pakai path lengkap
`~/Applications/blender-4.2/blender`, atau buat alias sendiri.

---

## Salah

Menaruh `-f 1` / `-a` sebelum argumen lain di CLI.

Blender memproses argumen **berurutan**. `-f` dan `-a` langsung memicu render
saat dibaca, jadi opsi setelahnya (`-E`, `-o`) diabaikan untuk render itu.
Letakkan `-f` / `-a` di **paling akhir**.

---

## Salah

Mengira Cycles otomatis memakai RTX hanya karena laptop punya RTX.

Cycles memakai CPU kecuali device GPU diaktifkan di Preferences, dan itu pun
hanya kalau driver NVIDIA benar-benar termuat. Verifikasi dengan skrip cek device di atas.

---

## Salah

Mengira unduhan sudah terverifikasi karena ada file `.sha256`.

File checksum hanya bernilai kalau **dicocokkan** dengan arsipnya. Arsipnya
sudah tidak ada (yang tersisa hanya `~/Applications/blender-4.2/blender-4.2.23.sha256`).

---

## Salah

Memakai `pip install` Python sistem untuk skrip Blender.

Skrip Blender berjalan di Python bawaan Blender. Paket tambahan harus
dipasang ke Python itu, bukan ke Python sistem.

---

# 🧠 Tips

Kalau render Cycles terasa sangat lambat, jangan menebak. Cek dulu device
yang dipakai. Render CPU di scene berat bisa puluhan kali lebih lambat dari
GPU, dan penyebabnya sering sekadar GPU belum terdeteksi.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Buka Blender | `~/Applications/blender-4.2/blender` |
| Cek versi | `~/Applications/blender-4.2/blender --version` |
| Render 1 frame (CLI) | `blender -b f.blend -E CYCLES -o //out_#### -F PNG -f 1` |
| Render animasi | `blender -b f.blend -a` (taruh `-a` paling akhir) |
| Pilih device Cycles | `... -f 1 -- --cycles-device OPTIX` |
| Jalankan skrip | `blender -b f.blend --python s.py` |
| Cek GPU terdeteksi | skrip cek device / `nvidia-smi` |
| GUI dengan RTX | `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia blender` |
| Render | `F12` |
| Simpan | Ctrl+S |

---

# 📖 Sebelumnya

← `protege.md`

---

# 📖 Selanjutnya

→ `ffmpeg.md`
