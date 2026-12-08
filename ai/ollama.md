# ollama

> Menjalankan LLM lokal: daemon HTTP yang memuat model GGUF terkuantisasi ke GPU. Perintahnya meniru Docker (`pull`, `list`, `rm`, `create`).

Ollama 0.32.14, daemon systemd (user `ollama`) di `127.0.0.1:11434`, store `/usr/share/ollama/.ollama/models`.
Autostart **dimatikan**; dipakai untuk [deephat](deephat.md).

---

## 1. Peta konsep

```
ollama run/pull (client) ──HTTP──► daemon :11434 ──► store model
Modelfile ──ollama create──► manifest baru yang menunjuk layer bobot yang SAMA
```

- `pull` tidak butuh sudo karena daemon yang menulis; sudo hanya untuk service.
- `deephat` dan `hf.co/bartowski/...` sama-sama "4.7 GB" di `ollama list`, tetapi disk hanya terpakai sekali.
- Patokannya **VRAM**, bukan RAM: satu layer jatuh ke RAM berarti tiap token bolak-balik lewat PCIe → kecepatan anjlok.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Nyalakan / matikan daemon | `sudo systemctl start ollama` / `stop` (status: `systemctl status ollama`) |
| Unduh | `ollama pull deephat` atau `ollama pull hf.co/<user>/<repo>:<quant>` |
| Daftar model | `ollama list` |
| Chat / sekali jalan | `ollama run deephat` (`/bye`) / `ollama run deephat "..."` |
| Kecepatan | `ollama run deephat --verbose "..."` → baca `eval rate` (token/detik) |
| Model yang dimuat | `ollama ps` → PROCESSOR harus `100% GPU`; UNTIL = sisa keep_alive |
| Lepas dari VRAM sekarang | `ollama stop deephat` (daemon tetap jalan) |
| Atur lama tinggal di VRAM | `--keepalive 30m` / `-1` (selamanya) / `0` (langsung lepas) |
| Rakit dari Modelfile | `ollama create <nama> -f Modelfile` |
| Lihat parameter dan SYSTEM | `ollama show <nama>` |
| Hapus | `ollama rm <nama>` |
| Cek kesehatan | `ollama run deephat --verbose "test"; ollama ps` |

keep_alive = timer idle 5 menit yang di-reset tiap pemakaian. VRAM penuh tetapi util 0% itu normal.

Cek bahwa bobot memang di GPU: saat model dimuat VRAM naik ±4,9 GiB, RAM hanya ±0,5 GiB (pantau `nvidia-smi`/[btop](../terminal/btop.md)).

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `could not connect to ollama server` | daemon mati (autostart dimatikan) | `sudo systemctl start ollama` |
| `ollama ps` menunjukkan `x% CPU` | VRAM kurang | turunkan `num_ctx` |
| CUDA OOM | `num_ctx` terlalu besar / `num_gpu` dipaksa | `num_ctx 8192`, jangan set `num_gpu 99` |
| `override.conf: new contents are empty` | baris di `systemctl edit` diawali `#` | tulis tanpa `#`, atau pakai `tee` (bagian 4) |
| Perubahan override tidak berlaku | lupa reload | `sudo systemctl daemon-reload && sudo systemctl restart ollama` |

---

## 4. Di setup saya

`/etc/systemd/system/ollama.service.d/override.conf` (drop-in, tidak ditimpa update):

```ini
[Service]
Environment="OLLAMA_FLASH_ATTENTION=1"
Environment="OLLAMA_KV_CACHE_TYPE=q8_0"
```

Flash attention: hasil identik, memori attention lebih hemat. KV cache q8_0: separuh dari fp16 (8K context: 448 → 224 MB),
dan **butuh** flash attention aktif. Pasang ulang:

```bash
sudo mkdir -p /etc/systemd/system/ollama.service.d
printf '[Service]\nEnvironment="OLLAMA_FLASH_ATTENTION=1"\nEnvironment="OLLAMA_KV_CACHE_TYPE=q8_0"\n' \
  | sudo tee /etc/systemd/system/ollama.service.d/override.conf >/dev/null
sudo systemctl daemon-reload && sudo systemctl restart ollama
journalctl -u ollama --no-pager | grep -oE "OLLAMA_FLASH_ATTENTION:[a-z]+|OLLAMA_KV_CACHE_TYPE:[a-z0-9_]*" | tail -2
```

Autostart: `sudo systemctl disable ollama` (hidupkan lagi: `enable --now`). Hemat dayanya kecil (daemon diam ≈ GPU P8);
tujuannya kontrol.

---

## 5. Jebakan

- Repo resmi `WhiteRabbitNeo/WhiteRabbitNeo-V3-7B` = BF16 15 GB, tidak muat di 6 GB VRAM → pakai GGUF Q4.
- Model "whisper" di Ollama bukan model suara; STT ada di [whisper](whisper.md).
- Untuk serving banyak user paralel: vLLM/TGI, bukan Ollama.

---

← `README.md` (indeks) · → `deephat.md`
