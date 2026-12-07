# go

> Bahasa terkompilasi dari Google — cepat, statically-typed, dengan toolchain lengkap dalam satu perintah `go`. Dasar dari framework `wails` yang saya pakai.

---

# 🎯 Tujuan

Menulis program yang **dikompilasi jadi satu binary** tanpa dependensi runtime —
cepat dijalankan, mudah didistribusikan. Toolchain-nya (build, test, format,
dependency) semua lewat satu CLI: `go`.

---

# 🤔 Kapan saya menggunakannya?

- Membuat CLI/tool/backend yang butuh performa & binary tunggal.
- Proyek desktop lewat [wails](wails.md) (Go + web frontend).
- Belajar konkurensi (goroutine) & tipe statis.

---

# ❌ Kapan TIDAK digunakan?

- Skrip sekali-pakai super pendek → shell/python lebih cepat ditulis.
- Butuh ekosistem library sangat spesifik yang hanya ada di bahasa lain.

---

# 🧠 Mental Model

```
   kode .go ──go build──► binary tunggal (jalan tanpa runtime)
              go run   ──► kompilasi + jalankan langsung (sekali pakai)
```

- **Module** (`go.mod`) = manifest proyek + daftar dependensi (mirip `package.json`).
- **`go install`** menaruh binary ke **`~/go/bin`** — makanya folder itu harus di `PATH`.

Analogi: `go run` = masak & langsung makan; `go build` = masak lalu **bungkus**
jadi bekal (binary) yang bisa dibawa ke mana saja.

---

# ⚙️ Konfigurasi Saya

Go **1.26.0** terpasang. Binary hasil `go install` masuk `~/go/bin`, dan folder
itu sudah ada di `PATH` (lewat `.bashrc`) — itulah kenapa `wails` (dipasang via
`go install`) bisa dipanggil langsung.

```bash
go version        # cek versi
go env GOPATH     # biasanya ~/go
```

---

# ⭐ Level 1 (Wajib)

```bash
go run main.go            # kompilasi + jalankan (sekali pakai)
go build                  # hasilkan binary di folder ini
go mod init <nama>        # mulai module baru (bikin go.mod)
go get <paket>            # tambah dependensi
go test ./...             # jalankan semua test
```

---

# 🚀 Level 2 (Sering)

## Pasang tool global (binary → ~/go/bin)

```bash
go install <paket>@latest
```

## Rapikan kode & dependensi

```bash
go fmt ./...              # format otomatis (standar Go)
go vet ./...              # deteksi bug umum secara statis
go mod tidy               # sinkronkan go.mod dgn import nyata
```

## Cross-compile (binary untuk OS/arch lain)

```bash
GOOS=windows GOARCH=amd64 go build      # hasilkan .exe dari Linux
```

Kenapa bisa? Toolchain Go mendukung banyak target bawaan — cukup set `GOOS`/`GOARCH`.

---

# 💻 Workflow

`go mod init` → tulis kode → `go run` untuk uji cepat → `go build` untuk binary
final → `go fmt`/`go vet` sebelum commit.

---

# 🤝 Integrasi

## wails

`wails` adalah CLI Go (dipasang via `go install`, tinggal di `~/go/bin`) untuk
membangun app desktop. Ia **memakai** toolchain Go — jadi memahami `go build`,
module, dan `~/go/bin` membuat wails lebih masuk akal.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menjalankan `go get`/`go build` tanpa `go mod init` dulu.

Go modern butuh module. Mulai selalu dengan `go mod init <nama>`.

## Salah

`go install` sebuah tool tapi command-nya "not found".

Pastikan `~/go/bin` ada di `PATH` (di sistem ini sudah).

---

# 🎨 Filosofi Saya

Kekuatan Go = **kesederhanaan & satu binary**. Saya manfaatkan `go fmt` (tak ada
debat gaya — satu format resmi) dan distribusi binary tunggal yang mudah dibawa.

---

# 🧠 Tips

Biasakan `go fmt` + `go vet` sebelum commit — gratis, dan mencegah bug/gaya
berantakan. Untuk uji cepat pakai `go run`; simpan `go build` untuk rilis.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Jalankan cepat | `go run main.go` |
| Build binary | `go build` |
| Mulai module | `go mod init <nama>` |
| Tambah dependensi | `go get <paket>` |
| Test | `go test ./...` |
| Pasang tool global | `go install <paket>@latest` |
| Format + cek | `go fmt ./...` / `go vet ./...` |
| Rapikan deps | `go mod tidy` |

---

# 📖 Sebelumnya

← `git.md`

---

# 📖 Selanjutnya

→ `node.md`
