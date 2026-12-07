# ffmpeg

> Pisau lipat video & audio di terminal — gabung, potong, konversi, ubah resolusi. Di laptop ini **terpasang lewat apt** (`ffmpeg` & `ffprobe` ada di `PATH`).

---

# 🎯 Tujuan

Mengolah file video/audio tanpa aplikasi editor: menggabung beberapa rekaman,
menyamakan resolusi/fps, mengganti format, memotong bagian, atau sekadar melihat
isi sebuah file (codec, resolusi, durasi).

Yang paling sering saya pakai: **menggabung (merge) beberapa rekaman OBS jadi satu video**.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Menggabung beberapa video berurutan jadi satu file.
- Mengecek spesifikasi video (resolusi, fps, codec, durasi audio vs video).
- Mengubah resolusi/fps atau format container (`.mkv` → `.mp4`).
- Mengambil satu frame sebagai gambar untuk mengecek isi video.

---

# ❌ Kapan TIDAK digunakan?

ffmpeg bukan:

- Editor timeline → untuk transisi, teks, potong-sambung visual, pakai editor GUI.
- Pemutar video → untuk menonton cukup video player biasa.
- Perekam layar → itu tugas OBS; ffmpeg dipakai **setelah** rekaman jadi.

---

# 🧠 Mental Model

```
 File (.mkv/.mp4)  = CONTAINER (kardus)  berisi  STREAM (video H.264, audio AAC)
        │
        ▼
   demux    → buka kardus, ambil stream terkompresi
        │
        ├──────────────► (-c copy) STREAM COPY: langsung ke mux.
        │                 Tanpa decode/encode → hitungan detik, RAM kecil.
        ▼
   decode   → jadi frame mentah (1080p ≈ 3 MB per frame!)
        ▼
   filter   → scale, fps, concat, ...
        ▼
   encode   → kompres lagi (libx264, aac) → berat di CPU
        ▼
   mux      → masukkan ke kardus baru → file hasil
```

Kuncinya: **stream copy vs encode ulang**.

- Semua video **spesifikasinya identik** (resolusi, fps, codec, audio, **time base**) → stream copy. Seperti menyambung dua gulungan film dengan selotip.
- Spesifikasinya **berbeda** → harus encode ulang, karena satu file MP4 hanya punya satu "kartu identitas" video.

---

# ⚙️ Konfigurasi Saya

| Hal | Kondisi (ffmpeg dicek 2026-11-25, lainnya 2026-11-11) |
|-----|----------------------------|
| `ffmpeg` di `PATH`? | **Ya** — `/usr/bin/ffmpeg`, versi **8.0.1** (`7:8.0.1-3ubuntu2`), punya `libx264` & `aac` |
| `/tmp` | tmpfs (RAM) ±7,5 GB — file sementara besar memakan RAM, hapus setelah dipakai |
| `gst-launch-1.0` (GStreamer) | Ada, tapi `h264parse` **tidak terpasang**; dan pernah bikin laptop crash (lihat ⚠️) |
| ffmpeg milik Playwright (`~/.cache/ms-playwright/ffmpeg-*/`) | Ada, tapi build khusus Playwright untuk merekam browser; encoder-nya belum dicek — jangan diandalkan untuk merge |
| RAM | 14 GB |
| cgroup `memory` untuk user | Terdelegasi → `systemd-run --user -p MemoryMax=...` **berfungsi** |

## Instalasi

```bash
# Install ffmpeg and ffprobe system-wide
sudo apt install ffmpeg
ffmpeg -version | head -1
```

Tanpa sudo: paket Python `imageio-ffmpeg` di venv berisi binary ffmpeg statis.
Jangan taruh venv-nya di `/tmp`, karena hilang setelah reboot.

---

# ⭐ Level 1 (Wajib)

## Melihat isi sebuah video

```bash
# Show duration and streams (resolution, fps, codec, audio)
ffmpeg -hide_banner -i "video.mkv" 2>&1 | grep -E "Duration|Stream|DURATION"
```

Yang dicek sebelum merge: **resolusi, fps, codec video, sample rate audio, time base** semua file.

```bash
# One line per file: compare codec, size, fps, audio and time base
for f in *.mkv *.mp4; do
  echo "$f: $(ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels,time_base -of csv=p=0 "$f" | tr '\n' ' ')"
done
```

---

## Merge video yang spesifikasinya SAMA (stream copy)

```bash
# List the files in playback order
printf "file '/home/fren/a.mp4'\nfile '/home/fren/b.mp4'\n" > list.txt

# Concatenate without re-encoding
ffmpeg -f concat -safe 0 -i list.txt -c copy -movflags +faststart hasil.mp4
```

| Flag | Arti |
|------|------|
| `-f concat` | Concat **demuxer**: baca daftar file dari `list.txt` |
| `-safe 0` | Izinkan path absolut di `list.txt` |
| `-c copy` | Stream copy — tanpa decode/encode |
| `-movflags +faststart` | Indeks MP4 ditaruh di depan → bisa langsung diputar/streaming |

Contoh nyata (2026-11-03): Asistensi 3.1 + 3.2 (keduanya 1080p60), total 2 jam 18 menit,
selesai cepat dengan RAM kecil.

---

## Time base beda (campuran `.mkv` + `.mp4`)

Time base = satuan "penggaris waktu" tiap stream. Contoh nyata (2026-11-25): 8 file MKV
(`1/1000`) + 1 file MP4 (video `1/60`), semuanya 1080p60 H.264 + AAC. Stream copy langsung
menghasilkan banjir `Non-monotonic DTS` dan **hasilnya rusak** (waktu video meloncat mundur).

Perbaikan: bungkus ulang file yang berbeda ke MKV (tanpa encode ulang), baru gabung.

```bash
# Rewrap the odd MP4 as MKV so all inputs share the 1/1000 time base
ffmpeg -n -i beda.mp4 -map 0:v:0 -map 0:a:0 -c copy beda.mkv

# Merge again (list.txt now points to beda.mkv); keep warnings in a log
ffmpeg -n -v warning -f concat -safe 0 -i list.txt -c copy -movflags +faststart hasil.mp4 2> merge.log
wc -l merge.log
```

Setelah diperbaiki masih ada 35 peringatan di satu sambungan (selisih ±0,07 detik,
cap waktunya digeser otomatis oleh ffmpeg).

---

# 🚀 Level 2 (Sering)

## Merge video yang spesifikasinya BERBEDA (encode ulang)

Contoh nyata (2026-11-11): `.mkv` 1280×720 @30fps (3:03) + `.mp4` 1920×1080 @60fps (4:50).

```bash
# Normalise both inputs to 1920x1080 @60fps, stereo 48 kHz, then join them in order
FC='[0:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=60,format=yuv420p[v0];[1:v]scale=1920:1080,setsar=1,fps=60,format=yuv420p[v1];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]'

# Safety wrapper: hard 3 GB RAM cap (only ffmpeg gets killed), low CPU priority
systemd-run --user --scope -q -p MemoryMax=3G -p MemorySwapMax=0 \
  nice -n 19 ffmpeg -hide_banner -loglevel error -y \
  -i "a.mkv" -i "b.mp4" \
  -filter_complex "$FC" -map "[v]" -map "[a]" \
  -c:v libx264 -preset veryfast -crf 23 -threads 4 \
  -c:a aac -b:a 192k -movflags +faststart \
  hasil.mp4
```

| Bagian | Arti |
|--------|------|
| `scale=...:force_original_aspect_ratio=decrease,pad=...` | Perbesar ke 1080p tanpa gepeng; sisa ruang diberi bingkai hitam (16:9 → 16:9 tidak ada bingkai) |
| `fps=60` | Samakan frame rate (30 → 60 dengan menggandakan frame) |
| `aresample=48000,aformat=...stereo` | Samakan audio |
| `concat=n=2:v=1:a=1` | Concat **filter**: 2 segmen, tiap segmen 1 video + 1 audio, berurutan |
| `-crf 23` | Kualitas konstan (angka kecil = lebih bagus & lebih besar) |
| `-preset veryfast` | Encode cepat, file sedikit lebih besar |
| `-threads 4` | Pakai 4 thread saja agar laptop tetap responsif |
| `systemd-run ... MemoryMax=3G` | Lewat 3 GB → **hanya ffmpeg** yang dimatikan kernel, bukan seluruh laptop |
| `nice -n 19` | Prioritas CPU paling rendah |

Hasil terukur: 7 menit 54 detik video → **1 menit 26 detik**, puncak RAM **±610 MB**, 58 MB.

---

## Uji dulu dengan potongan pendek

```bash
# -t 5 before each -i = only read the first 5 seconds of that input
ffmpeg -t 5 -i "a.mkv" -t 5 -i "b.mp4" -filter_complex "$FC" -map "[v]" -map "[a]" ... test.mp4
```

Kalau uji 10 detik ini lancar (cek RAM-nya), baru jalankan versi penuh.

---

## Memantau kemajuan & memori

```bash
# Write progress to a file while encoding (add to the ffmpeg command)
-progress progress.txt

# Check it from another terminal
grep -E "out_time=|speed=" progress.txt | tail -2
ps -C ffmpeg -o rss=,pcpu=   # RSS in KB
```

`speed=5x` berarti 1 detik nyata memproses 5 detik video.

---

## Membuktikan hasil merge benar

```bash
# Duration must equal the sum of the inputs (here 3:03.73 + 4:50.23 = 7:53.96)
ffmpeg -hide_banner -i hasil.mp4 2>&1 | grep -E "Duration|Stream"

# Grab one frame just before and after the junction to see the switch
ffmpeg -v error -ss 183.0 -i hasil.mp4 -frames:v 1 -vf scale=640:-1 sebelum.png
ffmpeg -v error -ss 184.5 -i hasil.mp4 -frames:v 1 -vf scale=640:-1 sesudah.png
```

---

## Membuat daftar bab YouTube

Cari waktu pergantian topik lewat lembar cuplikan (contact sheet), tanpa menonton semuanya.

```bash
# Save one time-stamped frame every 3 minutes
mkdir -p cuplikan; i=0
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 hasil.mp4); dur=${dur%.*}
for t in $(seq 5 180 "$dur"); do
  ffmpeg -nostdin -v error -ss "$t" -i hasil.mp4 -frames:v 1 \
    -vf "scale=640:360,drawtext=text='$((t/3600))h$((t%3600/60))m$((t%60))s':fontsize=36:fontcolor=yellow:box=1:boxcolor=black:x=5:y=5" \
    "cuplikan/f$(printf %03d $i).png"; i=$((i+1))
done

# Tile the frames into 3x4 sheets
ffmpeg -v error -framerate 1 -i cuplikan/f%03d.png -vf tile=3x4 cuplikan/sheet%02d.png
```

Persempit di sekitar pergantian dengan jarak lebih rapat (mis. 30 detik).

Aturan bab (ditempel di **deskripsi** video): mulai dari `0:00`, minimal 3 waktu berurutan
naik, tiap bab minimal 10 detik.

```
0:00 Pembukaan
6:50 B - Judul Soal
1:10:50 D - Judul Soal
```

---

## Pengaman berlaku? Buktikan

```bash
# Prints 3221225472 (= 3 GiB) when the cap is really applied
systemd-run --user --scope -q -p MemoryMax=3G sh -c \
  'cat /sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup)/memory.max'
```

---

# 💻 Workflow

Cek spesifikasi semua video (`-i`)

↓

Sama semua? → **stream copy** (concat demuxer + `-c copy`)

Hanya time base beda? → bungkus ulang ke MKV, lalu stream copy

Berbeda? → **encode ulang** (concat filter) dengan `systemd-run` + `nice`

↓

Uji 10 detik dulu, lihat puncak RAM

↓

Jalankan penuh, pantau `progress.txt`

↓

Verifikasi durasi, resolusi/fps, dan frame di titik sambungan

---

# 🤝 Integrasi

## OBS

Sumber rekaman saya. **Kalau setting Output (resolusi & fps) OBS selalu sama**,
semua rekaman bisa digabung dengan stream copy — instan, tanpa encode ulang.
Rekaman 2026-11-09 (OBS 31, 720p30) dan 2026-11-11 (OBS 32, 1080p60) berbeda,
makanya harus encode ulang.

---

## python (venv)

Cadangan tanpa sudo: `imageio-ffmpeg`. Lihat `dev/python.md` soal venv & PEP 668.

---

## btop

Memantau RAM/CPU selama encode panjang.

---

## systemd-run

Membungkus proses berat dengan batas RAM (`MemoryMax`) agar tidak menjatuhkan sistem.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Memakai GStreamer dengan antrean **tanpa batas** (`queue max-size-time=0 max-size-bytes=0 max-size-buffers=0`)
di depan encoder.

Kejadian 2026-11-11: **laptop crash** dua kali.

Decoder menghasilkan frame mentah (±3 MB per frame 1080p) jauh lebih cepat daripada
x264 mengompres. Selisihnya menumpuk di antrean tak terbatas → puluhan GB RAM → sistem habis memori.

ffmpeg aman di sini karena antrean internalnya berbatas: decoder otomatis menunggu encoder.
Dan tetap bungkus dengan `systemd-run -p MemoryMax=...` sebagai jaring pengaman.

---

## Salah

Membaca `speed`/persen dari bagian **sebelum** encoder sebagai kemajuan encode.

Di kasus GStreamer di atas, progres "63% dalam 20 detik" sebenarnya tanda decoder
kabur meninggalkan encoder — dan memori sedang membengkak. Selalu cek RAM, bukan hanya persen.

---

## Salah

Memakai `-c copy` untuk video yang resolusi/fps-nya berbeda.

Prosesnya mungkin "berhasil", tetapi bagian kedua bisa rusak atau gagal diputar,
karena MP4 menyimpan satu set parameter video saja. Cek spesifikasi dulu.

---

## Salah

Lupa tanda kutip pada nama file yang mengandung spasi.

Nama rekaman OBS seperti `2026-11-09 19-39-10.mkv` berisi spasi →
tulis `"2026-11-09 19-39-10.mkv"`.

---

## Salah

Menaruh program atau venv di `/tmp` dan mengira akan tetap ada.

`/tmp` dibersihkan saat reboot — ffmpeg versi venv lama hilang karena ini.

---

## Salah

Memanggil `ffmpeg` di dalam `while read` tanpa `-nostdin`.

ffmpeg ikut membaca input loop, sehingga nama file baris berikutnya terpotong.

---

# 🧠 Tips

Bedakan dua jenis "concat":

- **concat demuxer** (`-f concat -i list.txt`) → untuk stream copy, file harus identik spesifikasinya.
- **concat filter** (`-filter_complex ...concat=n=2...`) → untuk encode ulang, spesifikasi boleh beda
  asal disamakan dulu dengan `scale`/`fps`/`aresample`.

Selisih kecil durasi audio vs video dalam satu file (mis. 0,1 detik) aman untuk concat filter:
audio yang lebih pendek diisi hening, jadi segmen berikutnya tetap sinkron.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Lihat spesifikasi video | `ffmpeg -hide_banner -i f.mkv 2>&1 \| grep -E "Duration\|Stream"` |
| Merge spesifikasi sama | `ffmpeg -f concat -safe 0 -i list.txt -c copy -movflags +faststart out.mp4` |
| Merge spesifikasi beda | concat filter + `libx264`/`aac` (lihat Level 2) |
| Samakan time base | `ffmpeg -i f.mp4 -map 0:v:0 -map 0:a:0 -c copy f.mkv` |
| Cuplikan untuk bab | `drawtext` + `tile=3x4` (lihat "Membuat daftar bab YouTube") |
| Batasi RAM proses | `systemd-run --user --scope -q -p MemoryMax=3G -p MemorySwapMax=0 ...` |
| Prioritas CPU rendah | `nice -n 19 ...` |
| Uji potongan pendek | `-t 5` sebelum tiap `-i` |
| Pantau kemajuan | `-progress progress.txt` |
| Ambil 1 frame | `ffmpeg -ss 183 -i out.mp4 -frames:v 1 frame.png` |

---

# 📖 Sebelumnya

← `blender.md`

---

# 📖 Selanjutnya

Belum ada.
