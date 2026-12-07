# git

> Version control: merekam riwayat perubahan kode sebagai rangkaian snapshot, agar bisa ditelusuri, dibandingkan, dan dikembalikan kapan saja.

---

# 🎯 Tujuan

Melacak setiap perubahan file dalam proyek sebagai **commit** (snapshot berlabel),
sehingga saya bisa melihat riwayat, kembali ke versi lama, dan bekerja paralel
lewat branch tanpa saling menimpa.

---

# 🤔 Kapan saya menggunakannya?

- Setiap proyek kode — sejak baris pertama (`git init`).
- Menyimpan titik aman sebelum eksperimen besar.
- Kolaborasi lewat remote (GitHub, dll).
- Menelusuri kapan & kenapa sebuah bug muncul (`git log`, `git blame`).

---

# ❌ Kapan TIDAK digunakan?

- Menyimpan file besar/biner yang sering berubah (video, dataset) → git membengkak; pakai Git LFS atau di luar repo.
- Menyimpan rahasia (password, `.env`) → jangan pernah di-commit.

---

# 🧠 Mental Model

```
   Working Dir ──git add──► Staging ──git commit──► Repository (riwayat)
   (edit file)             (siap simpan)           (snapshot permanen)
```

Tiga area yang wajib dipahami:
- **Working directory** — file yang sedang Anda edit.
- **Staging area** — "keranjang" berisi perubahan yang akan masuk commit berikutnya.
- **Repository** — riwayat commit permanen.

Analogi: **staging** itu seperti menata barang di keranjang belanja sebelum
bayar (`commit`). Anda pilih *apa* yang masuk, tak harus semua sekaligus.

---

# ⚙️ Konfigurasi Saya

Sekali di awal (identitas untuk tiap commit):

```bash
git config --global user.name "Nama"
git config --global user.email "email@contoh.com"
git config --list          # cek konfigurasi aktif
```

---

# ⭐ Level 1 (Wajib)

```bash
git init                   # mulai repo baru di folder ini
git clone <url>            # salin repo yang sudah ada
git status                 # apa yang berubah / ter-stage?
git add <file>             # masukkan ke staging (git add . = semua)
git commit -m "pesan"      # simpan snapshot
git log --oneline          # lihat riwayat ringkas
```

---

# 🚀 Level 2 (Sering)

## Branch (jalur kerja paralel)

```bash
git switch -c fitur-baru   # buat & pindah ke branch baru
git switch main            # kembali ke main
git merge fitur-baru       # gabungkan branch ke branch aktif
```

## Remote (sinkron ke GitHub dll)

```bash
git remote -v              # lihat remote
git push                   # kirim commit ke remote
git pull                   # tarik perubahan terbaru
```

## Melihat & membatalkan

```bash
git diff                   # perubahan yang belum di-stage
git restore <file>         # buang perubahan file (belum di-commit)
git stash                  # simpan sementara perubahan, bersihkan working dir
git stash pop              # kembalikan stash
```

---

# 💻 Workflow

Edit kode → `git status` → `git add` yang relevan → `git commit -m "..."`
→ (kalau ada remote) `git push`. Sebelum fitur berisiko: `git switch -c`.

---

# 🤝 Integrasi

## lazygit

[lazygit](../terminal/lazygit.md) = TUI di atas git — enak untuk stage/commit
interaktif. git CLI tetap fondasinya; lazygit mempercepat yang rutin.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

`git commit` tanpa `git add` dulu → perubahan tak masuk.

commit hanya menyimpan yang **sudah di-stage**. Cek `git status` sebelum commit.

## Salah

Meng-commit `node_modules/`, `.env`, atau file rahasia.

Pakai `.gitignore` untuk mengecualikannya sejak awal.

## Salah

`git push --force` ke branch bersama → menimpa kerja orang.

Hindari force di branch kolaborasi; kalau terpaksa, `--force-with-lease`.

---

# 🎨 Filosofi Saya

Commit **kecil & bermakna** > satu commit raksasa. Tiap commit sebaiknya satu
perubahan logis dengan pesan jelas — riwayat jadi cerita yang bisa dibaca,
bukan tumpukan "update" tanpa konteks.

---

# 🧠 Tips

Tulis pesan commit dalam bentuk perintah ("add login", "fix null check"), bukan
laporan ("added..."). Dan `git status` sesering mungkin — ia peta posisi Anda.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Mulai repo | `git init` |
| Salin repo | `git clone <url>` |
| Cek status | `git status` |
| Stage | `git add <file>` |
| Commit | `git commit -m "pesan"` |
| Riwayat | `git log --oneline` |
| Branch baru | `git switch -c <nama>` |
| Kirim/tarik | `git push` / `git pull` |
| Simpan sementara | `git stash` / `git stash pop` |

---

# 📖 Sebelumnya

← `README.md` (indeks)

---

# 📖 Selanjutnya

→ `go.md`
