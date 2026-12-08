# prime-gpu (hybrid graphics)

> Laptop ini punya dua GPU: Intel menggambar layar, RTX 4050 hanya dipakai bila diminta.

Mode `on-demand` (`prime-select query`). `switcheroo-control` aktif, jadi menu klik kanan GNOME "Launch using Discrete
Graphics Card" tersedia.

---

## 1. Peta konsep

```
aplikasi ──default──────────► Intel iGPU ──► layar
         └─diminta offload──► RTX 4050 ──hasil render──► Intel iGPU ──► layar
```

Layar tersambung ke Intel; RTX tidak punya jalur ke panel. Akibatnya RTX bisa mati total tanpa layar ikut mati, dan
memakainya harus diminta (Linux tidak punya profil aplikasi otomatis seperti driver NVIDIA di Windows).

| Kartu | Driver | Perangkat |
|---|---|---|
| card1 | i915 | Intel Raptor Lake-S UHD (primary, `boot_vga=1`) |
| card2 | nvidia | GeForce RTX 4050 Laptop |

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Mode PRIME | `prime-select query` |
| GPU yang sedang menggambar | `glxinfo -B \| grep "OpenGL renderer"` (`Mesa Intel` = Intel; `GeForce` tanpa Mesa = RTX) |
| Status RTX + proses yang memakainya | `nvidia-smi` |
| GPU fisik | `lspci -nn \| grep -iE "vga\|3d"` |
| Jalankan dengan RTX (OpenGL) | `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia <app>` |
| Jalankan dengan RTX (Vulkan) | `__NV_PRIME_RENDER_OFFLOAD=1 __VK_LAYER_NV_optimus=NVIDIA_only <app>` |
| Steam (Launch Options) | `__NV_PRIME_RENDER_OFFLOAD=1 __VK_LAYER_NV_optimus=NVIDIA_only %command%` |
| Bukti offload jalan | jalankan `glxinfo -B` dengan dan tanpa env var di atas; renderer harus berbeda |
| Ganti mode | `sudo prime-select nvidia\|intel\|on-demand`, lalu logout/reboot |

Dua env var OpenGL saling melengkapi: `__NV_PRIME_RENDER_OFFLOAD` menyiapkan driver NVIDIA,
`__GLX_VENDOR_LIBRARY_NAME` membuat GLVND mengarahkan OpenGL ke NVIDIA, bukan Mesa. Hilang satu, offload gagal.

| Mode | Perilaku |
|---|---|
| `on-demand` | Intel default, RTX saat diminta (**aktif**) |
| `nvidia` | RTX menggambar semuanya (gaming/render sambil dicas) |
| `intel` | RTX mati total (hemat baterai) |

---

## 3. Jebakan

- `prime-run` milik Arch; di Ubuntu tidak ada. Pakai env var atau menu klik kanan.
- Ganti mode tanpa logout → belum berlaku.
- Menilai pemakaian RTX dari FPS → tidak bisa dipercaya; lihat apakah prosesnya muncul di `nvidia-smi`.
- RTX tidak benar-benar mati di on-demand: `runtime_status` = `active` karena `gnome-shell` (Wayland) memegang device-nya.
  Normal, ±1 W.

---

## 4. Di setup saya

RTX saat diam: P8, ±1 W dari 60 W, utilisasi 0%, proses hanya `gnome-shell`.
Pantau: `nvidia-smi` (RTX), [intel_gpu_top](../terminal/intel-gpu-tools.md) (iGPU), [btop](../terminal/btop.md) box `gpu0`/`gpu1`.

---

← `vitals.md` · → `workspace-switching.md`
