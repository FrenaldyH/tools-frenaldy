# eza

> Pengganti `ls`: ikon, status git, output lebih terbaca.

Di setup saya `ls` sudah dialias ke eza.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Isi folder | `ls` |
| Detail: izin, ukuran, tanggal, status git | `ll` |
| Termasuk file tersembunyi | `la` |
| Struktur folder | `tree` |
| Hanya folder | `eza -D` |
| Urut ukuran / waktu ubah | `eza --sort=size` / `eza --sort=modified` |
| Pohon dibatasi 2 level | `eza --tree -L 2` |

---

## 2. Jebakan

- Skrip lama yang butuh output `ls` POSIX persis → pakai `command ls` atau `/bin/ls`, bukan alias.

---

## 3. Di setup saya

```bash
alias ls='eza --icons'
alias ll='eza -lah --icons --git'
alias la='eza -a --icons'
alias tree='eza --tree --icons'
```

---

← `README.md` (indeks) · → `bat.md`
