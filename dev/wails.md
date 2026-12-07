# wails

> CLI untuk membangun aplikasi desktop dari **Go (backend) + web (frontend)**, dibungkus jadi binary native. Yang didokumentasikan di sini: **workflow CLI**-nya, bukan API library-nya.

---

# 🎯 Tujuan

Membuat aplikasi desktop lintas-platform dengan logika di **Go** dan tampilan di
**HTML/CSS/JS** (React/Vue/dll), lalu di-*build* jadi satu binary native yang
memakai WebView sistem — tanpa membundel browser penuh (beda dari Electron).

---

# 🤔 Kapan saya menggunakannya?

- Membuat app desktop dengan frontend web tapi backend Go yang ringan & cepat.
- Ingin binary kecil (pakai WebView OS), bukan aplikasi berat ala Electron.

---

# ❌ Kapan TIDAK digunakan?

- Aplikasi web murni (jalan di browser) → tak perlu wails.
- Butuh API OS sangat spesifik yang tak terekspos wails → framework native.

---

# 🧠 Mental Model

```
   Go (backend/logika) ──┐
                          ├─ wails build ─► binary native + WebView OS
   Web (HTML/JS frontend)─┘
```

- **wails** = **CLI global** (di `~/go/bin`), Anda ketik `wails init/dev/build`.
- Frontend (React dll) & library Go = **dependensi proyek**, bukan tool global —
  itu sebabnya yang masuk `~/Tools` hanya **CLI**-nya. (Lihat prinsip di [node](node.md).)

---

# ⚙️ Konfigurasi Saya

wails **v2.13.0**, dipasang via `go install` → tinggal di `~/go/bin` (folder itu
sudah di `PATH`, lihat [go](go.md)).

**Alias saya** di `.bashrc` — perhatikan flag `-tags webkit2_41`:

```bash
alias wdev='wails dev -tags webkit2_41'
alias wbuild='wails build -tags webkit2_41'
```

**Kenapa `-tags webkit2_41`?** Di distro baru (Ubuntu modern), library WebView-nya
**WebKit2GTK 4.1**, bukan 4.0 yang jadi default lama wails. Tanpa tag ini, build
gagal karena mencari `webkit2gtk-4.0`. Tag `webkit2_41` menyuruh wails memakai 4.1.

---

# ⭐ Level 1 (Wajib)

```bash
wails doctor              # cek dependensi sistem lengkap/tidak
wails init -n appku -t react   # proyek baru (template react)
wails dev -tags webkit2_41     # mode dev: hot-reload  (= alias `wdev`)
wails build -tags webkit2_41   # build binary produksi (= alias `wbuild`)
```

---

# 🚀 Level 2 (Sering)

## Build untuk platform tertentu

```bash
wails build -tags webkit2_41 -platform linux/amd64
```

## Cek masalah dependensi

```bash
wails doctor
```

Jalankan ini **pertama** kalau `dev`/`build` error — ia memberi tahu library
sistem apa yang kurang.

---

# 💻 Workflow

`wails doctor` (pastikan siap) → `wails init` → koding (Go + frontend)
→ `wdev` untuk uji dengan hot-reload → `wbuild` untuk binary final.

---

# 🤝 Integrasi

## go

wails **memakai toolchain Go** untuk kompilasi backend. Paham [go](go.md)
(`go build`, module, `~/go/bin`) membuat wails jelas.

## node

Frontend wails dikelola lewat [node](node.md)/npm — dependensi web (React dll)
masuk `node_modules` proyek, bukan tool global.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

`wails dev`/`build` tanpa `-tags webkit2_41` di Ubuntu baru → error webkit2gtk-4.0.

Selalu sertakan tag (atau pakai alias `wdev`/`wbuild` yang sudah memuatnya).

## Salah

Langsung build saat error, tanpa `wails doctor`.

`wails doctor` menunjuk dependensi yang kurang — cek itu dulu.

---

# 🎨 Filosofi Saya

wails = performa & binary kecil ala Go, dengan kenyamanan UI web. Saya
dokumentasikan **CLI**-nya saja (yang saya ketik lintas-proyek); detail
framework/library-nya milik masing-masing proyek, bukan catatan global.

---

# 🧠 Tips

Simpan flag `-tags webkit2_41` di alias (`wdev`/`wbuild`) supaya tak pernah lupa.
Dan `wails doctor` adalah teman pertama saat ada error build.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Cek dependensi | `wails doctor` |
| Proyek baru | `wails init -n <nama> -t react` |
| Mode dev (hot-reload) | `wails dev -tags webkit2_41` (`wdev`) |
| Build produksi | `wails build -tags webkit2_41` (`wbuild`) |
| Build platform tertentu | `wails build -tags webkit2_41 -platform linux/amd64` |

---

# 📖 Sebelumnya

← `python.md`

---

# 📖 Selanjutnya

→ `code.md`
