# ollama

> Menjalankan LLM secara lokal — mesin inferensi yang mengurus GPU offloading, kuantisasi, dan Modelfile.

---

# 🎯 Tujuan

Menjalankan model bahasa (LLM) langsung di mesin sendiri, tanpa API dan tanpa
internet. `ollama` mengurus bagian yang rumit secara otomatis:

- Mendeteksi GPU (CUDA/ROCm) dan memuat sebanyak mungkin layer ke VRAM.
- Membaca file GGUF yang sudah dikuantisasi (dikecilkan).
- Mengelola model seperti Docker mengelola image (`pull`, `list`, `rm`, `create`).
- Menyediakan daemon HTTP lokal di `127.0.0.1:11434` yang bisa dipanggil aplikasi lain.

Di mesin ini dipakai untuk menjalankan **[deephat](deephat.md)** — lihat file itu untuk detail modelnya.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Ingin bertanya ke LLM tanpa mengirim data ke server pihak ketiga (privasi).
- Butuh jalan **offline**, tanpa biaya API.
- Mau bereksperimen dengan banyak model tanpa ribet setup.

Contoh:

> "Jalankan model deephat dan lihat kecepatannya."

↓

```bash
ollama run deephat --verbose "Sebutkan 3 fase TCP three-way handshake"
```

---

# ❌ Kapan TIDAK digunakan?

`ollama` adalah mesin **inferensi**, bukan segalanya:

| Tujuan | Tool |
|--------|------|
| Menjalankan LLM lokal (chat/inferensi) | `ollama` |
| Melatih / fine-tune model | (bukan tugas ollama — pakai framework training) |
| Serving skala besar, banyak user paralel | `vLLM` / `TGI` |
| Model yang lebih besar dari VRAM **dan** RAM | tidak muat — kecilkan model/kuantisasi |

Batas praktisnya: kalau bobot model melebihi VRAM + RAM, ia tidak akan jalan.
Untuk laptop ini (6 GB VRAM), model 7B kuantisasi Q4 adalah titik amannya.

---

# 🧠 Mental Model

## 1. Ollama = Docker untuk model

Bukan kebetulan perintahnya mirip Docker. Ollama meniru arsitekturnya:
model disimpan sebagai **layer content-addressable**, dan `Modelfile` adalah
resep yang merakitnya — persis seperti `Dockerfile`.

```
 Modelfile  →  ollama create  →  model siap pakai
 (resep)                         (manifest + layer bobot)
```

Konsekuensi nyata yang terlihat di mesin ini:

```
$ ollama list
deephat:latest                          4.7 GB
hf.co/bartowski/...Q4_K_M               4.7 GB
```

Dua entri sama-sama "4.7 GB", tapi disk **tidak** terpakai 9.4 GB.
`deephat` cuma manifest baru yang menunjuk ke **layer bobot yang sama**.
Membuat 5 varian konfigurasi pun hanya menambah beberapa KB, bukan 4.7 GB lagi.

## 2. VRAM vs RAM — yang menentukan muat atau tidak

Supaya kencang, seluruh bobot harus muat di **VRAM** (memori GPU). Kalau tidak
muat, sebagian layer ditaruh di RAM dan diproses CPU — dan tiap token harus
bolak-balik lewat PCIe.

```
   Muat di VRAM      →  cepat   (kerja di atas meja)
   Sebagian di RAM   →  lambat  (bolak-balik ke gudang tiap ambil berkas)
```

Karena itu **VRAM yang jadi patokan, bukan RAM**. Menambah sedikit di atas
kapasitas VRAM hukumannya besar, bukan kecil.

## 3. Client ↔ daemon

`ollama` yang kita ketik hanyalah **client**. Yang benar-benar bekerja adalah
**daemon** systemd yang berjalan sebagai user `ollama`:

```
   ollama run/pull  (client, user kita)
          │  HTTP
          ▼
   127.0.0.1:11434  (daemon, user "ollama")
          │
          ▼
   /usr/share/ollama/.ollama/models  (store)
```

Ini menjelaskan kenapa `ollama pull` **tidak butuh sudo**: yang menulis ke disk
adalah daemon, bukan shell kita. Yang butuh sudo cuma mengubah **service**-nya
(lihat Konfigurasi Saya).

---

# ⚙️ Konfigurasi Saya

Untuk menghemat VRAM di GPU 6 GB, saya menambahkan dua env var lewat
**systemd drop-in** (bukan mengedit file service asli, karena itu ditimpa tiap update):

`/etc/systemd/system/ollama.service.d/override.conf`

```ini
[Service]
Environment="OLLAMA_FLASH_ATTENTION=1"
Environment="OLLAMA_KV_CACHE_TYPE=q8_0"
```

**Kenapa keduanya:**

| Variabel | Efek | Mekanisme |
|----------|------|-----------|
| `OLLAMA_FLASH_ATTENTION=1` | Hemat memori attention | Hitung attention per-blok streaming, tak pernah simpan matriks N×N penuh. Hasil **identik**, cuma lebih hemat |
| `OLLAMA_KV_CACHE_TYPE=q8_0` | Hemat ~50% KV cache | Simpan "memori percakapan" dalam 8-bit, bukan fp16. Di 8K context: **448 MB → 224 MB** |

Urutan penting: KV cache q8_0 **butuh** flash attention aktif. Karena itu keduanya diset bersamaan.

Cara memasang (yang teruji, menghindari jebakan editor — lihat Kesalahan):

```bash
# Tulis file langsung; tee jalan sebagai root, > tidak
sudo mkdir -p /etc/systemd/system/ollama.service.d
sudo tee /etc/systemd/system/ollama.service.d/override.conf > /dev/null <<'EOF'
[Service]
Environment="OLLAMA_FLASH_ATTENTION=1"
Environment="OLLAMA_KV_CACHE_TYPE=q8_0"
EOF

sudo systemctl daemon-reload   # wajib: systemd baca ulang konfigurasi
sudo systemctl restart ollama
```

Verifikasi aktif:

```bash
journalctl -u ollama --no-pager | grep -oE "OLLAMA_FLASH_ATTENTION:[a-z]+|OLLAMA_KV_CACHE_TYPE:[a-z0-9_]*" | tail -2
# Target: OLLAMA_FLASH_ATTENTION:true  +  OLLAMA_KV_CACHE_TYPE:q8_0
```

## Auto-start saya matikan

Karena jarang pakai LLM, saya mematikan auto-start daemon:

```bash
sudo systemctl disable ollama    # tidak nyala saat boot
sudo systemctl stop ollama       # matikan yang sedang jalan
```

Jujurnya, **penghematan baterai dari ini kecil**: daemon yang nganggur (tanpa
model dimuat) hampir tak makan daya — GPU tidur di P-state P8. Penyedot baterai
yang nyata adalah saat **inferensi** (GPU sampai 50W) dan saat **model resident**
di VRAM. Jadi manfaat utamanya lebih ke **kontrol** ("tak ada yang jalan kecuali
sengaja saya nyalakan"), bukan angka watt besar.

Konsekuensinya, **workflow harian saya jadi dua langkah**:

```bash
sudo systemctl start ollama   # 1. hidupkan daemon dulu
ollama run deephat            # 2. baru pakai model
```

Kalau nanti ingin balik otomatis: `sudo systemctl enable --now ollama`.

---

# ⭐ Level 1 (Wajib)

## Unduh model

```bash
ollama pull deephat
```

Bisa juga langsung dari Hugging Face dengan format `hf.co/{user}/{repo}:{quant}`:

```bash
ollama pull hf.co/bartowski/WhiteRabbitNeo_WhiteRabbitNeo-V3-7B-GGUF:Q4_K_M
```

## Lihat model yang ada

```bash
ollama list
```

## Jalankan (mode chat interaktif)

```bash
ollama run deephat
```

Keluar dengan `/bye` atau `Ctrl + D`.

## Lihat model yang sedang dimuat di memori

```bash
ollama ps
```

Kolom **PROCESSOR** wajib `100% GPU`. Kalau muncul `x% CPU`, ada layer yang
jatuh ke RAM (VRAM kurang) — turunkan `num_ctx`. Kolom **UNTIL** menunjukkan
sisa hitung mundur keep_alive (lihat Level 2).

## Lepas model dari VRAM

```bash
ollama stop deephat
```

Membebaskan VRAM segera tanpa menunggu keep_alive habis. Daemon tetap jalan;
prompt berikutnya memuat ulang model.

## Kontrol daemon (service)

Berbeda dengan melepas model — ini menghidupkan/mematikan **seluruh** mesin Ollama:

```bash
systemctl status ollama          # cek status (tanpa sudo)
sudo systemctl start ollama      # hidupkan daemon
sudo systemctl stop ollama       # matikan daemon
```

**Dua lapisan yang jangan tertukar:**

| | Lepas **model** | Matikan **daemon** |
|--|-----------------|--------------------|
| Perintah | `ollama stop <nama>` | `sudo systemctl stop ollama` |
| Yang dibebaskan | VRAM saja | VRAM + proses daemon (RAM) |
| Daemon tetap jalan? | ✅ Ya | ❌ Tidak (tak ada model bisa jalan) |
| Butuh sudo? | Tidak | Ya |
| Kapan | Rutin (kosongkan VRAM) | Jarang (Ollama benar-benar off) |

## Hapus model

```bash
ollama rm <nama>
```

---

# 🚀 Level 2 (Sering)

## Buat model dari Modelfile

```bash
ollama create deephat -f ~/Tools/ai/deephat/Modelfile
```

Ini **tidak** menyalin ulang bobot — hanya membuat manifest baru dengan
parameter/konfigurasi yang menempel permanen.

## Lihat konfigurasi aktif sebuah model

```bash
ollama show deephat
```

Menampilkan arsitektur, kuantisasi, semua `PARAMETER`, dan SYSTEM prompt.

## Ukur kecepatan (token/detik)

```bash
ollama run deephat --verbose "..."
```

Baca baris **`eval rate`** di akhir — itulah token/detik saat menulis jawaban.
(`prompt eval rate` = kecepatan membaca pertanyaan; `load duration` = waktu muat sekali.)

## keep_alive — kenapa VRAM tetap penuh setelah selesai

Setelah menjawab, model tetap resident di VRAM selama **5 menit** (default).
Tujuannya: prompt berikutnya instan tanpa muat ulang 4.7 GB. Jadi "VRAM penuh
tapi GPU util 0%" itu **normal**, bukan bug.

Penting: ini **timer idle**, bukan hitung mundur sejak model nyala. Tiap kali
model dipakai, hitungan **reset ke 5:00** lagi:

```
pakai → 5:00 → 4:59 → ... → pakai lagi → reset 5:00 → ...
                              └ diam 5 menit penuh → unload otomatis
```

Kolom **UNTIL** di `ollama ps` = sisa waktu dari pemakaian terakhir.

Atur durasinya per-run:

```bash
ollama run deephat --keepalive 30m   # tahan 30 menit
ollama run deephat --keepalive -1    # tahan selamanya (sampai stop manual)
ollama run deephat --keepalive 0     # lepas segera setelah menjawab
```

Paksa lepas segera (tanpa menunggu timer):

```bash
ollama stop deephat
```

---

# 💻 Workflow

Mau menjalankan model baru dengan setelan khusus

↓

```bash
ollama pull hf.co/<user>/<repo>:<quant>    # unduh bobot
```

↓

Tulis `Modelfile` (FROM + PARAMETER + SYSTEM)

↓

```bash
ollama create <nama> -f Modelfile          # rakit manifest
```

↓

```bash
ollama run <nama>                          # jalankan
ollama ps                                  # pastikan 100% GPU
```

---

# 🤝 Integrasi

## nvidia-smi / btop

Untuk memantau VRAM & util GPU saat model jalan:

```
ollama ps   → "apakah model di GPU?"       (sudut Ollama)
nvidia-smi  → "berapa VRAM & util nyata?"   (sudut driver)
btop        → grafik real-time CPU+GPU+RAM  (visual)
```

Trik cross-check "benar di GPU, bukan CPU": saat model dimuat, **RAM** hanya
naik ~0.5 GiB (overhead runtime), sementara **VRAM** naik ~4.9 GiB. Kalau bobot
salah masuk RAM, RAM-lah yang melonjak ~4.7 GiB.

## Modelfile

Resep konfigurasi model. Lihat contoh lengkap di [deephat](deephat.md).

## deephat.md

Ollama adalah mesinnya; [deephat](deephat.md) adalah modelnya yang saya pakai.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengedit override lewat `sudo systemctl edit ollama` lalu menulis baris berawalan `#`:

```
# Environment="OLLAMA_FLASH_ATTENTION=1"
```

systemd membuang semua baris komentar. Kalau yang tersisa nol baris nyata,
muncul `override.conf: after editing, new contents are empty, not writing file.`
dan file **tidak** tersimpan. Tulis tanpa `#`, atau pakai metode `tee` di atas.

## Salah

Mengubah override tapi lupa `sudo systemctl daemon-reload`.

systemd belum tahu ada perubahan sampai disuruh baca ulang. `systemctl edit`
melakukannya otomatis; kalau menulis file manual, `daemon-reload` **wajib**.

## Salah

`ollama run WhiteRabbitNeo/WhiteRabbitNeo-V3-7B` (repo resmi di Ollama).

Repo itu berisi **BF16 15 GB tanpa kuantisasi** — tidak muat di 6 GB VRAM.
Pakai varian GGUF yang sudah dikuantisasi.

## Salah

Set `num_ctx` terlalu tinggi lalu kena CUDA OOM.

Context besar = KV cache besar = VRAM habis. Di 6 GB, `num_ctx 8192` aman;
naikkan bertahap sambil cek `ollama ps` tetap `100% GPU`.

## Salah

Panik melihat VRAM 82% penuh padahal GPU util 0%.

Itu efek `keep_alive` — model menunggu prompt berikutnya. Util 0% artinya
sedang **tidak** menghitung, bukan error.

## Salah

`ollama run deephat` gagal dengan `Error: could not connect to ollama server`.

Artinya **daemon belum jalan** — biasa terjadi karena auto-start saya matikan.
Nyalakan dulu, baru pakai:

```bash
sudo systemctl start ollama
ollama run deephat
```

Kenapa `ollama run` tidak menyalakan daemon sendiri? Karena CLI `ollama` hanya
**client** yang menyambung ke server di `127.0.0.1:11434` — ia sengaja tidak
ikut mengelola service systemd.

---

# 🧠 Tips

Satu perintah untuk memastikan instalasi sehat sekaligus tahu kecepatannya:

```bash
ollama run deephat --verbose "test"; ollama ps
```

Cek dua hal: `eval rate` (kecepatan) dan kolom PROCESSOR (`100% GPU`).

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Unduh model | `ollama pull <nama>` |
| Unduh dari Hugging Face | `ollama pull hf.co/<user>/<repo>:<quant>` |
| Lihat daftar model | `ollama list` |
| Jalankan (chat) | `ollama run <nama>` |
| Ukur token/detik | `ollama run <nama> --verbose "..."` |
| Model yang sedang dimuat | `ollama ps` |
| Buat dari Modelfile | `ollama create <nama> -f Modelfile` |
| Lihat konfigurasi | `ollama show <nama>` |
| Lepas model dari VRAM | `ollama stop <nama>` |
| Cek status daemon | `systemctl status ollama` |
| Hidupkan daemon | `sudo systemctl start ollama` |
| Matikan daemon | `sudo systemctl stop ollama` |
| Hapus model | `ollama rm <nama>` |

---

# 📖 Sebelumnya

Tool pertama di kategori `ai/`.

---

# 📖 Selanjutnya

→ `deephat.md`
