# prime-gpu (hybrid graphics)

> Cara kerja dua GPU di laptop ini, dan cara memilih GPU mana yang dipakai.

---

# 🎯 Tujuan

Laptop ini punya dua GPU. Catatan ini menjelaskan pembagian tugasnya,
mode yang sedang aktif, dan cara menyuruh sebuah aplikasi memakai RTX.

Ini bukan dokumentasi satu tool, melainkan satu **topik sistem**
yang melibatkan beberapa perintah.

---

# 🖥️ Hardware

| Kartu | Driver | Perangkat | Peran |
|-------|--------|-----------|-------|
| card1 | i915 | Intel Raptor Lake-S UHD Graphics | Primary (`boot_vga=1`) |
| card2 | nvidia | GeForce RTX 4050 Laptop | Sekunder, dipanggil saat perlu |

Melihatnya sendiri:

```bash
lspci -nn | grep -iE "vga|3d"
```

---

# 🧠 Mental Model

Kunci memahami hybrid graphics: **GPU yang menggambar tidak harus
GPU yang tersambung ke layar.**

```
   Aplikasi
       │
       ├── default ──────────────► Intel iGPU ──► layar
       │
       └── diminta offload ─────► RTX 4050
                                       │
                                  hasil render
                                       │
                                       ▼
                                  Intel iGPU ──► layar
```

Pada laptop ini, layar tersambung ke Intel. RTX tidak punya jalur langsung
ke panel. Jadi ketika RTX dipakai, hasil gambarnya tetap **dititipkan**
ke Intel untuk ditampilkan.

Itulah sebabnya RTX bisa dimatikan total tanpa layar ikut mati —
dan sebabnya pemakaian RTX harus **diminta**, bukan terjadi sendiri.

---

# ⚙️ Konfigurasi Saya

Mode saat ini:

```bash
prime-select query
# on-demand
```

Bukti RTX menganggur saat tidak dipanggil (`nvidia-smi`):

| | |
|---|---|
| P-state | P8 (idle terdalam) |
| Daya | ~1 W dari 60 W |
| Utilisasi | 0% |
| Proses | hanya `gnome-shell` |

`switcheroo-control` **aktif**, sehingga menu klik-kanan GNOME
"Launch using Discrete Graphics Card" tersedia.

---

# 🔀 Tiga Mode PRIME

| Mode | Perilaku | Cocok untuk |
|------|----------|-------------|
| `on-demand` | Intel default, RTX saat diminta | **Aktif sekarang** — seimbang |
| `nvidia` | RTX menggambar semuanya | Gaming/render, sambil dicas |
| `intel` | RTX dimatikan total | Hemat baterai maksimal |

Mengganti:

```bash
sudo prime-select nvidia
```

Wajib logout atau reboot — perubahan tidak berlaku seketika.

---

# ⭐ Level 1 (Wajib)

## Cek mode aktif

```bash
prime-select query
```

---

## Cek GPU mana yang sedang menggambar

```bash
glxinfo -B | grep "OpenGL renderer"
```

Hasil saat ini:

```
OpenGL renderer string: Mesa Intel(R) Graphics (RPL-S)
```

Kata **Mesa** menandakan driver open-source (Intel/AMD).
Kalau NVIDIA yang aktif, string-nya menyebut GeForce tanpa Mesa,
karena NVIDIA memakai driver proprietary sendiri.

---

## Cek status RTX

```bash
nvidia-smi
```

---

# 🚀 Level 2 (Sering)

## Menjalankan aplikasi dengan RTX

```bash
__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia <aplikasi>
```

Untuk aplikasi Vulkan (kebanyakan game modern):

```bash
__NV_PRIME_RENDER_OFFLOAD=1 __VK_LAYER_NV_optimus=NVIDIA_only <aplikasi>
```

### Kenapa perlu dua variabel?

Keduanya bekerja di lapisan berbeda:

| Variabel | Tugas |
|----------|-------|
| `__NV_PRIME_RENDER_OFFLOAD=1` | Menyuruh driver NVIDIA bersiap menerima pekerjaan render |
| `__GLX_VENDOR_LIBRARY_NAME=nvidia` | Menyuruh GLVND mengarahkan panggilan OpenGL ke NVIDIA, bukan Mesa |

Satu menyiapkan penyedianya, satu lagi mengalihkan lalu lintasnya.
Hilang salah satu, offload tidak terjadi.

---

## Lewat GNOME (tanpa mengetik)

Klik kanan ikon aplikasi → **"Launch using Discrete Graphics Card"**.

Tersedia karena `switcheroo-control` aktif:

```bash
systemctl is-active switcheroo-control
```

---

## Di Steam

Tempel pada Launch Options game:

```
__NV_PRIME_RENDER_OFFLOAD=1 __VK_LAYER_NV_optimus=NVIDIA_only %command%
```

---

## Membuktikan offload berfungsi

```bash
glxinfo -B | grep "OpenGL renderer"
# Mesa Intel(R) Graphics (RPL-S)

__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia \
  glxinfo -B | grep "OpenGL renderer"
# NVIDIA GeForce RTX 4050 ...
```

Perintah yang sama, hasil berbeda — itu bukti mekanismenya hidup.

---

# 💻 Workflow

Mau menjalankan aplikasi berat

↓

Klik kanan ikonnya → "Launch using Discrete Graphics Card"

↓

Verifikasi RTX benar-benar terpakai:

```bash
nvidia-smi
```

↓

Proses aplikasi tersebut akan muncul di daftar

---

# 🤝 Integrasi

## nvidia-smi

Memastikan RTX benar-benar menerima pekerjaan, bukan sekadar menyala.

---

## intel_gpu_top

Sisi sebaliknya — memantau beban iGPU.

---

## btop

Menampilkan kedua GPU berdampingan lewat box `gpu0` dan `gpu1`.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira Linux otomatis memilih RTX saat membuka game, seperti Windows.

Tidak. Driver NVIDIA di Windows punya daftar profil aplikasi
yang otomatis memilih dGPU. Di Linux mekanisme itu **tidak ada** —
offload harus diminta secara eksplisit.

---

## Salah

Mencari `prime-run`.

Perintah itu milik Arch Linux, tidak ada di Ubuntu.
Paket `nvidia-prime` di Ubuntu hanya menyediakan `prime-select`.

Gunakan env var manual atau menu klik-kanan GNOME.

---

## Salah

Mengganti mode dengan `prime-select` lalu langsung menguji tanpa logout.

Perubahan baru berlaku setelah sesi dimulai ulang.

---

## Salah

Mengira RTX benar-benar mati total di mode on-demand.

`runtime_status` bernilai `active`, bukan `suspended`, karena
`gnome-shell` memegang device-nya — Wayland meng-enumerate semua GPU
saat start. Konsumsinya kecil (~1 W), tapi bukan nol.

Ini perilaku normal GNOME/Wayland, bukan salah konfigurasi.

---

# 🧠 Tips

Kalau ragu apakah sebuah aplikasi benar-benar memakai RTX,
jangan menebak dari FPS. Buka `nvidia-smi` dan lihat apakah
nama prosesnya muncul di daftar Processes.

Itu bukti yang tidak bisa dibantah.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Cek mode PRIME | `prime-select query` |
| Cek GPU aktif | `glxinfo -B \| grep "OpenGL renderer"` |
| Cek status RTX | `nvidia-smi` |
| Lihat GPU fisik | `lspci -nn \| grep -iE "vga\|3d"` |
| Jalankan dengan RTX (OpenGL) | `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia app` |
| Jalankan dengan RTX (Vulkan) | `__NV_PRIME_RENDER_OFFLOAD=1 __VK_LAYER_NV_optimus=NVIDIA_only app` |
| Ganti mode | `sudo prime-select nvidia` lalu logout |

---

# 📖 Sebelumnya

← `03-vitals.md`

---

# 📖 Selanjutnya

Belum ada.
