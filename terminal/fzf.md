# fzf

> Interactive fuzzy finder.

---

# 🎯 Tujuan

Memilih item secara interaktif menggunakan keyboard.

`fzf` **tidak mencari file**.

`fzf` **tidak mencari isi file**.

`fzf` hanya menerima daftar item, kemudian membiarkan kita memilihnya dengan cepat.

Contohnya:

```
README.md
main.cpp
config.json
notes.txt
```

Daftar tersebut dapat berasal dari:

- `fd`
- `rg`
- `history`
- `find`
- `git`
- atau command lainnya.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Daftar item terlalu banyak.
- Ingin mencari command yang pernah dijalankan.
- Ingin memilih file.
- Ingin memilih folder.
- Ingin memilih hasil pencarian.

Contoh:

Saya tahu ada ribuan file.

Saya tidak ingin scrolling.

Saya ingin mengetik beberapa huruf saja.

↓

Gunakan `fzf`.

---

# ❌ Kapan TIDAK digunakan?

Jangan gunakan untuk:

- mencari file
- mencari isi file
- membaca file

Gunakan tool yang sesuai.

| Tujuan | Tool |
|---------|------|
| Cari nama file | `fd` |
| Cari isi file | `rg` |
| Baca file | `bat` |
| Pilih hasil | `fzf` |

---

# ⚙️ Konfigurasi Saya

Inisialisasi

```bash
eval "$(fzf --bash)"
```

Menggunakan `fd` sebagai sumber data.

```bash
export FZF_DEFAULT_COMMAND='fdfind'
export FZF_CTRL_T_COMMAND='fdfind'
```

---

# ⭐ Level 1 (Wajib)

## Ctrl + R

Mencari command yang pernah dijalankan.

Tekan

```
Ctrl + R
```

Contoh

Cari

```
git
```

Semua command Git akan muncul.

---

## Ctrl + T

Memilih file.

Tekan

```
Ctrl + T
```

Kemudian ketik nama file.

Contoh

```
README
```

Pilih

↓

Enter

---

## Alt + C

Memilih direktori.

Tekan

```
Alt + C
```

Pilih folder.

Terminal langsung berpindah ke sana.

---

## Menggunakan fzf secara langsung

```bash
fd | fzf
```

Memilih satu file dari seluruh hasil `fd`.

---

# 🚀 Level 2 (Sering)

## Memilih folder

```bash
fd -t d | fzf
```

---

## Memilih file

```bash
fd -t f | fzf
```

---

## Memilih hasil ripgrep

```bash
rg TODO | fzf
```

---

## Memilih branch Git

```bash
git branch | fzf
```

---

# 💻 Workflow

## Saya lupa command Git

```
Ctrl + R
```

↓

Ketik

```
git
```

↓

Enter

---

## Saya lupa nama file

```bash
fd
```

↓

```bash
fzf
```

↓

Pilih file

---

## Saya mencari TODO

```bash
rg TODO
```

↓

```bash
fzf
```

↓

Pilih hasil

---

# 🤝 Integrasi

## fd

```bash
fd | fzf
```

Mencari file lalu memilihnya.

---

## rg

```bash
rg TODO | fzf
```

Mencari isi file lalu memilih hasil.

---

## zoxide

Nanti dapat digabungkan untuk memilih project.

---

## bat

Nanti digunakan sebagai preview file.

Saat handbook ini ditulis,
preview belum dikonfigurasi.

---

# 🧠 Tips

Cara berpikir yang benar:

```
fd

↓

menghasilkan daftar file

↓

fzf

↓

memilih satu file
```

atau

```
history

↓

menghasilkan daftar command

↓

fzf

↓

memilih command
```

Jangan berpikir bahwa `fzf` mencari sesuatu.

`fzf` hanya memilih.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Cari history | `Ctrl + R` |
| Pilih file | `Ctrl + T` |
| Pilih folder | `Alt + C` |
| Memilih hasil command | `... \| fzf` |

---

# 📖 Sebelumnya

← `03-zoxide.md`

---

# 📖 Selanjutnya

→ `05-fd.md`