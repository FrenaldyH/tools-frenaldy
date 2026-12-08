# fzf

> Pemilih interaktif: terima daftar apa pun, saring dengan ketikan, kembalikan yang dipilih.

fzf tidak mencari apa-apa; ia hanya **memilih** dari daftar yang dikirim kepadanya.

---

## 1. Peta konsep

| Butuh | Tool |
|---|---|
| Cari nama file | `fd` |
| Cari isi file | `rg` |
| Baca file | `bat` |
| Pilih dari hasil | `fzf` |

---

## 2. Shortcut shell

| Tombol | Fungsi |
|---|---|
| `Ctrl+R` | cari riwayat perintah |
| `Ctrl+T` | sisipkan path file ke baris perintah |
| `Alt+C` | pindah ke folder yang dipilih |

---

## 3. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Pilih file | `fd -t f \| fzf` |
| Pilih folder | `fd -t d \| fzf` |
| Pilih hasil pencarian isi | `rg TODO \| fzf` |
| Buka file pilihan di VS Code | `code "$(fd -t f \| fzf)"` |
| Pilih banyak (Tab untuk tandai) | `fd \| fzf -m` |
| Dengan preview isi | `fd -t f \| fzf --preview 'batcat --color=always {}'` |

Sintaks pencarian: `'kata` persis · `^awal` · `akhir$` · `!kecuali`.

---

## 4. Di setup saya

```bash
eval "$(fzf --bash)"
export FZF_DEFAULT_COMMAND='fdfind'
export FZF_CTRL_T_COMMAND='fdfind'
```

Preview dengan bat belum dipasang permanen.

---

← `zoxide.md` · → `fd.md`
