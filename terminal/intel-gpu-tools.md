# intel-gpu-tools (intel_gpu_top)

> Monitor realtime iGPU Intel per *engine*: frekuensi, daya, beban. Padanan `nvidia-smi` untuk Intel.

Tidak bisa membaca GPU NVIDIA sama sekali.

---

## 1. Peta konsep

| Kolom | Engine | Menangani |
|---|---|---|
| `RCS` | Render/3D | UI, game, compositing |
| `BCS` | Blitter | salin blok memori |
| `VCS` | Video | encode/decode video |
| `VECS` | Video Enhance | pemrosesan video tambahan |

Uji akselerasi video: putar video, lihat `VCS`. Bergerak = decode di GPU (hemat baterai); diam tapi CPU tinggi = decode di software.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Jalankan / keluar | `intel_gpu_top` / `q` |
| Mode teks berbaris | `intel_gpu_top -l` |
| Interval sampling (ms) | `intel_gpu_top -s 1000` |
| Simpan ke berkas | `intel_gpu_top -l -s 1000 > gpu.log` |

| Butuh | Tool |
|---|---|
| Detail iGPU Intel | `intel_gpu_top` |
| Detail NVIDIA | `nvidia-smi` |
| Dua GPU sekilas | [btop](btop.md) |
| GPU mana yang dipakai aplikasi | `glxinfo -B` |

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Failed to initialize PMU! (Permission denied)` | perf dikunci kernel, bukan driver rusak | `sudo setcap cap_perfmon+ep /usr/bin/intel_gpu_top` |
| Dulu bisa, tiba-tiba minta izin lagi | capability hilang setelah paket diperbarui | pasang ulang `setcap` |

Penjelasan mekanisme `setcap` dan `+ep`: [btop](btop.md) bagian 4.

---

## 4. Di setup saya

`cap_perfmon=ep` terpasang (dicek 7 Des 2026). Laptop: card1 = Intel Raptor Lake-S UHD (i915), card2 = RTX 4050 (nvidia).

---

← `btop.md` · → `curl.md`
