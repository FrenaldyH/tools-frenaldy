# blender

> Modeling 3D, animasi, render (Workbench/Eevee/Cycles). GUI untuk kerja interaktif, `-b` (headless) untuk render/skrip.

Blender 4.2.23 LTS dari tarball di `~/Applications/blender-4.2/`, **tidak** di `PATH` (pakai path lengkap atau alias).
Python bawaan 3.11.7 (terpisah dari sistem). Preferensi di `~/.config/blender/4.2/`.

---

## 1. Peta konsep

```
file .blend (seluruh scene) ──► render engine ──► PNG/EXR/video
                                 ├─ Workbench: preview cepat
                                 ├─ Eevee: real-time (OpenGL, GPU)
                                 └─ Cycles: path tracing, CPU atau GPU (CUDA/OptiX)
```

Model dan render adalah dua tahap terpisah. Viewport/Eevee mengikuti GPU OpenGL ([prime-gpu](prime-gpu.md));
Cycles GPU memakai CUDA/OptiX langsung, dipilih di Preferences atau `--cycles-device`.

---

## 2. Perintah harian

`B=~/Applications/blender-4.2/blender`

| Saya ingin... | Perintah / tombol |
|---|---|
| Buka (dengan berkas) | `$B scene.blend` |
| Versi | `$B --version` |
| GUI dengan RTX | `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia $B` |
| Render 1 frame | `$B -b f.blend -E CYCLES -o //out_#### -F PNG -f 1` |
| Render animasi / rentang | `$B -b f.blend -s 1 -e 50 -a` |
| Render Cycles di RTX | `$B -b f.blend -E CYCLES -f 1 -- --cycles-device OPTIX` (atau `CUDA`, `CPU`) |
| Jalankan skrip `bpy` | `$B -b f.blend --python s.py` |
| Orbit / pan / zoom / fokus | MMB / Shift+MMB / scroll / Numpad `.` |
| Pindah / putar / skala (+ sumbu) | `G` / `R` / `S`, lalu `X`/`Y`/`Z` |
| Tambah / hapus / pilih semua | Shift+A / `X` / `A` |
| Edit ↔ Object mode | Tab |
| Render / simpan | F12 / Ctrl+S |

`-o //` = folder berkas `.blend`, `####` = nomor frame.

**Device yang terlihat Cycles:**

```bash
$B -b --factory-startup --python-expr "
import bpy
p = bpy.context.preferences.addons['cycles'].preferences
for t in ('CUDA', 'OPTIX'):
    p.compute_device_type = t; p.refresh_devices()
    print(t, [d.name for d in p.devices])
" | grep -E '^(CUDA|OPTIX)'
```

GUI: Edit → Preferences → System → Cycles Render Devices.

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `blender: command not found` | tidak di `PATH` | path lengkap / alias |
| Opsi CLI diabaikan | argumen diproses berurutan; `-f`/`-a` langsung merender | taruh `-f`/`-a` paling akhir |
| Cycles sangat lambat | jalan di CPU | cek device; aktifkan GPU di Preferences |
| RTX tidak muncul di Cycles | modul kernel `nvidia` tidak termuat (terjadi 4 Nov 2026 setelah update kernel ke -42) | `lsmod \| grep '^nvidia '`, `nvidia-smi`; pasang `linux-modules-nvidia-595-open-$(uname -r)` atau boot kernel lama |

---

## 4. Jebakan

- Cycles tidak otomatis memakai RTX; device GPU harus diaktifkan.
- `pip install` ke Python sistem tidak terlihat oleh skrip Blender.
- `.blend` adalah biner: `git diff` tidak berguna dan repo cepat membengkak.
- `blender.desktop` di folder tarball memakai `Exec=blender %f` (relatif) → tidak berfungsi apa adanya.
- Berkas `blender-4.2.23.sha256` tanpa arsipnya bukan verifikasi; arsip `.tar.xz` sudah dihapus.
  Verifikasi ulang: unduh arsip, lalu `sha256sum -c --ignore-missing blender-4.2.23.sha256`.

---

## 5. Di setup saya

| Hal | Kondisi |
|---|---|
| Lokasi | `~/Applications/blender-4.2/` (±1,3 GB), tanpa launcher menu |
| CPU | Intel i7-13650HX |
| GPU Cycles (dicek 7 Des 2026, kernel 7.0.0-44, driver 595.99.02) | RTX 4050 terlihat di CUDA dan OptiX |

---

← `protege.md` · → `README.md` (indeks)
