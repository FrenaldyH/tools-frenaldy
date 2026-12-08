# fd

> Pengganti `find`: cari **nama** file/folder, cepat, otomatis menghormati `.gitignore`.

Di Ubuntu nama programnya `fdfind`; di setup saya dialias `fd`. Secara default melewati file tersembunyi,
`.git/`, dan yang ada di `.gitignore` (mis. `node_modules/`).

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Cari nama (sebagian, tidak peka huruf) | `fd readme` |
| Hanya file / hanya folder | `fd -t f` / `fd -t d` |
| Di folder tertentu | `fd config ~/Workspace` |
| Berdasarkan ekstensi | `fd -e md` |
| Pola regex | `fd '\.cpp$'` |
| Termasuk tersembunyi / yang di-ignore | `fd -H` / `fd -I` |
| Jalankan perintah per hasil | `fd -e wav -x ffprobe {}` |

---

## 2. Jebakan

- Mencari **isi** file → itu `rg`, bukan `fd`.
- File tidak ketemu padahal ada → mungkin tersembunyi atau di-ignore: coba `fd -HI nama`.

---

## 3. Di setup saya

```bash
alias fd='fdfind'
export FZF_DEFAULT_COMMAND='fdfind'    # fzf memakai fd sebagai sumber daftar
```

---

← `fzf.md` · → `ripgrep.md`
