# python

> Bahasa interpreted serbaguna — cepat ditulis, ekosistem paket raksasa. Di Ubuntu modern, instalasi paket wajib lewat venv (PEP 668).

---

# 🎯 Tujuan

Menulis & menjalankan skrip/aplikasi Python, dan mengelola paket pihak ketiga
lewat `pip` — dengan **isolasi venv** agar tak mengotori Python sistem.

---

# 🤔 Kapan saya menggunakannya?

- Skrip otomasi, pengolahan data, glue code.
- Menjalankan tool Python (mis. evillimiter) di lingkungan terisolasi.
- Prototyping cepat & belajar konsep pemrograman.

---

# ❌ Kapan TIDAK digunakan?

- Butuh performa tinggi / binary tunggal → Go.
- Perintah shell sederhana → bash sudah cukup.

---

# 🧠 Mental Model

```
   python3 skrip.py ──interpreter menjalankan baris demi baris
   venv ──"ruang terisolasi": pip di sini tak menyentuh Python sistem
```

- **Interpreter** = mesin yang menjalankan kode (tak dikompilasi jadi binary).
- **venv** = kotak berisi Python + pip **sendiri**, terpisah dari sistem.

Analogi: venv itu **kotak pasir** — paket yang Anda pasang di dalamnya tak bocor
ke OS. Buang kotaknya (`rm -rf`), sistem tetap bersih.

---

# ⚙️ Konfigurasi Saya

Python **3.14.4** + pip **25.1.1** (dari sistem).

> ⚠️ **PEP 668:** Ubuntu modern **memblokir** `sudo pip install` (error
> `externally-managed-environment`) untuk melindungi Python OS. Jadi paket
> **selalu** dipasang di **venv**, bukan sistem. (Pengalaman nyata: lihat
> [evillimiter](../cyber/evillimiter.md) yang dipasang lewat venv.)

---

# ⭐ Level 1 (Wajib)

```bash
python3 skrip.py           # jalankan skrip
python3                    # REPL interaktif (keluar: exit())
python3 -m <modul>         # jalankan modul (mis. python3 -m http.server)
```

---

# 🚀 Level 2 (Sering)

## venv — lingkungan terisolasi (cara benar pasang paket)

```bash
python3 -m venv .venv               # buat venv di folder .venv
source .venv/bin/activate           # aktifkan (prompt berubah jadi (.venv))
pip install <paket>                 # pasang DI DALAM venv (tanpa sudo)
deactivate                          # keluar dari venv
```

Alternatif tanpa activate — panggil pip venv langsung:

```bash
.venv/bin/pip install <paket>
.venv/bin/python skrip.py
```

## pipx — untuk aplikasi CLI Python global

```bash
pipx install <cli>          # tiap CLI dapat venv sendiri, tapi command global
```

## Simpan/pulihkan dependensi

```bash
pip freeze > requirements.txt       # catat versi paket
pip install -r requirements.txt     # pasang ulang dari catatan
```

## pip — kelola paket dalam venv

```bash
pip list                    # paket terpasang di venv aktif
pip show <paket>            # versi & lokasi satu paket
pip install <paket>==1.2.3  # kunci versi spesifik
pip install --upgrade <paket>
pip uninstall <paket>
pip install --upgrade pip   # pip sendiri juga perlu di-upgrade sesekali
```

---

# 💻 Workflow

`python3 -m venv .venv` → `source .venv/bin/activate` → `pip install ...`
→ tulis & jalankan skrip → `deactivate` saat selesai. Jangan pernah `sudo pip`.

---

# 🤝 Integrasi

## venv & tool Python (mis. evillimiter)

Pola yang sama dipakai untuk memasang tool Python apa pun: venv terisolasi →
`pip install` di dalamnya → jalankan lewat path venv. Menjaga sistem bersih &
mudah dibuang.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

`sudo pip install <paket>` → error `externally-managed-environment` (PEP 668).

Pakai venv. Jangan `--break-system-packages` kecuali benar-benar terpaksa.

## Salah

Lupa `activate` lalu heran paket "tak ada".

Paket ada di venv; aktifkan dulu, atau panggil `.venv/bin/python` langsung.

## Salah

Meng-commit folder `.venv/` ke git.

Masukkan ke `.gitignore`; cukup commit `requirements.txt`.

## Salah

Bikin dua venv sekaligus (mis. `.venv/` dan `venv/`) di proyek yang sama "buat
jaga-jaga". Keduanya identik → sumber kebingungan, bukan cadangan yang berguna.

Satu proyek, satu venv. Kalau butuh env baru, hapus yang lama dulu.

## Salah

Editor (VSCode/Pylance) menandai `import` **dan bahkan builtin seperti
`print`** sebagai "not defined", padahal `pip install` & run dari terminal
normal.

Ini bukan masalah paket — Pylance gagal resolve interpreter (path venv tak
dipin, atau ada extension yang rebutan pilih interpreter, mis.
`ms-python.vscode-python-envs` vs `ms-python.python`). Pin manual lewat
`.vscode/settings.json`:

```json
{ "python.defaultInterpreterPath": "${workspaceFolder}/.venv/bin/python" }
```

Lalu **Python: Restart Language Server**.

---

# 🎨 Filosofi Saya

Satu proyek, satu venv. Isolasi menjaga tiap proyek reproducible dan melindungi
Python sistem — persis alasan PEP 668 ada. Sistem bersih, eksperimen aman.

---

# 🧠 Tips

Konvensi nama `.venv` (dengan titik) umum dipakai & otomatis tersembunyi. Untuk
CLI yang dipakai lintas-proyek, pilih `pipx`, bukan venv manual.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Jalankan skrip | `python3 skrip.py` |
| REPL | `python3` |
| Jalankan modul | `python3 -m <modul>` |
| Buat venv | `python3 -m venv .venv` |
| Aktifkan venv | `source .venv/bin/activate` |
| Pasang paket | `pip install <paket>` (dalam venv) |
| CLI global | `pipx install <cli>` |
| Catat/pulihkan deps | `pip freeze > requirements.txt` / `pip install -r ...` |
| Lihat paket terpasang | `pip list` / `pip show <paket>` |
| Upgrade paket / pip sendiri | `pip install --upgrade <paket>` / `pip install --upgrade pip` |
| Copot paket | `pip uninstall <paket>` |

---

# 📖 Sebelumnya

← `node.md`

---

# 📖 Selanjutnya

→ `wails.md`
