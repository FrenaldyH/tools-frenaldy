# deephat

> LLM cybersecurity lokal (eks-WhiteRabbitNeo) — fine-tune Qwen2.5-Coder untuk kerja offensive & defensive security.

---

# 🎯 Tujuan

Asisten LLM yang fokus **cybersecurity dan DevOps**, jalan sepenuhnya lokal
lewat [ollama](ollama.md). Bersifat *uncensored* — tidak menolak pertanyaan
teknis keamanan yang biasanya ditolak model umum — sehingga cocok untuk:

- Menjelaskan konsep security (protokol, teknik scanning, exploitation).
- Membaca/mereview kode dan konfigurasi.
- Menyusun catatan pentest, skrip DevOps, dan otomasi.

Basisnya **Qwen2.5-Coder-7B**, jadi pemahaman kodenya kuat.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Butuh penjelasan security tanpa mengirim pertanyaan ke server pihak ketiga.
- Ingin belajar sambil praktik di lab sendiri, offline.
- Perlu asisten yang tidak menolak topik keamanan yang sah untuk dipelajari.

Contoh:

> "Jelaskan perbedaan TCP SYN scan dan connect scan."

↓

```bash
ollama run deephat
```

---

# ❌ Kapan TIDAK digunakan?

| Situasi | Kenapa |
|---------|--------|
| Sebagai sumber kebenaran tunggal | LLM bisa **halusinasi** — selalu verifikasi dengan tool/dokumen nyata |
| Tugas umum non-security | Model besar/serba-guna sering lebih baik |
| Model 13B/33B WhiteRabbitNeo/DeepHat | Tidak muat di 6 GB VRAM (Q4 13B ≈ 8 GB, 33B ≈ 19 GB) |

`deephat` menjelaskan dan menyarankan; **pembuktiannya** tetap lewat tool asli
seperti `nmap`, `tcpdump`, `netstat`.

---

# 🧠 Mental Model

## 1. Satu model, dua nama

Agustus 2025 (bertepatan Black Hat), Kindo.ai **merebrand** WhiteRabbitNeo
menjadi **DeepHat**. Bobotnya **sama persis** — cuma namanya ganti.

```
WhiteRabbitNeo-V3-7B   ≡   DeepHat-V1-7B
     (nama lama)             (nama baru)
```

Kenapa file yang saya unduh masih bernama `WhiteRabbitNeo`? Karena **nama repo
di Hugging Face dibekukan** agar link lama (blog, script, cache) tidak putus —
seperti `twitter.com` yang masih hidup setelah brand jadi X. Isi reponya sudah
DeepHat; README-nya sendiri menulis *"quantized from DeepHat-V1-7B"*.

## 2. Silsilah model

```
Qwen2.5-7B  →  Qwen2.5-Coder-7B  →  DeepHat-V1-7B  →  GGUF imatrix (bartowski)
  (dasar)       (+ jago kode)       (+ fokus sec)      (dikuantisasi)
```

Saya pakai GGUF dari **bartowski** karena dia memakai **imatrix**
(*importance matrix*): proses kalibrasi yang mengukur bobot mana paling
berpengaruh ke output, lalu mempertahankan presisinya saat kuantisasi.
Hasilnya: pada ukuran file sama, kualitas lebih baik daripada kuantisasi polos —
terasa di Q4 yang sudah agresif.

## 3. Kenapa Q4_K_M untuk VRAM 6 GB

VRAM 6 GB nyatanya cuma **5.5 GiB usable** (driver mereservasi ~0.4 GiB untuk
CUDA context/framebuffer, mirip SSD 512 GB terbaca 476 GB).

| Quant | Bobot | + KV(8K,q8) + buffer | Muat di 5.5 GiB? | Kualitas |
|-------|------:|---------------------:|:----------------:|----------|
| Q3_K_M | 3.81 GB | ~4.3 GB | ✅ lega | Turun kentara |
| **Q4_K_M** | **4.68 GB** | **~5.1 GB** | ✅ **pas** | **Sweet spot** |
| Q5_K_M | 5.44 GB | ~5.9 GB | ❌ lewat tipis | Tinggi |
| Q6_K | 6.25 GB | ~6.7 GB | ❌ | Nyaris sempurna |
| BF16 | 15.24 GB | — | ❌ | Asli |

Kenapa Q4_K_M dipilih walau Q5_K_M lebih bagus? Q5 kelebihan cuma ~100–200 MB,
tapi begitu **satu** layer tertendang ke RAM, kecepatan anjlok. Lebih baik
**full-GPU di Q4** daripada 90%-GPU di Q5.

---

# ⚙️ Konfigurasi Saya

Modelfile: `~/Tools/ai/deephat/Modelfile`

```dockerfile
# DeepHat-V1-7B (formerly WhiteRabbitNeo-V3-7B)
# Tuned for RTX 4050 Laptop — 5.5 GiB usable VRAM
FROM hf.co/bartowski/WhiteRabbitNeo_WhiteRabbitNeo-V3-7B-GGUF:Q4_K_M

# 8K context: KV cache ~224MB with q8_0, leaves headroom in 5.5 GiB
PARAMETER num_ctx 8192

# Low temperature: security work needs precision, not creativity
PARAMETER temperature 0.4
PARAMETER top_p 0.9
PARAMETER repeat_penalty 1.05

# Official system prompt from Kindo.ai
SYSTEM """You are DeepHat, created by Kindo.ai. You are a helpful assistant that is an expert in Cybersecurity and DevOps."""
```

Alasan tiap setelan:

| Baris | Kenapa |
|-------|--------|
| `num_ctx 8192` | Context 8K → KV cache ~224 MB (dengan q8_0). Muat di 5.5 GiB dengan sisa aman |
| `temperature 0.4` | Rendah = presisi. Tugas security butuh jawaban akurat, bukan kreatif |
| `top_p 0.9` | Batasi pilihan token ke yang paling mungkin |
| `repeat_penalty 1.05` | Cegah pengulangan tanpa mengganggu terminologi teknis |
| SYSTEM prompt | Prompt resmi Kindo.ai — membentuk persona "DeepHat" |

Sengaja **tidak** memasang `PARAMETER num_gpu 99` (paksa semua layer ke GPU):
dengan margin VRAM tipis, kalau tidak muat hasilnya CUDA OOM (gagal total).
Tanpa dipaksa, scheduler Ollama menghitung sendiri jumlah layer yang aman.

Rakit/perbarui setelah mengedit Modelfile:

```bash
ollama create deephat -f ~/Tools/ai/deephat/Modelfile
```

---

# ⭐ Level 1 (Wajib)

## Jalankan

> Auto-start daemon saya matikan, jadi nyalakan dulu bila belum:
> `sudo systemctl start ollama` (detail di [ollama](ollama.md)).

```bash
ollama run deephat
```

Ketik pertanyaan, lalu `/bye` untuk keluar.

## Sekali jalan (one-shot) dari shell

```bash
ollama run deephat "Jelaskan apa itu TCP SYN scan"
```

Menjawab lalu langsung keluar — tanpa masuk mode `>>>`.

---

# 🚀 Level 2 (Sering)

## Ukur kecepatan

```bash
ollama run deephat --verbose "Sebutkan 3 fase TCP three-way handshake"
```

Baca `eval rate` (token/detik) di akhir.

## Varian context panjang (opsional)

Untuk membaca log/source panjang, buat varian ber-`num_ctx` besar yang
**berbagi bobot** dengan `deephat` (tambahan disk cuma beberapa KB):

```dockerfile
FROM deephat
PARAMETER num_ctx 32768
```

```bash
ollama create deephat-long -f Modelfile.long
```

Context lebih besar = KV cache lebih besar = lebih berat di VRAM. Pakai
seperlunya, dan cek `ollama ps` tetap `100% GPU`.

---

# 💻 Workflow

Ada pertanyaan/konsep security

↓

```bash
ollama run deephat "..."
```

↓

Dapat penjelasan / draf skrip

↓

**Verifikasi** dengan tool nyata (`nmap`, `tcpdump`, `netstat`) atau dokumentasi resmi

↓

Jangan telan mentah — LLM bisa salah

---

# 🤝 Integrasi

## ollama

[ollama](ollama.md) adalah mesin yang menjalankan deephat — semua urusan
VRAM, keep_alive, dan Modelfile ada di sana.

## nmap / tcpdump / netstat

Pembagian peran yang saling melengkapi:

```
deephat  → "jelaskan / sarankan"   (teori & konteks)
nmap     → "buktikan di jaringan"  (scan nyata)
tcpdump  → "lihat paketnya"        (bukti level paket)
netstat  → "cek port lokal"        (keadaan mesin sendiri)
```

Alur belajar terbaik: tanya deephat → coba sendiri dengan tool → cocokkan hasilnya.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menelan output deephat sebagai fakta final.

Model bisa halusinasi (flag salah, angka karang). Selalu verifikasi dengan
tool/sumber resmi sebelum dipakai.

## Salah

Mengira "DeepHat" dan "WhiteRabbitNeo" model berbeda lalu mengunduh dua-duanya.

Sama persis. Cukup satu.

## Salah

Mengunduh varian 13B/33B karena "lebih pintar".

Q4 13B ≈ 8 GB, 33B ≈ 19 GB — tidak muat di 6 GB VRAM. Untuk laptop ini, 7B Q4 adalah batasnya.

## Salah

`ollama run WhiteRabbitNeo/WhiteRabbitNeo-V3-7B` (repo resmi Ollama).

Itu BF16 15 GB. Pakai GGUF Q4_K_M dari bartowski.

---

# 🎨 Filosofi Saya

Model ini *uncensored*, tapi itu **bukan** izin bebas nilai. Saya memakainya
hanya untuk:

- Belajar cara kerja serangan **agar bisa bertahan** (defensif).
- Praktik di lab/sistem milik sendiri atau yang berizin eksplisit.

Bukan untuk menyerang sistem orang lain. Lisensinya sendiri melarang
penyalahgunaan (militer, membahayakan, disinformasi). Senada dengan prinsip di
[tcpdump](../cyber/tcpdump.md): alat pengamatan/keamanan hanya untuk yang saya
miliki atau punya izin.

---

# 🧠 Tips

Suhu rendah (`0.4`) sudah pas untuk security — jawaban lebih konsisten dan
jarang mengarang. Kalau butuh brainstorming yang lebih variatif, naikkan
sementara saat runtime:

```bash
ollama run deephat
>>> /set parameter temperature 0.8
```

---

# 📌 Ringkasan

| Aspek | Nilai |
|-------|-------|
| Nama | DeepHat-V1-7B (eks WhiteRabbitNeo-V3-7B) |
| Basis | Qwen2.5-Coder-7B, 7.6B parameter |
| Kuantisasi | Q4_K_M (imatrix, bartowski) — 4.7 GB |
| Context | 8192 (base model mendukung s/d 32768) |
| VRAM saat jalan | ~4.9 GiB / 5.5 GiB usable |
| Kecepatan | ~38.6 token/detik (`eval rate` generasi; prompt eval ~1256 t/s) |
| Lisensi | Apache-2.0 + batasan anti-penyalahgunaan |

| Saya ingin... | Gunakan |
|--------------|---------|
| Chat | `ollama run deephat` |
| Sekali jalan | `ollama run deephat "..."` |
| Ukur kecepatan | `ollama run deephat --verbose "..."` |
| Perbarui config | `ollama create deephat -f ~/Tools/ai/deephat/Modelfile` |

---

# 📖 Sebelumnya

← `ollama.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `ai/` untuk saat ini.
