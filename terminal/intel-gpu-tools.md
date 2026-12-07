# intel-gpu-tools (intel_gpu_top)

> Monitor realtime khusus GPU terintegrasi Intel.

---

# 🎯 Tujuan

Menampilkan aktivitas iGPU Intel secara detail: frekuensi, daya,
dan beban tiap *engine* di dalam GPU.

`nvidia-smi` melakukan hal yang sama untuk NVIDIA.
`intel_gpu_top` adalah padanannya untuk Intel.

Paket `intel-gpu-tools` sebenarnya berisi banyak utilitas,
tetapi yang dipakai sehari-hari praktis hanya `intel_gpu_top`.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Ingin tahu apakah suatu aplikasi benar-benar memakai iGPU atau dGPU.
- Memeriksa apakah pemutaran video memakai akselerasi hardware.
- Melihat beban iGPU saat laptop terasa panas padahal RTX menganggur.

---

# ❌ Kapan TIDAK digunakan?

| Tujuan | Tool |
|--------|------|
| Detail iGPU Intel | `intel_gpu_top` |
| Detail GPU NVIDIA | `nvidia-smi` |
| Kedua GPU sekaligus, sekilas | `btop` (box gpu0/gpu1) |
| GPU mana yang dipakai aplikasi | `glxinfo -B` |

`intel_gpu_top` **tidak** bisa membaca GPU NVIDIA sama sekali.

---

# 🧠 Mental Model

GPU Intel bukan satu unit tunggal. Di dalamnya ada beberapa *engine*
yang menangani jenis pekerjaan berbeda:

```
        iGPU Intel
             │
   ┌─────────┼─────────┬──────────┐
   ▼         ▼         ▼          ▼
  RCS       BCS       VCS       VECS
 render   blitter   video     video
 & 3D     & copy   decode    enhance
```

| Kolom | Engine | Menangani |
|-------|--------|-----------|
| `RCS` | Render/3D | Menggambar UI, game, kompositing |
| `BCS` | Blitter | Menyalin blok memori |
| `VCS` | Video | Encode/decode video |
| `VECS` | Video Enhance | Pemrosesan video tambahan |

Kegunaan praktisnya: kalau menonton video dan `VCS` bergerak,
berarti decoding berjalan di hardware. Kalau `VCS` diam tetapi CPU melonjak,
berarti decoding jatuh ke software — jauh lebih boros baterai.

---

# ⚙️ Konfigurasi Saya

Tidak ada file konfigurasi.

Tetapi ada satu syarat yang **wajib** dipenuhi di Ubuntu — lihat bagian berikut.

## Syarat izin (penting)

Data engine Intel dibaca lewat **perf**, subsistem profiling kernel,
yang dikunci oleh `perf_event_paranoid` (Ubuntu menyetelnya ke `4`).

Tanpa izin tambahan, hasilnya:

```
Failed to initialize PMU! (Permission denied)
```

Solusi yang dipakai di mesin ini:

```bash
sudo setcap cap_perfmon+ep /usr/bin/intel_gpu_top
```

Verifikasi:

```bash
/usr/sbin/getcap /usr/bin/intel_gpu_top
# /usr/bin/intel_gpu_top cap_perfmon=ep
```

Penjelasan lengkap soal `setcap`, arti `+ep`, dan mengapa NVIDIA tidak
memerlukannya ada di `12-btop.md`.

---

# ⭐ Level 1 (Wajib)

## Menjalankan

```bash
intel_gpu_top
```

Keluar dengan `q`.

---

## Kalau muncul "Permission denied"

Berarti capability belum terpasang (atau hilang setelah update paket):

```bash
sudo setcap cap_perfmon+ep /usr/bin/intel_gpu_top
```

Alternatif sekali pakai:

```bash
sudo intel_gpu_top
```

---

# 🚀 Level 2 (Sering)

## Mode teks berbaris (bukan TUI)

```bash
intel_gpu_top -l
```

Cocok untuk mengamati tren atau menyimpan ke file.

---

## Mengatur interval sampling

```bash
intel_gpu_top -s 1000
```

Satuannya milidetik.

---

## Menyimpan hasil pemantauan

```bash
intel_gpu_top -l -s 1000 > gpu.log
```

---

# 💻 Workflow

Laptop panas padahal RTX menganggur

↓

```bash
nvidia-smi          # pastikan dGPU memang idle
```

↓

```bash
intel_gpu_top       # lihat apakah iGPU yang sibuk
```

↓

Perhatikan engine mana yang aktif — RCS (grafis) atau VCS (video)

---

# 🤝 Integrasi

## btop

btop menampilkan ringkasan kedua GPU berdampingan.

`intel_gpu_top` dipakai saat butuh rincian per-engine yang tidak
ditampilkan btop.

Keduanya memerlukan `cap_perfmon` untuk membaca iGPU.

---

## nvidia-smi

Pembagiannya sederhana:

```
intel_gpu_top  → card1 (i915)
nvidia-smi     → card2 (nvidia)
```

---

## glxinfo

`glxinfo` menjawab "GPU mana yang dipakai aplikasi ini?"

`intel_gpu_top` menjawab "seberapa sibuk iGPU sekarang?"

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira "Permission denied" berarti driver rusak atau paket gagal dipasang.

Bukan. Ini murni pembatasan izin perf, dan pesan errornya sendiri
sudah menyebutkan `CAP_PERFMON`.

---

## Salah

Mengira `intel_gpu_top` bisa memantau RTX 4050.

Tidak bisa. Tool ini khusus i915. Gunakan `nvidia-smi`.

---

## Salah

Panik ketika suatu hari tool ini minta izin lagi padahal dulu sudah bisa.

Capability menempel pada file dan hilang saat paket di-update.
Jalankan ulang `setcap`.

---

# 🧠 Tips

Cara cepat menguji akselerasi video hardware: buka video di browser,
lalu perhatikan kolom `VCS`.

Bergerak → decoding di GPU (hemat baterai).
Diam tapi CPU tinggi → decoding di software (boros).

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Jalankan | `intel_gpu_top` |
| Keluar | `q` |
| Mode baris | `intel_gpu_top -l` |
| Ubah interval | `intel_gpu_top -s 1000` |
| Perbaiki izin | `sudo setcap cap_perfmon+ep /usr/bin/intel_gpu_top` |
| Cek capability | `/usr/sbin/getcap /usr/bin/intel_gpu_top` |
| Sekali pakai saja | `sudo intel_gpu_top` |

---

# 📖 Sebelumnya

← `12-btop.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `terminal/` untuk saat ini.
