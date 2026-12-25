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
| [wezterm](terminal/wezterm.md) | Terminal emulator |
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
| [tailscale](cyber/tailscale.md) | VPN mesh (WireGuard): akses SSH ke server dari mana saja tanpa buka port; cara mematikannya |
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
| [shortcut](desktop/shortcut.md) | Daftar shortcut keyboard GNOME: jendela, workspace, tiling, dock, layar, shortcut global app |
| [grid-overview](desktop/grid-overview.md) | Ekstensi buatan sendiri: grid rapi di tampilan `Super`, `Super+G` menata jendela asli |
| [kanagawa](desktop/kanagawa.md) | Tema tampilan: wallpaper lukisan Jepang, warna biru, dan cara menggantinya |
| [panel-pintas](desktop/panel-pintas.md) | Popup Google Calendar dan Tugas (Notion mini) di panel, buatan sendiri |
| [google-calendar](desktop/google-calendar.md) | Sinkron Google Calendar ke GNOME dan aplikasi webnya |
| [protege](desktop/protege.md) | Editor ontologi OWL + reasoner & SPARQL (kuliah RSBP) |
| [jaamsim](desktop/jaamsim.md) | Simulator kejadian diskrit (.jar, dijalankan dengan Java) untuk matkul Pemodelan & Simulasi |
| [staruml](desktop/staruml.md) | Pemodelan UML berbasis GUI, dari .deb lepas |
| [notion](desktop/notion.md) | Aplikasi catatan/dokumen Notion, terpasang via flatpak |

## [package-manager/](package-manager/) 📦

Pemasang & pencopot aplikasi: apt, snap, flatpak.

| Tool | Deskripsi |
|------|-----------|
| [apt](package-manager/apt.md) | Paket `.deb` Ubuntu: pasang, `purge`, repo pihak ketiga & kuncinya |
| [snap](package-manager/snap.md) | Aplikasi snap ber-sandbox: channel, snapshot, `--purge` |
| [flatpak](package-manager/flatpak.md) | Aplikasi flatpak ber-sandbox (mode user, remote Flathub) |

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

Tool pengembangan.

| Tool | Deskripsi |
|------|-----------|
| [git](dev/git.md) | Version control — riwayat kode via commit & branch |
| [wails](dev/wails.md) | CLI app desktop Go + web frontend |
| [code](dev/code.md) | Editor VS Code — CLI & shortcut inti |
| [peacock](dev/peacock.md) | Warna jendela VS Code per proyek, dan perintah `peacock-fix` agar tidak kembar |
| [gh](dev/gh.md) | GitHub CLI: PR, CI, repo dari terminal |
| [postman](dev/postman.md) | Klien API berbasis GUI (snap) |

## [bahasa/](bahasa/) 🔤

Bahasa pemrograman & runtime-nya.

| Tool | Deskripsi |
|------|-----------|
| [go](bahasa/go.md) | Bahasa terkompilasi (dasar wails) |
| [node](bahasa/node.md) | Runtime JavaScript + ekosistem npm/pnpm |
| [python](bahasa/python.md) | Bahasa interpreted + venv (PEP 668) |
| [swipl](bahasa/swipl.md) | SWI-Prolog via Docker: fakta, aturan, rekursi, tabling (FP RSBP) |
| [terpasang](bahasa/terpasang.md) | Inventaris semua bahasa di laptop + asal-usulnya |

## [data/](data/) 🗄️

Database: relasional & graf.

| Tool | Deskripsi |
|------|-----------|
| [mysql](data/mysql.md) | SQL di container untuk tugas Laravel PBKK |
| [neo4j](data/neo4j.md) | Database graf + Cypher, container & Desktop (FP RSBP) |
| [postgresql](data/postgresql.md) | SQL native di port 5432: peer vs sandi, psql, pg_dump |
| [pgadmin](data/pgadmin.md) | GUI untuk PostgreSQL (pgAdmin 4 Desktop) |

---

# 🧠 Cara Pakai Folder Ini

Setiap tool punya satu file `.md`, ringkas dan langsung ke perintah. Urutan bagian (lewati yang tidak relevan):

1. **Judul + satu kalimat**: apa ini. Baris berikutnya: versi/setup saya.
2. **Peta konsep**: diagram atau tabel kecil, hanya bila ada konsep yang sering bikin bingung.
3. **Perintah harian**: tabel "Saya ingin... | Perintah".
4. **Topik khusus**: bagian bernomor seperlunya (mis. Compose, filter, profil).
5. **Debug cepat**: tabel gejala → penyebab → solusi.
6. **Jebakan**: satu baris per jebakan.
7. **Di setup saya**: konfigurasi, alias, dipakai di proyek mana.
8. **Navigasi**: `← sebelumnya · → selanjutnya`.

Tanpa paragraf motivasi, "Filosofi", "Tips" generik, atau panah workflow. Analogi paling banyak satu kalimat, dan
hanya bila benar-benar membantu. Contoh acuan: [docker](devops/docker.md), [whisper](ai/whisper.md).

Kategori baru ditambahkan hanya kalau ada tool yang benar-benar dipakai & dipelajari serius — bukan otomatis dari daftar yang terinstall.

---

# 🧭 Cara Browsing (perintah `tools`)

Koleksi ini dijelajahi lewat perintah `tools` (script di `~/.local/bin/tools`):

- `tools` atau `tools --help` — tampilkan semua tool, dikelompokkan per kategori.
- `tools <nama>` — buka cheat sheet satu tool (mis. `tools nmap`).
- `tools` + spasi + `Tab` dua kali — lihat semua nama; `tools w` + `Tab` menyaring yang berawalan `w`. Aturannya di
  `~/.local/share/bash-completion/completions/tools`, dan namanya dibaca dari README ini.

Daftar di `tools --help` **otomatis diurutkan abjad** — baik **kategorinya**
maupun **tool di dalam** tiap kategori. Jadi entri baru (atau bahkan kategori
baru) boleh ditambahkan di mana pun pada README ini — tampilannya tetap rapi
tanpa perlu menata manual.
