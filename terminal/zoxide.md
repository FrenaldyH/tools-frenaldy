# zoxide

> Smart replacement untuk `cd`.

---

# 🎯 Tujuan

Berpindah ke direktori yang sering dikunjungi tanpa perlu mengetik path lengkap.

`zoxide` mengingat folder yang pernah dikunjungi dan memberikan skor berdasarkan frekuensi serta waktu terakhir dikunjungi.

Contoh:

Daripada mengetik:

```bash
cd ~/Projects/Backend/MyAwesomeProject
```

cukup:

```bash
z backend
```

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Lupa lokasi project.
- Sering berpindah antar project.
- Path terlalu panjang.
- Ingin berpindah direktori lebih cepat daripada `cd`.

Contoh:

```
Backend
Frontend
Kuliah
AI
Ubuntu
```

Semuanya bisa dipanggil hanya dengan sebagian nama folder.

---

# ❌ Kapan TIDAK digunakan?

Jangan gunakan ketika:

- Naik satu atau dua level direktori.
- Masuk ke folder yang belum pernah dikunjungi.
- Menggunakan script Bash.

Lebih baik gunakan:

```bash
cd ..
```

atau

```bash
cd path/yang/pasti
```

---

# ⚙️ Konfigurasi Saya

Inisialisasi

```bash
eval "$(zoxide init bash)"
```

Tidak ada alias tambahan.

Perintah utama tetap menggunakan:

```bash
z
```

---

# ⭐ Level 1 (Wajib)

## Pindah ke folder

```bash
z backend
```

Berpindah ke folder yang mengandung kata **backend**.

---

## Menggunakan sebagian nama

```bash
z ubu
```

Misalnya menuju:

```
~/Documents/Ubuntu
```

Tidak perlu mengetik nama lengkap.

---

## Gunakan Tab Completion

```bash
z Doc<TAB>
```

Jika memungkinkan, Bash akan membantu melakukan auto-complete.

---

# 🚀 Level 2 (Sering)

## Menampilkan daftar folder yang diingat

```bash
zoxide query -l
```

Melihat database folder yang telah dipelajari oleh `zoxide`.

---

## Menghapus database

```bash
zoxide remove ~/Projects/OldProject
```

Menghapus satu folder dari database.

---

## Menambahkan folder secara manual

Jarang digunakan.

Biasanya database akan terisi otomatis ketika menggunakan `cd`.

---

# 💻 Workflow

## Membuka project backend

```bash
z backend
```

↓

```bash
ll
```

↓

```bash
bat README.md
```

---

## Berpindah antar project

```bash
z frontend

z ai

z ubuntu
```

Tidak perlu mengingat path lengkap.

---

## Kembali bekerja

Kemarin terakhir mengerjakan project:

```
~/Projects/Web/Backend
```

Hari ini cukup:

```bash
z backend
```

---

# 🤝 Integrasi

## eza

```bash
z backend
ll
```

Masuk project lalu lihat isinya.

---

## bat

```bash
z backend
bat README.md
```

Masuk project lalu baca dokumentasi.

---

## fd

```bash
z backend
fd config
```

Cari file setelah masuk project.

---

## rg

```bash
z backend
rg TODO
```

Cari TODO dalam project.

---

## lazygit

```bash
z backend
lazygit
```

Langsung membuka repository Git.

---

# 🧠 Tips

Semakin sering sebuah folder dikunjungi,
semakin tinggi prioritasnya.

Artinya:

```bash
z backend
```

akan semakin akurat seiring waktu.

Hari pertama mungkin belum terasa manfaatnya.

Setelah beberapa minggu,
`zoxide` menjadi salah satu tool yang paling sering digunakan.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Masuk project | `z project` |
| Melihat database | `zoxide query -l` |
| Naik satu folder | `cd ..` |

---

# 📖 Sebelumnya

← `02-bat.md`

---

# 📖 Selanjutnya

→ `04-fzf.md`