# wails

> CLI untuk app desktop Go (backend) + web (frontend), dibungkus jadi binary native yang memakai WebView sistem (lebih ringan dari Electron).

Dipasang via `go install` → `~/go/bin`. Yang dicatat di sini hanya CLI-nya; library frontend/Go milik tiap proyek.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Cek dependensi sistem (pertama kali bila error) | `wails doctor` |
| Proyek baru | `wails init -n appku -t react` |
| Mode dev + hot reload | `wdev` (= `wails dev -tags webkit2_41`) |
| Build produksi | `wbuild` (= `wails build -tags webkit2_41`) |
| Build untuk platform tertentu | `wails build -tags webkit2_41 -platform linux/amd64` |

---

## 2. Jebakan

- Tanpa `-tags webkit2_41` → error mencari `webkit2gtk-4.0`; Ubuntu modern hanya punya WebKit2GTK **4.1**. Pakai alias.

---

## 3. Di setup saya

```bash
alias wdev='wails dev -tags webkit2_41'
alias wbuild='wails build -tags webkit2_41'
```

---

← `python.md` · → `code.md`
