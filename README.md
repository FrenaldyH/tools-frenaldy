# Tools

> Catatan pribadi tentang tools/CLI yang saya pakai — bukan daftar semua yang terinstall, hanya yang sengaja saya pelajari dan dokumentasikan.

---

# 📂 Kategori

## [terminal/](terminal/) 🖥️

Tools seputar shell & terminal experience.

| Tool | Deskripsi |
|------|-----------|
| [eza](terminal/eza.md) | Modern replacement untuk `ls` |
| [bat](terminal/bat.md) | Modern replacement untuk `cat` |
| [zoxide](terminal/zoxide.md) | Smart `cd` |
| [fzf](terminal/fzf.md) | Fuzzy finder |
| [fd](terminal/fd.md) | Modern replacement untuk `find` |
| [ripgrep](terminal/ripgrep.md) | Pencarian teks super cepat |
| [lazygit](terminal/lazygit.md) | Git TUI |
| [starship](terminal/starship.md) | Prompt shell |
| [bash](terminal/bash.md) | Shell utama |
| [wezterm](terminal/wizterm.md) | Terminal emulator |
| [fastfetch](terminal/fastfetch.md) | Info sistem di terminal |
| [btop](terminal/btop.md) | Resource monitor interaktif |
| [intel-gpu-tools](terminal/intel-gpu-tools.md) | Monitor iGPU Intel |
| [curl](terminal/curl.md) | Klien HTTP dari terminal (ambil URL/API) |
| [jq](terminal/jq.md) | Pemroses JSON di terminal (pasangan curl) |
| [ffmpeg](terminal/ffmpeg.md) | Gabung/konversi video & audio (merge rekaman OBS, bab YouTube) |

## [cyber/](cyber/) 🛡️

Tools jaringan & security dasar.

| Tool | Deskripsi |
|------|-----------|
| [nmap](cyber/nmap.md) | Network scanner |
| [ncat](cyber/ncat.md) | Koneksi TCP/UDP/SSL (suite nmap) |
| [netcat](cyber/netcat.md) | Koneksi TCP/UDP klasik (`nc`) |
| [tcpdump](cyber/tcpdump.md) | Packet sniffer |
| [netstat](cyber/netstat.md) | Port & koneksi lokal (net-tools) |
| [openvpn](cyber/openvpn.md) | Tunnel VPN terenkripsi (akses lab HTB/remote LAN) |
| [openvpn3](cyber/openvpn3.md) | Klien VPN generasi 3 (CLI, profil + sesi terpisah) untuk myITS VPN |
| [evillimiter](cyber/evillimiter.md) | Batasi/blokir bandwidth device di LAN via ARP (uji berizin) |
| [speedtest](cyber/speedtest.md) | Ukur kecepatan internet (download/upload/ping) |

## [desktop/](desktop/) 🖼️

Aplikasi GUI & desktop environment.

| Tool | Deskripsi |
|------|-----------|
| [variety](desktop/variety.md) | Wallpaper changer otomatis |
| [blanket](desktop/blanket.md) | Suara ambient untuk fokus |
| [vitals](desktop/vitals.md) | Sensor sistem di panel GNOME |
| [prime-gpu](desktop/prime-gpu.md) | Hybrid graphics: Intel ↔ RTX 4050 |
| [workspace-switching](desktop/workspace-switching.md) | Alt+Tab & dock: isolasi per workspace atau gabung |
| [protege](desktop/protege.md) | Editor ontologi OWL + reasoner & SPARQL (kuliah RSBP) |
| [blender](desktop/blender.md) | Modeling 3D, animasi & render (Eevee/Cycles), jalan dari tarball |

## [ai/](ai/) 🤖

LLM lokal & tooling inferensi.

| Tool | Deskripsi |
|------|-----------|
| [ollama](ai/ollama.md) | Menjalankan LLM lokal (mesin inferensi, GPU offloading) |
| [deephat](ai/deephat.md) | LLM cybersecurity lokal (eks-WhiteRabbitNeo) |
| [whisper](ai/whisper.md) | Suara → teks multibahasa via Speaches (container, API OpenAI) |

## [devops/](devops/) 🐳

Container, virtualisasi, & infrastruktur.

| Tool | Deskripsi |
|------|-----------|
| [docker](devops/docker.md) | Container + Compose: jalankan, kelola, debug, bersih-bersih |
| [vmware](devops/vmware.md) | VM penuh (OS/kernel sendiri) via VMware Workstation |

## [dev/](dev/) 💻

Bahasa pemrograman & tool pengembangan.

| Tool | Deskripsi |
|------|-----------|
| [git](dev/git.md) | Version control — riwayat kode via commit & branch |
| [go](dev/go.md) | Bahasa terkompilasi (dasar wails) |
| [node](dev/node.md) | Runtime JavaScript + ekosistem npm/pnpm |
| [python](dev/python.md) | Bahasa interpreted + venv (PEP 668) |
| [wails](dev/wails.md) | CLI app desktop Go + web frontend |
| [code](dev/code.md) | Editor VS Code — CLI & shortcut inti |

---

# 🧠 Cara Pakai Folder Ini

Setiap tool punya satu file `.md` dengan format yang sama:

- 🎯 Tujuan
- 🤔 Kapan digunakan / ❌ Kapan tidak
- 🧠 Mental Model
- ⭐ Level 1 (Wajib) / 🚀 Level 2 (Sering)
- 💻 Workflow & 🤝 Integrasi dengan tool lain
- ⚠️ Kesalahan yang sering terjadi
- 📌 Ringkasan command

Kategori baru ditambahkan hanya kalau ada tool yang benar-benar dipakai & dipelajari serius — bukan otomatis dari daftar yang terinstall.

---

# 🧭 Cara Browsing (perintah `tools`)

Koleksi ini dijelajahi lewat perintah `tools` (script di `~/.local/bin/tools`):

- `tools` atau `tools --help` — tampilkan semua tool, dikelompokkan per kategori.
- `tools <nama>` — buka cheat sheet satu tool (mis. `tools nmap`).

Daftar di `tools --help` **otomatis diurutkan abjad** — baik **kategorinya**
maupun **tool di dalam** tiap kategori. Jadi entri baru (atau bahkan kategori
baru) boleh ditambahkan di mana pun pada README ini — tampilannya tetap rapi
tanpa perlu menata manual.
