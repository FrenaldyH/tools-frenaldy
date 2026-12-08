# speedtest

> CLI resmi Ookla: ukur download, upload, dan ping ke server uji terdekat.

Speedtest by Ookla 1.2.0.84 lewat snap (`/snap/bin/speedtest`). Jalan pertama kali meminta persetujuan lisensi.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Uji cepat | `speedtest` |
| Daftar server terdekat | `speedtest -L` |
| Uji ke server tertentu | `speedtest -s <id>` |
| Lewat interface tertentu | `speedtest -I wlp8s0` |
| JSON untuk skrip | `speedtest --format=json \| jq '{down: .download.bandwidth, up: .upload.bandwidth, ping: .ping.latency}'` |

Bandwidth di JSON dalam byte/detik; bagi 125000 untuk Mbps.

---

## 2. Jebakan

- Satu server jelek ≠ internet jelek → uji 2–3 server (`-L` lalu `-s`).
- Ada unduhan/streaming berjalan → hasil bias; uji saat jaringan idle.
- Menjawab "seberapa cepat", bukan "apa yang salah" → untuk itu [tcpdump](tcpdump.md).

---

← `evillimiter.md` · → `README.md` (indeks)
