# eza

> Modern replacement untuk `ls`.

---

# 🎯 Tujuan

Melihat isi direktori dengan output yang lebih informatif,
lebih mudah dibaca, dan memiliki icon serta integrasi Git.

Pada komputer ini, perintah `ls` sebenarnya sudah diarahkan
ke `eza` melalui alias.

---

# 🤔 Kapan saya menggunakannya?

Setiap kali ingin melihat isi folder.

Contoh:

- Baru masuk ke project
- Melihat struktur folder
- Mengecek ukuran file
- Melihat status Git

---

# ❌ Kapan TIDAK digunakan?

Jika membutuhkan output POSIX yang benar-benar identik dengan
`ls` (misalnya pada script lama).

---

# ⚙️ Konfigurasi Saya

Alias yang digunakan pada komputer ini

```bash
alias ls='eza --icons'
alias ll='eza -lah --icons --git'
alias la='eza -a --icons'
alias tree='eza --tree --icons'
```

---

# ⭐ Level 1 (Wajib)

## ls

```bash
ls
```

Melihat isi folder.

Karena sudah dialias ke eza, output akan memiliki icon.

---

## ll

```bash
ll
```

Menampilkan

- permission
- owner
- ukuran
- tanggal
- status Git

Perintah yang paling sering digunakan.

---

## la

```bash
la
```

Menampilkan termasuk hidden file.

Misalnya

```text
.git
.gitignore
.vscode
```

---

## tree

```bash
tree
```

Melihat struktur folder.

Contoh

```
src/
├── main.cpp
├── utils.cpp
└── math.cpp
```

---

# 🚀 Level 2 (Sering)

## Hanya folder

```bash
eza -D
```

---

## Urut berdasarkan ukuran

```bash
eza --sort=size
```

---

## Urut berdasarkan waktu

```bash
eza --sort=modified
```

---

# 💻 Workflow

## Baru membuka project

```bash
cd project
ll
```

↓

Lihat file.

---

## Ingin melihat struktur project

```bash
tree
```

---

## Ingin melihat hidden file

```bash
la
```

---

# 🤝 Integrasi

eza

↓

fd

↓

fzf

↓

bat

Contoh

```bash
fd README | fzf
```

Pilih README.

```bash
bat README.md
```

Lihat isi file.

---

# 🧠 Tips

`ll` akan menjadi command yang paling sering digunakan.

Biasakan memakai `ll`
daripada `ls -lah`.

Lebih pendek dan lebih mudah dibaca.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|---------------|----------|
| Lihat folder | ls |
| Detail folder | ll |
| Hidden file | la |
| Struktur folder | tree |

---

# 🔗 Selanjutnya

Setelah mengetahui isi folder,

pelajari

➡ bat

untuk melihat isi file.