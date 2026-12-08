# ripgrep (rg)

> Cari **isi** file dengan sangat cepat; rekursif dan menghormati `.gitignore` secara default.

Tanpa konfigurasi. VS Code memakai ripgrep untuk `Ctrl+Shift+F`.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Cari teks di semua file | `rg calculateTax` |
| Tidak peka huruf besar/kecil | `rg -i error` |
| Di folder tertentu | `rg config ~/Workspace` |
| Hanya nama file yang cocok | `rg -l TODO` |
| Hitung per file | `rg -c TODO` |
| Hanya jenis file tertentu | `rg -t go TODO` / `rg -g '*.md' TODO` |
| Tampilkan konteks ±3 baris | `rg -C 3 panic` |
| Kata utuh / teks literal (bukan regex) | `rg -w id` / `rg -F 'a.b()'` |
| Termasuk tersembunyi & di-ignore | `rg -uu kata` |
| Pilih salah satu hasil | `rg TODO \| fzf` |

---

## 2. Jebakan

- Cari **nama** file/folder → `fd`, bukan rg (rg hanya melihat isi).
- Tidak ketemu di `node_modules/` atau `.env` → di-ignore; pakai `-uu`.
- Pola berisi `.`, `(`, `*` dianggap regex → pakai `-F` untuk teks apa adanya.

---

← `fd.md` · → `lazygit.md`
