# btop

> Monitor sumber daya realtime di terminal (CPU per core, RAM, jaringan, proses, GPU). Pengganti top/htop.

Konfigurasi: `~/.config/btop/btop.conf`, **ditulis ulang saat btop keluar**.

---

## 1. Tombol harian

| Saya ingin... | Tombol / perintah |
|---|---|
| Buka / keluar | `btop` / `q` |
| Menu (Options, Help) | `Esc` |
| Semua tombol | `h` |
| Cari proses | `f` (atau `btop --filter nama`) |
| Sembunyikan/munculkan box | angka di judul: `1` cpu, `2` mem, `3` net, `4` proc, `5` gpu0, `6` gpu1 |
| Ganti preset tampilan | `p` (atau `btop --preset 1`) |
| Refresh lebih cepat / lambat | `+` / `-` (atau `btop -u 2000`) |
| Terminal/SSH tanpa true color | `btop --low-color` / `btop --tty` |

---

## 2. Membaca grafik

- Data terbaru di **kanan**; kiri adalah masa lalu.
- **Sumbu Y menyesuaikan sendiri**: bentuk grafik tidak menunjukkan besaran. Baca angka skalanya di pojok box.
- Bar solid = nilai sekarang; titik braille = riwayat.
- Net: `▼ 0 Byte/s` sekarang · `Top` puncak · `Total` sejak btop dibuka.
- Load avg (1, 5, 15 menit) = rata-rata proses yang antre CPU, bukan persen. Bandingkan dengan 20 thread mesin ini;
  angka 1 menit > 15 menit berarti beban sedang naik.
- `TX/RX` di box GPU = lalu lintas PCIe (RAM↔GPU), bukan internet.

---

## 3. Preset sendiri

Format: `"box:posisi:simbol,box:posisi:simbol"`; koma = box dalam satu preset, spasi = antar-preset, maksimal 9.
Box: `cpu mem net proc gpu0..gpu5` · posisi `0/1` · simbol `default braille block tty`. Preset `0` selalu bawaan.
Edit lewat `Esc → Options → presets`, atau di `btop.conf` **saat btop tidak berjalan**.

---

## 4. iGPU Intel butuh izin

Data NVIDIA dibaca lewat NVML (tanpa izin khusus); data Intel lewat **perf**, yang dikunci kernel
(`/proc/sys/kernel/perf_event_paranoid` = 4 di Ubuntu). Gejala: `sudo btop` menampilkan 2 GPU, `btop` biasa hanya 1.

```bash
sudo setcap cap_perfmon+ep /usr/bin/btop     # beri SATU kemampuan (baca performance counter), bukan root
/usr/sbin/getcap /usr/bin/btop               # cek: cap_perfmon=ep
sudo setcap -r /usr/bin/btop                 # batalkan
```

`+ep` = permitted (boleh dimiliki) + effective (langsung aktif). Capability menempel pada **berkas**, jadi
**hilang setelah `apt` memperbarui btop** → box gpu1 kosong lagi, pasang ulang `setcap`.
Jangan pakai `sysctl kernel.perf_event_paranoid=2`: itu melonggarkan perlindungan untuk semua program.

---

## 5. Jebakan

- Perubahan lewat menu baru tersimpan saat keluar dengan `q`; ditutup paksa = hilang.
- Mengedit `btop.conf` saat btop berjalan → ditimpa ketika btop keluar.
- Box GPU butuh btop yang dikompilasi dengan dukungan GPU (`btop --version`) dan `gpu0` di `shown_boxes`.

---

## 6. Di setup saya (dicek 7 Des 2026)

| Pengaturan | Nilai |
|---|---|
| `color_theme` | HotPurpleTrafficLight (hijau → kuning → merah) |
| `theme_background` | false (ikut transparansi WezTerm) |
| `shown_boxes` | `proc cpu mem net gpu0 gpu1` |
| `proc_sorting` | `cpu direct` |
| `presets` | 1: cpu + proc · 2: cpu + mem + net · 3: cpu (block) + net (tty) |
| GPU | gpu0 = RTX 4050 (nvidia), gpu1 = Intel UHD (i915); `cap_perfmon` terpasang |

---

← `fastfetch.md` · → `intel-gpu-tools.md`
