# btop

> Resource monitor interaktif di terminal — pengganti modern `top` dan `htop`.

---

# 🎯 Tujuan

Memantau kondisi sistem secara **realtime** dalam bentuk TUI (Text User Interface):

- Beban tiap core CPU
- Pemakaian RAM & swap
- Trafik jaringan naik/turun
- Daftar proses beserta konsumsi resource
- GPU (jika versi btop dikompilasi dengan dukungan GPU)

Berbeda dengan `fastfetch` yang hanya memotret satu kali,
`btop` terus memperbarui datanya selama dibuka.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Laptop tiba-tiba lambat atau kipas berisik.
- Ingin tahu proses mana yang memakan RAM/CPU.
- Ingin menghentikan proses yang membandel.
- Memantau trafik jaringan saat mengunduh sesuatu.

Contoh:

> "Kenapa RAM saya penuh?"

↓

```bash
btop
```

---

# ❌ Kapan TIDAK digunakan?

| Tujuan | Tool |
|--------|------|
| Pantau realtime & interaktif | `btop` |
| Ringkasan sistem sekali lihat | `fastfetch` |
| Pantau sekilas dari panel atas | Vitals (ekstensi GNOME) |
| Sisa ruang disk per partisi | `df -h` |
| Ukuran sebuah folder | `du -sh` |

`btop` bersifat interaktif dan memenuhi layar — tidak cocok dipakai di dalam script.

---

# 🧠 Mental Model

```
        btop
          │
          ▼
  Baca /proc dan /sys tiap update_ms
          │
          ▼
  Gambar ulang box: cpu | mem | net | proc
          │
          ▼
  Terus berulang sampai ditekan q
```

Layar btop terdiri dari beberapa **box**.
Box mana saja yang tampil bisa diatur — tidak harus semuanya.

---

# 📈 Cara Membaca Grafik

## Waktu mengalir dari kanan ke kiri

Data terbaru selalu di sisi **kanan**. Data lama terdorong ke kiri lalu hilang.

Untuk tahu kondisi sekarang, lihat ujung kanan. Sisi kiri adalah masa lalu.

---

## Titik-titik itu karakter Braille

Satu sel karakter terminal memuat **2 kolom × 4 baris titik**.

Artinya setiap kolom karakter menggambar dua titik data —
grafik punya resolusi dua kali lipat dari yang terlihat.

Tampilan "berbulu" itu normal, bukan glitch.

---

## Warna menandakan intensitas

Tema `HotPurpleTrafficLight` memakai pola lampu lalu lintas:

```
hijau  →  kuning  →  merah
rendah    sedang     tinggi
```

---

## ⚠️ Sumbu Y menyesuaikan sendiri

**Ini yang paling penting dan paling sering menyesatkan.**

btop otomatis mengubah skala vertikal agar data muat.
Akibatnya **bentuk grafik tidak menunjukkan nilai absolut**.

Grafik yang terlihat penuh bisa saja hanya 500 Byte/detik.
Di lain waktu, bentuk yang sama persis bisa berarti 500 MB/detik.

Selalu baca **angkanya**, jangan percaya bentuknya.

Angka skala yang sedang dipakai tampil di pojok kotak (misalnya `10K`).

---

## Bar dan grafik itu berbeda

| Bentuk | Contoh | Artinya |
|--------|--------|---------|
| Bar solid | `GPU ███ 61%` | Nilai **saat ini** |
| Titik Braille | garis panjang | **Riwayat** sepanjang waktu |

---

## Tiga angka di kotak net

```
▼ 0 Byte/s      ← sekarang
▼ Top: 19 Mibps ← puncak tertinggi sejauh ini
▼ Total: 76 MiB ← akumulasi sejak btop dibuka
```

Ketiganya menjawab pertanyaan berbeda: sekarang, puncak, dan total.

---

## Load average bukan persentase

```
Load avg: 1.18 1.02 0.86
```

Angkanya adalah **rata-rata jumlah proses yang antre memakai CPU**,
diukur selama 1 menit, 5 menit, dan 15 menit.

Cara membaca: bandingkan dengan jumlah **thread** CPU (20 di mesin ini).

- Load ≈ 20 → CPU terpakai penuh
- Load 1.18 → sangat santai

Urutan angkanya juga bercerita. Kalau angka 1 menit lebih besar dari
angka 15 menit, beban sedang **naik**. Kalau sebaliknya, beban mereda.

---

## Jebakan: TX/RX di kotak GPU bukan internet

`TX` dan `RX` pada box GPU adalah lalu lintas bus **PCIe** —
data antara RAM dan GPU.

Trafik internet ada di box `net`, terpisah sepenuhnya.

---

## Angka kecil di judul box adalah tombol pintas

`¹cpu` `²mem` `³net` `⁴proc` `⁵gpu0` `⁶gpu1`

Tekan angkanya untuk menyembunyikan atau memunculkan box tersebut.
Box lain otomatis melebar mengisi ruang kosong.

---

# ⚙️ Konfigurasi Saya

Lokasi konfigurasi:

```
~/.config/btop/btop.conf
```

File ini dibuat otomatis saat pertama kali keluar dari btop.

Pengaturan saat ini:

| Pengaturan | Nilai |
|-----------|-------|
| `color_theme` | HotPurpleTrafficLight |
| `theme_background` | false (transparan, ikut background terminal) |
| `shown_boxes` | `proc mem cpu net` |
| `update_ms` | 1000 (perbarui tiap 1 detik) |
| `proc_sorting` | memory |
| `vim_keys` | false |

Catatan: `theme_background = false` membuat btop menyatu dengan
transparansi WezTerm, bukan menimpanya dengan warna solid.

---

# ⭐ Level 1 (Wajib)

## Menjalankan btop

```bash
btop
```

---

## Keluar

```
q
```

atau `Ctrl + C`.

---

## Membuka menu

```
Esc
```

Dari sini bisa masuk ke Options, Help, dan Quit.

---

## Bantuan keybinding

```
h
```

Menampilkan seluruh daftar tombol yang berlaku.

---

# 🚀 Level 2 (Sering)

## Mengatur kecepatan refresh saat berjalan

```
+   mempercepat
-   memperlambat
```

Atau tentukan sejak awal:

```bash
btop --update 2000
```

---

## Mencari proses tertentu

```
f
```

lalu ketik nama prosesnya.

Bisa juga langsung dari awal:

```bash
btop --filter firefox
```

---

## Berpindah preset tampilan

```bash
btop --preset 1
```

Atau tekan `p` saat btop berjalan untuk berpindah preset.

## Membuat preset sendiri

Preset **bisa** dibuat sendiri, tidak terbatas pada bawaan.

Formatnya, dari config bawaan btop:

```
"box:P:G,box:P:G"   satu preset
```

| Bagian | Arti | Nilai |
|--------|------|-------|
| `box` | Nama box | `cpu` `mem` `net` `proc` `gpu0`–`gpu5` |
| `P` | Posisi alternatif | `0` atau `1` |
| `G` | Simbol grafik | `default` `braille` `block` `tty` |

Aturannya:

- **Koma** memisahkan box **di dalam** satu preset.
- **Spasi** memisahkan antar preset.
- Maksimal **9** preset.
- Preset `0` selalu "semua box, setelan default" dan tidak bisa diubah.

Contoh yang cocok untuk mesin ini:

```
presets = "cpu:0:default,gpu0:0:default,gpu1:0:default cpu:0:default,mem:0:default,net:0:default,proc:0:default cpu:0:block,net:0:block"
```

Membacanya:

| Preset | Isi | Kegunaan |
|--------|-----|----------|
| 1 | cpu + gpu0 + gpu1 | Fokus GPU |
| 2 | cpu + mem + net + proc | Pantau umum |
| 3 | cpu + net (simbol block) | Ringan, mudah dibaca sekilas |

Diedit lewat `Esc` → Options → `presets`, atau langsung di `btop.conf`
**saat btop tidak berjalan**.

---

## Mengganti tema

Tema tersedia di:

```
/usr/share/btop/themes/
```

Contoh: `dracula`, `adwaita-dark`, `ayu`, `HotPurpleTrafficLight`.

Diganti lewat `Esc` → Options → color_theme.

---

## Mode warna terbatas

```bash
btop --low-color   # 256 warna
btop --tty         # 16 warna, simbol ANSI
```

Berguna pada terminal atau koneksi SSH yang tidak mendukung true color.

---

## Menampilkan lebih dari satu GPU

btop mendukung **hingga 6 GPU**, dari `gpu0` sampai `gpu5`.

```
shown_boxes = "cpu mem net proc gpu0 gpu1"
```

Vendor yang dipindai diatur terpisah:

```
shown_gpus = "nvidia amd intel"
```

Laptop ini punya dua GPU:

| Kartu | Driver | Perangkat |
|-------|--------|-----------|
| card1 | i915 | Intel Raptor Lake-S UHD Graphics |
| card2 | nvidia | GeForce RTX 4050 Laptop |

Jadi `gpu1` bisa ditambahkan untuk mencoba menampilkan iGPU Intel.

### Kenapa iGPU Intel butuh izin tambahan

Ini bagian yang paling mudah dilupakan, jadi perlu dipahami mekanismenya —
bukan sekadar dihafal perintahnya.

Kedua vendor GPU mengekspos datanya lewat jalur yang berbeda:

| Vendor | Jalur data | Butuh izin khusus? |
|--------|-----------|-------------------|
| NVIDIA | NVML (pustaka userspace khusus GPU) | Tidak |
| Intel | perf / PMU (subsistem profiling kernel) | **Ya** |

NVML dibuat khusus untuk melaporkan status GPU, jadi tidak ada risiko
keamanan tambahan — membacanya sama seperti memanggil fungsi biasa.

Sebaliknya, Intel mengalirkan statistiknya lewat **perf**, mesin pengukur
serba guna milik kernel. Kalau perf dibuka lebar, ia juga bisa dipakai
mengintip pola eksekusi proses lain — termasuk operasi kriptografi.
Karena itu kernel menguncinya di balik:

```bash
cat /proc/sys/kernel/perf_event_paranoid
```

Ubuntu menyetelnya ke `4`, lebih ketat dari default upstream.
Akibatnya, btop sebagai user biasa **tidak bisa** membaca utilisasi iGPU.

Gejalanya: `sudo btop` menampilkan dua GPU, `btop` biasa hanya satu.

### Solusi: berikan satu capability, bukan seluruh hak root

```bash
sudo setcap cap_perfmon+ep /usr/bin/btop
```

`setcap` memecah kekuasaan root menjadi potongan kecil bernama *capability*,
lalu menempelkan satu potongan saja ke satu file program.

`CAP_PERFMON` berarti persis "boleh membaca performance counter" — tidak lebih.
btop tetap berjalan sebagai user biasa dan tidak bisa menyentuh file sistem.

Arti `+ep`:

| Huruf | Set | Makna |
|-------|-----|-------|
| `p` | Permitted | Program *boleh* memiliki kemampuan ini |
| `e` | Effective | Kemampuan langsung aktif tanpa program memintanya sendiri |

Tanpa `e`, kemampuan hanya "tersimpan di saku" dan program yang tidak
ditulis untuk mengaktifkannya sendiri tidak akan pernah memakainya.

Verifikasi:

```bash
/usr/sbin/getcap /usr/bin/btop
# /usr/bin/btop cap_perfmon=ep
```

Path lengkap dipakai karena `/usr/sbin` biasanya tidak ada di `PATH` user biasa.

Membatalkan:

```bash
sudo setcap -r /usr/bin/btop
```

### Peringatan yang pasti terlupakan

Capability menempel pada **file**, bukan pada nama program.

Saat btop di-update lewat `apt`, file lama ditimpa file baru dan
capability-nya **ikut hilang**. Suatu hari box `gpu1` bisa mendadak kosong
tanpa ada yang diubah — itu bukan kerusakan, hanya efek update paket.

Pasang ulang `setcap` dan box GPU kembali normal.

### Alternatif yang TIDAK disarankan

```bash
sudo sysctl kernel.perf_event_paranoid=2
```

Ini juga berhasil, dan berlaku untuk semua program sekaligus.
Tetapi melonggarkan pengamanan untuk **seluruh sistem dan semua proses** —
persis perlindungan yang dijelaskan di atas.

Tidak sebanding hanya demi angka utilisasi di monitor.

---

# 💻 Workflow

Laptop terasa berat

↓

```bash
btop
```

↓

Lihat box `proc` — sudah tersortir berdasarkan memory

↓

Temukan proses yang boros

↓

Pilih prosesnya, lalu hentikan dari menu proses

↓

```
q
```

---

# 🤝 Integrasi

## fastfetch

`fastfetch` menjawab "mesin ini spesifikasinya apa?"

`btop` menjawab "sekarang sedang sibuk mengerjakan apa?"

---

## Vitals

Vitals menampilkan ringkasan di panel atas secara terus-menerus.

`btop` dibuka hanya ketika perlu melihat detailnya.

Vitals = alarm. btop = alat diagnosa.

---

## wezterm

`theme_background = false` membuat btop mengikuti transparansi WezTerm
(`window_background_opacity = 0.88`), sehingga tampilannya konsisten.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira `btop` menampilkan GPU secara otomatis.

Box GPU hanya muncul jika:

1. btop dikompilasi dengan `GPU_SUPPORT=true`, **dan**
2. box `gpu` dimasukkan ke `shown_boxes`.

Cek dukungan kompilasi:

```bash
btop --version
```

---

## Salah

Mengubah tampilan lewat menu btop, lalu mengira perubahannya
sudah tersimpan ke `btop.conf` saat itu juga.

Belum. btop menyimpan config **saat keluar**.

Selama btop masih berjalan, isi `btop.conf` masih versi lama.
Kalau btop ditutup paksa (kill / mati listrik), perubahan itu hilang.

Keluar dengan `q` agar tersimpan.

---

## Salah

Mengira mengubah `btop.conf` saat btop sedang berjalan akan langsung berlaku.

btop menulis ulang config saat keluar, sehingga perubahan manual bisa tertimpa.

Ubahlah lewat `Esc` → Options, atau edit config saat btop tidak berjalan.

---

## Salah

Menyamakan `btop` dengan `fastfetch`.

`fastfetch` = potret sekali jalan.

`btop` = pemantauan berkelanjutan.

---

# 🧠 Tips

`proc_sorting = "memory"` membuat proses paling boros RAM otomatis berada di atas.

Kalau sedang memburu masalah CPU (bukan RAM), ubah sementara
lewat menu Options menjadi `cpu lazy` atau `cpu direct`.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Jalankan | `btop` |
| Keluar | `q` |
| Menu | `Esc` |
| Bantuan tombol | `h` |
| Cari proses | `f` |
| Filter dari awal | `btop --filter nama` |
| Ubah refresh | `+` / `-` atau `btop -u 2000` |
| Ganti preset | `btop --preset 1` |
| Cek dukungan GPU | `btop --version` |
| Tampilkan GPU kedua | tambah `gpu1` ke `shown_boxes` |
| Lihat GPU fisik | `lspci \| grep -iE "vga\|3d"` |
| Aktifkan iGPU Intel | `sudo setcap cap_perfmon+ep /usr/bin/btop` |
| Cek capability | `/usr/sbin/getcap /usr/bin/btop` |
| Lokasi config | `~/.config/btop/btop.conf` |

---

# 📖 Sebelumnya

← `11-fastfetch.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `terminal/` untuk saat ini.
