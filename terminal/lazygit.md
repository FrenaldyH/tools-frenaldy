# lazygit

> Antarmuka terminal (TUI) untuk git: stage, commit, branch, push tanpa menghafal perintah.

Dipasang lewat `sudo apt install lazygit`, tanpa konfigurasi. Jalankan di dalam repo: `lazygit`.

---

## 1. Peta konsep

```
file diubah ──Space──► staging ──c──► commit ──P──► remote
```

---

## 2. Tombol harian

| Saya ingin... | Tombol |
|---|---|
| Stage / unstage file | `Space` |
| Stage semua | `a` |
| Commit | `c` |
| Push / pull | `P` / `p` |
| Pindah panel (Files, Branches, Commits) | `1`–`5` atau `Tab` |
| Checkout branch | panel Branches → `Space` |
| Buang perubahan file | `d` (hati-hati) |
| Bantuan semua tombol | `?` |
| Keluar | `q` |

Panel kanan selalu menampilkan diff file yang dipilih; baca dulu sebelum commit.

---

## 3. Jebakan

- Dijalankan di luar repo → ditolak; `cd` ke repo dulu.
- `d` membuang perubahan yang belum di-commit, tidak bisa dibatalkan.
- Di repo Penelitian, git dijalankan sendiri oleh saya (Claude dilarang); lazygit cocok untuk itu.

---

← `ripgrep.md` · → `starship.md`
