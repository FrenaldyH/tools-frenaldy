# go

> Bahasa terkompilasi: satu binary tanpa runtime, dan satu CLI `go` untuk build, test, format, dependensi.

Go 1.26.8. `go install` menaruh binary di `~/go/bin` (sudah di `PATH`), itu sebabnya `wails` bisa dipanggil langsung.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Mulai module (`go.mod`) | `go mod init <nama>` |
| Jalankan cepat | `go run .` |
| Build binary | `go build -o bin/app .` |
| Tambah dependensi | `go get <paket>` |
| Rapikan `go.mod` sesuai import | `go mod tidy` |
| Test | `go test ./...` |
| Format / cek bug statis | `go fmt ./...` / `go vet ./...` |
| Pasang CLI global | `go install <paket>@latest` |
| Binary untuk OS lain | `GOOS=windows GOARCH=amd64 go build` |
| Binary statis kecil (Docker) | `CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o app .` |
| Lokasi GOPATH | `go env GOPATH` |

---

## 2. Jebakan

- `go get`/`go build` di luar module → `go mod init` dulu.
- Tool hasil `go install` "not found" → `~/go/bin` belum di `PATH`.
- Satu folder dengan beberapa `go.mod` (mis. `router/` dan `cli/` di Patih) = module terpisah; jalankan perintah dari folder masing-masing.

---

## 3. Di proyek saya

| Proyek | Pakai |
|---|---|
| Patih (`topik2/patih`) | router Go + Gin, CLI pustaka standar, build multi-stage di [docker](../devops/docker.md) |
| wails | backend app desktop ([wails](../dev/wails.md)) |

---

← `README.md` (indeks) · → `node.md`
