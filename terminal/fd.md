# fd

> Modern replacement untuk `find`.

---

# 🎯 Tujuan

Mencari **nama file** atau **nama folder** dengan cepat.

`fd` dirancang agar lebih sederhana daripada `find`.

Secara default:

- Lebih cepat
- Output lebih bersih
- Menghormati `.gitignore`
- Tidak masuk ke `.git`, `node_modules`, dan direktori yang tidak relevan

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Lupa nama file
- Lupa lokasi file
- Ingin mencari folder
- Ingin memberi daftar file ke `fzf`

Contoh:

> "README ada di mana ya?"

↓

```bash
fd README
```

---

# ❌ Kapan TIDAK digunakan?

Jangan gunakan ketika:

- Mencari isi file
- Membaca file
- Memilih file

Gunakan tool yang sesuai.

| Tujuan | Tool |
|---------|------|
| Cari nama file | `fd` |
| Cari isi file | `rg` |
| Membaca file | `bat` |
| Memilih hasil | `fzf` |

---

# 🧠 Mental Model

Bayangkan project seperti ini.

```
Project
├── README.md
├── main.cpp
├── config.json
└── src/
    └── utils.cpp
```

`fd` menjawab pertanyaan:

> "File **bernama** apa yang saya cari?"

Bukan:

> "Isi file apa yang saya cari?"

Kalau tahu isi file:

Gunakan `rg`.

---

# ⚙️ Konfigurasi Saya

Ubuntu menggunakan executable:

```bash
fdfind
```

Agar sama seperti dokumentasi resmi, dibuat alias:

```bash
alias fd='fdfind'
```

Konfigurasi `fzf`

```bash
export FZF_DEFAULT_COMMAND='fdfind'
export FZF_CTRL_T_COMMAND='fdfind'
```

---

# ⭐ Level 1 (Wajib)

## Cari file

```bash
fd README
```

Output

```
README.md
```

---

## Cari berdasarkan sebagian nama

```bash
fd config
```

Output

```
config.json
```

---

## Hanya file

```bash
fd -t f
```

---

## Hanya folder

```bash
fd -t d
```

---

## Cari pada folder tertentu

```bash
fd config ~/Projects
```

---

# 🚀 Level 2 (Sering)

## Sertakan hidden file

```bash
fd -H
```

---

## Menggunakan regex

Cari semua file C++

```bash
fd '\.cpp$'
```

---

## Abaikan .gitignore

```bash
fd -I
```

Jarang digunakan.

---

# 💻 Workflow

## Saya lupa nama README

```bash
fd README
```

---

## Saya lupa lokasi file konfigurasi

```bash
fd config
```

---

## Saya ingin memilih file

```bash
fd | fzf
```

---

## Saya ingin membuka README pertama

```bash
code "$(fd README | head -n1)"
```

---

# 🤝 Integrasi

## fzf

```bash
fd | fzf
```

Memilih file.

---

## bat

```bash
fd README

↓

bat README.md
```

---

## rg

```
Nama file?

↓

fd

Isi file?

↓

rg
```

---

## VS Code

```bash
code "$(fd README | head -n1)"
```

---

# 🧠 Tips

Gunakan pencarian sebagian nama.

Misalnya

```bash
fd read
```

lebih cepat daripada

```bash
fd README.md
```

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Cari file | `fd nama` |
| Cari folder | `fd -t d` |
| Cari file saja | `fd -t f` |
| Hidden file | `fd -H` |
| Pilih file | `fd \| fzf` |

---

# 📖 Sebelumnya

← `04-fzf.md`

---

# 📖 Selanjutnya

→ `06-ripgrep.md`