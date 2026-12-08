# whisper

> Model speech-to-text (suara → teks) dari OpenAI, multibahasa, sekaligus mendeteksi bahasa. Saya menjalankannya lewat
> **Speaches**: server di container Docker dengan API berformat OpenAI.

Tidak terpasang di host. Semuanya ada di dalam container: image `ghcr.io/speaches-ai/speaches:latest-cpu` (3 GB)
dan model di volume `patih_whisper-models`.

---

## 1. Peta konsep

```
audio.wav ──POST /v1/audio/transcriptions──► Speaches (container, port 8000)
                                                └─ faster-whisper (whisper yang dioptimasi, jalan di CPU)
                                                     └─ model dari volume (harus dipasang dulu)
                                             ◄── {"text": "...", "language": "id", ...}
```

- **whisper** = modelnya. **faster-whisper** = versi lebih cepat dan hemat (CTranslate2). **Speaches** = server HTTP-nya.
- API-nya meniru OpenAI, jadi kode yang memanggil OpenAI bisa diarahkan ke sini hanya dengan mengganti URL.

---

## 2. Perintah harian

Container dikelola oleh Compose proyek Patih (lihat [docker](../devops/docker.md)):

```bash
cd ~/Workspace/Research/penelitian-pak-agus/topik2/patih
docker compose --profile stt-lokal up -d       # nyalakan
docker compose --profile stt-lokal stop        # matikan (hemat ±0,5 GB RAM)
```

| Saya ingin... | Perintah |
|---|---|
| Model yang sudah terpasang | `curl localhost:8000/v1/models` |
| Model yang bisa dipasang | `curl 'localhost:8000/v1/registry?task=automatic-speech-recognition'` |
| Pasang model | `curl -X POST localhost:8000/v1/models/Systran/faster-whisper-small` |
| Transkrip (teks saja) | `curl localhost:8000/v1/audio/transcriptions -F file=@a.wav -F model=Systran/faster-whisper-small` |
| Transkrip + bahasa + segmen | tambah `-F response_format=verbose_json` |
| Paksa bahasa (lewati deteksi) | tambah `-F language=id` (Jawa: `jw`, **bukan** `jv`) |

Ambil teks dan bahasanya saja: `... -F response_format=verbose_json | jq '{text, language}'`.

---

## 3. Memilih model

| Model | Catatan |
|---|---|
| `tiny`, `base` | paling cepat, akurasi rendah; untuk coba-coba |
| `small` | **yang saya pakai**; id/en/zh bagus, **Jawa gagal** (terdeteksi sebagai Indonesia, transkrip rusak) |
| `medium` | kandidat berikutnya untuk bahasa Jawa (belum diuji) |
| `large-v3` | paling akurat, paling berat; di CPU kemungkinan lambat (belum diuji) |
| `*.en` | hanya bahasa Inggris; jangan dipakai untuk multibahasa |

Ganti model: pasang dulu (`POST /v1/models/...`), lalu ubah `STT_MODEL` di `.env` Patih dan
`docker compose --profile stt-lokal up -d`.

---

## 4. Angka nyata (laptop saya, CPU, model small)

- RAM container saat diam: ±0,5 GB. Volume model small: 486 MB.
- 1 sampel 6–18 detik: transkripsi ±3–15 detik (permintaan pertama lebih lambat karena model dimuat dulu).
- Dua permintaan bersamaan memperlambat keduanya berkali lipat → kirim satu per satu.

---

## 5. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Model '...' is not installed locally` | model belum dipasang | `curl -X POST localhost:8000/v1/models/<model>` |
| `{"text":""}` | audio sunyi atau mikrofon salah | cek volume: `ffmpeg -i a.wav -af volumedetect -f null -` |
| Bahasa salah terdeteksi | model terlalu kecil untuk bahasa itu | model lebih besar; paksa `-F language=..` hanya membetulkan label |
| `Internal Server Error` saat set bahasa | kode bahasa tidak dikenal (mis. `jv`) | whisper memakai `jw` untuk Jawa |
| Connection refused | container mati | `docker compose --profile stt-lokal ps` |
| Model hilang setelah bersih-bersih | `docker volume prune` / `down -v` | pasang ulang model |

---

## 6. Jebakan

- Kode bahasa Jawa di whisper adalah `jw` (kode lama), bukan `jv` (ISO). `jv` → HTTP 500.
- Memaksa `language=jw` di model small tetap menghasilkan transkrip rusak (uji 7 Des 2026): masalahnya kemampuan model,
  bukan deteksi bahasa.
- Speaches **tidak** mengunduh model otomatis walau `WHISPER__MODEL` diset di compose → pasang manual sekali.
- Jangan kirim kunci API ke whisper lokal (di Patih: `STT_API_KEY=` sengaja kosong).
- Ollama tidak bisa menjalankan whisper: model "whisper" di Ollama bukan model suara.
- Server LLM lab (senopati) belum punya rute transkripsi → whisper tetap di lokal/VPS.

---

## 7. Format audio

Semua format yang dibaca ffmpeg diterima (wav, mp3, m4a, ogg). Paling aman: wav mono 16 kHz.

```bash
ffmpeg -i rekaman.m4a -ar 16000 -ac 1 rekaman.wav
```

---

← `deephat.md` · → `README.md` (indeks)
