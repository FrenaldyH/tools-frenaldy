# zoxide

> `cd` pintar: lompat ke folder yang sering dikunjungi cukup dengan sebagian namanya.

Peringkat folder = frekuensi × seberapa baru dikunjungi, jadi makin akurat seiring waktu.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Lompat ke folder | `z penelitian` |
| Beberapa kata kunci (lebih spesifik) | `z patih web` |
| Pilih interaktif bila banyak cocok | `zi patih` (butuh fzf) |
| Kembali ke folder sebelumnya | `z -` |
| Lihat database | `zoxide query -l` |
| Hapus folder dari database | `zoxide remove <path>` |

---

## 2. Jebakan

- Folder yang belum pernah dikunjungi tidak dikenal → `cd` sekali dulu.
- Di skrip pakai `cd path/pasti`; hasil `z` bergantung riwayat dan bisa berubah.
- Naik satu level tetap `cd ..`.

---

## 3. Di setup saya

```bash
eval "$(zoxide init bash)"    # di ~/.bashrc; perintahnya tetap z / zi
```

---

← `bat.md` · → `fzf.md`
