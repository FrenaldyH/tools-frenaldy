# bat

> Pengganti `cat`: syntax highlighting, nomor baris, penanda perubahan git.

Di Ubuntu nama programnya `batcat`; di setup saya `bat` dan `cat` dialias ke sana.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Baca file | `bat README.md` |
| Dengan nomor baris saja | `bat --style=numbers main.cpp` |
| Tanpa pager (langsung cetak) | `bat --paging=never file` |
| Beberapa file | `bat a.cpp b.cpp` |
| Paksa bahasa highlight | `bat -l json data.txt` |
| Baris tertentu saja | `bat -r 10:20 file` |

---

## 2. Tombol pager (`less`)

Output panjang dibuka di `less` (muncul `(END)`):

| Tombol | Fungsi |
|---|---|
| `q` | keluar |
| `/teks` lalu `n` | cari, hasil berikutnya |
| `g` / `G` | awal / akhir file |
| `Space` / `b` | halaman berikut / sebelumnya |

---

## 3. Jebakan

- Output untuk di-pipe ke program lain: bat otomatis polos saat tidak ke terminal, tapi aman pakai `command cat`.
- Log raksasa → `less` langsung lebih ringan.

---

## 4. Di setup saya

```bash
alias bat='batcat'
alias cat='batcat'
```

Dipakai juga oleh perintah `tools` untuk menampilkan catatan ini.

---

← `eza.md` · → `zoxide.md`
