# ffmpeg

> Olah video dan audio di terminal: gabung, potong, konversi, cek isi. `ffprobe` untuk membaca spesifikasi.

Terpasang lewat apt: `/usr/bin/ffmpeg` 8.0.1, dengan `libx264` dan `aac` (dicek 25 Nov 2026).

---

## 1. Peta konsep

```
file (.mkv/.mp4) = CONTAINER berisi STREAM (video H.264, audio AAC)
demux ─┬─ (-c copy) STREAM COPY ─────────────────────► mux   detik, RAM kecil
       └─ decode → frame mentah (1080p ±3 MB/frame) → filter → encode → mux   berat di CPU
```

- Spesifikasi semua input identik (resolusi, fps, codec, audio, **time base**) → stream copy.
- Berbeda → encode ulang; satu MP4 hanya punya satu set parameter video.
- **concat demuxer** (`-f concat -i list.txt`) = stream copy · **concat filter** (`-filter_complex ...concat=`) = encode ulang.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Lihat durasi dan stream | `ffmpeg -hide_banner -i f.mkv 2>&1 \| grep -E "Duration\|Stream"` |
| Durasi saja (detik) | `ffprobe -v error -show_entries format=duration -of csv=p=0 f.mp4` |
| Ganti container tanpa encode | `ffmpeg -i f.mkv -c copy f.mp4` |
| Ambil 1 frame | `ffmpeg -ss 183 -i f.mp4 -frames:v 1 frame.png` |
| Potong tanpa encode | `ffmpeg -ss 60 -to 120 -i f.mp4 -c copy potong.mp4` |
| Audio → wav mono 16 kHz (untuk STT) | `ffmpeg -i in.m4a -ar 16000 -ac 1 out.wav` |
| Buat audio sunyi 1 detik | `ffmpeg -f lavfi -i anullsrc=r=16000:cl=mono -t 1 sunyi.wav` |
| Cek kerasnya audio | `ffmpeg -i a.wav -af volumedetect -f null - 2>&1 \| grep max_volume` |
| Uji dengan potongan pendek | `-t 5` sebelum setiap `-i` |
| Pantau kemajuan | tambah `-progress progress.txt`; `speed=5x` = 5 detik video per detik nyata |

---

## 3. Merge video

**Spesifikasi sama** (contoh: dua rekaman OBS 1080p60, 2 jam 18 menit, beberapa detik):

```bash
printf "file '/home/fren/a.mp4'\nfile '/home/fren/b.mp4'\n" > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c copy -movflags +faststart hasil.mp4
```
`-safe 0` izinkan path absolut · `+faststart` indeks di depan agar langsung bisa diputar.

**Cek spesifikasi semua file sekaligus:**

```bash
for f in *.mkv *.mp4; do
  echo "$f: $(ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels,time_base -of csv=p=0 "$f" | tr '\n' ' ')"
done
```

**Hanya time base beda** (MKV `1/1000` + MP4 `1/60`, 25 Nov 2026): stream copy langsung memberi banjir
`Non-monotonic DTS` dan video meloncat mundur. Bungkus ulang yang berbeda ke MKV dulu:

```bash
ffmpeg -n -i beda.mp4 -map 0:v:0 -map 0:a:0 -c copy beda.mkv
ffmpeg -n -v warning -f concat -safe 0 -i list.txt -c copy -movflags +faststart hasil.mp4 2> merge.log
```

**Spesifikasi beda** (720p30 + 1080p60, 11 Nov 2026; 7:54 video → 1:26 encode, RAM puncak ±610 MB):

```bash
FC='[0:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=60,format=yuv420p[v0];[1:v]scale=1920:1080,setsar=1,fps=60,format=yuv420p[v1];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]'

systemd-run --user --scope -q -p MemoryMax=3G -p MemorySwapMax=0 \
  nice -n 19 ffmpeg -hide_banner -loglevel error -y -i "a.mkv" -i "b.mp4" \
  -filter_complex "$FC" -map "[v]" -map "[a]" \
  -c:v libx264 -preset veryfast -crf 23 -threads 4 -c:a aac -b:a 192k -movflags +faststart hasil.mp4
```

| Bagian | Fungsi |
|---|---|
| `scale...decrease,pad` | ke 1080p tanpa gepeng, sisa diberi bingkai hitam |
| `fps=60`, `aresample=48000` | samakan frame rate dan audio |
| `-crf 23` / `-preset veryfast` | kualitas (kecil = bagus, besar) / kecepatan encode |
| `-threads 4`, `nice -n 19` | laptop tetap responsif |
| `systemd-run ... MemoryMax=3G` | lewat 3 GB, hanya ffmpeg yang dimatikan, bukan laptop |

**Verifikasi:** durasi hasil = jumlah durasi input; ambil frame sebelum dan sesudah titik sambung (`-ss 183.0`, `-ss 184.5`).

---

## 4. Bab YouTube dari lembar cuplikan

```bash
mkdir -p cuplikan; i=0
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 hasil.mp4); dur=${dur%.*}
for t in $(seq 5 180 "$dur"); do      # one time-stamped frame every 3 minutes
  ffmpeg -nostdin -v error -ss "$t" -i hasil.mp4 -frames:v 1 \
    -vf "scale=640:360,drawtext=text='$((t/3600))h$((t%3600/60))m$((t%60))s':fontsize=36:fontcolor=yellow:box=1:boxcolor=black:x=5:y=5" \
    "cuplikan/f$(printf %03d $i).png"; i=$((i+1))
done
ffmpeg -v error -framerate 1 -i cuplikan/f%03d.png -vf tile=3x4 cuplikan/sheet%02d.png
```

Aturan bab di deskripsi: mulai `0:00`, minimal 3 waktu naik, tiap bab ≥ 10 detik.

---

## 5. Jebakan

- `-c copy` untuk input yang spesifikasinya beda → "berhasil" tapi bagian kedua rusak. Cek spesifikasi dulu.
- GStreamer dengan `queue` tanpa batas di depan encoder → **laptop crash 2× (11 Nov 2026)**: decoder lebih cepat dari
  x264, frame mentah menumpuk sampai RAM habis. ffmpeg aman (antreannya berbatas), tetap bungkus `systemd-run`.
- Persen kemajuan sebelum encoder bukan kemajuan encode; pantau RAM, bukan hanya persen.
- Nama rekaman OBS berisi spasi → selalu pakai tanda kutip.
- Di dalam `while read` tanpa `-nostdin`, ffmpeg ikut membaca input loop.
- Program/venv di `/tmp` hilang saat reboot; `/tmp` di sini tmpfs (RAM, ±7,5 GB).

---

## 6. Di setup saya

| Hal | Kondisi |
|---|---|
| RAM | 14 GB; cgroup memory user terdelegasi → `systemd-run --user -p MemoryMax=` berfungsi |
| Bukti batas RAM berlaku | `systemd-run --user --scope -q -p MemoryMax=3G sh -c 'cat /sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup)/memory.max'` → `3221225472` |
| GStreamer | ada, tanpa `h264parse`; jangan dipakai untuk merge |
| ffmpeg Playwright (`~/.cache/ms-playwright/`) | build khusus perekam browser, jangan diandalkan |
| Tanpa sudo | `imageio-ffmpeg` di venv (bukan di `/tmp`) |
| OBS | setting output selalu sama → semua rekaman bisa stream copy (09 Nov 720p30 vs 11 Nov 1080p60 berbeda, maka encode ulang) |
| Patih | konversi audio ke wav 16 kHz, sampel sunyi, cek volume rekaman (lihat [whisper](../ai/whisper.md)) |

---

← `jq.md` · → `README.md` (indeks)
