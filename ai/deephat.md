# deephat

> LLM cybersecurity + DevOps lokal (DeepHat-V1-7B, dulu WhiteRabbitNeo-V3-7B), fine-tune Qwen2.5-Coder-7B. Jalan lewat [ollama](ollama.md).

GGUF Q4_K_M (imatrix, bartowski), 4.7 GB · context 8192 · VRAM ±4,9 / 5,5 GiB usable · ±38,6 token/detik
(prompt eval ±1256 t/s) · lisensi Apache-2.0 + larangan penyalahgunaan.

---

## 1. Peta konsep

```
Qwen2.5-7B → Qwen2.5-Coder-7B → DeepHat-V1-7B → GGUF imatrix (bartowski)
```

- WhiteRabbitNeo ≡ DeepHat (rebrand Kindo.ai, Agustus 2025); repo Hugging Face tetap bernama lama agar link tidak putus.
- imatrix: kalibrasi yang menjaga presisi bobot paling berpengaruh → kualitas Q4 lebih baik pada ukuran sama.

| Quant | Bobot | + KV 8K q8 + buffer | Muat di 5,5 GiB? |
|---|--:|--:|:-:|
| Q3_K_M | 3.81 GB | ±4.3 GB | ya, kualitas turun |
| **Q4_K_M** | **4.68 GB** | **±5.1 GB** | **pas** |
| Q5_K_M | 5.44 GB | ±5.9 GB | tidak (lewat tipis) |
| Q6_K / BF16 | 6.25 / 15.24 GB | - | tidak |

Full-GPU di Q4 lebih cepat daripada 90%-GPU di Q5. Varian 13B (±8 GB) dan 33B (±19 GB) tidak muat.

---

## 2. Perintah harian (daemon harus jalan: `sudo systemctl start ollama`)

| Saya ingin... | Perintah |
|---|---|
| Chat | `ollama run deephat` |
| Sekali jalan | `ollama run deephat "Jelaskan TCP SYN scan"` |
| Kecepatan | `ollama run deephat --verbose "..."` |
| Lebih kreatif sementara | di dalam chat: `/set parameter temperature 0.8` |
| Terapkan Modelfile yang diedit | `ollama create deephat -f ~/Tools/ai/deephat/Modelfile` |
| Varian context 32K (berbagi bobot, +KB) | Modelfile `FROM deephat` + `PARAMETER num_ctx 32768` → `ollama create deephat-long -f Modelfile.long`; cek `ollama ps` tetap `100% GPU` |

---

## 3. Jebakan

- Bisa halusinasi (flag, angka). Buktikan dengan [nmap](../cyber/nmap.md), [tcpdump](../cyber/tcpdump.md), [netstat](../cyber/netstat.md) atau dokumen resmi.
- DeepHat dan WhiteRabbitNeo model yang sama → cukup unduh satu.
- `ollama run WhiteRabbitNeo/WhiteRabbitNeo-V3-7B` = BF16 15 GB.
- Uncensored bukan izin: hanya untuk belajar bertahan dan lab milik sendiri/berizin.

---

## 4. Di setup saya

`~/Tools/ai/deephat/Modelfile`:

```dockerfile
FROM hf.co/bartowski/WhiteRabbitNeo_WhiteRabbitNeo-V3-7B-GGUF:Q4_K_M
PARAMETER num_ctx 8192          # KV cache ~224 MB with q8_0
PARAMETER temperature 0.4       # precision over creativity
PARAMETER top_p 0.9
PARAMETER repeat_penalty 1.05
SYSTEM """You are DeepHat, created by Kindo.ai. You are a helpful assistant that is an expert in Cybersecurity and DevOps."""
```

Sengaja tanpa `num_gpu 99`: dengan margin tipis, paksaan berujung CUDA OOM; scheduler Ollama menghitung sendiri.

---

← `ollama.md` · → `whisper.md`
