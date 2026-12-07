# lazygit

> Terminal UI untuk Git.

---

# 🎯 Tujuan

Mengelola repository Git dengan antarmuka interaktif langsung dari terminal.

`lazygit` bukan pengganti Git.

Ia hanyalah tampilan yang lebih nyaman untuk menjalankan perintah Git sehari-hari.

Dengan `lazygit` kita dapat:

- Melihat perubahan file
- Stage / Unstage file
- Commit
- Melihat riwayat commit
- Berpindah branch
- Merge
- Push
- Pull
- Resolve konflik

Tanpa harus mengingat banyak perintah Git.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Sedang bekerja di repository Git.
- Ingin membuat commit.
- Ingin melihat perubahan file.
- Ingin berpindah branch.
- Ingin melakukan push atau pull.

Biasanya workflow saya:

```bash
z project
```

↓

```bash
lazygit
```

---

# ❌ Kapan TIDAK digunakan?

Jangan gunakan ketika:

- Belum berada di repository Git.
- Hanya ingin membaca isi file.
- Mencari file.
- Menulis kode.

Gunakan tool lain sesuai kebutuhan.

---

# 🧠 Mental Model

Bayangkan repository Git memiliki tiga area:

```
Working Directory

↓

Staging Area

↓

Repository (Commit)
```

`lazygit` mempermudah perpindahan antar area tersebut.

```
Edit file

↓

Stage

↓

Commit

↓

Push
```

---

# ⚙️ Konfigurasi Saya

Instalasi:

```bash
sudo apt install lazygit
```

Menjalankan:

```bash
lazygit
```

Tidak ada konfigurasi tambahan saat ini.

---

# ⭐ Level 1 (Wajib)

## Membuka repository

```bash
lazygit
```

Harus dijalankan di dalam repository Git.

---

## Stage file

Pilih file.

Tekan:

```
Space
```

---

## Commit

Tekan:

```
c
```

Masukkan pesan commit.

Contoh:

```
Add login page
```

---

## Push

Tekan:

```
P
```

Mengirim commit ke remote repository.

---

## Pull

Tekan:

```
p
```

Mengambil perubahan terbaru dari remote.

---

## Keluar

Tekan:

```
q
```

---

# 🚀 Level 2 (Sering)

## Melihat commit

Pindah ke panel **Commits**.

Di sana dapat melihat seluruh riwayat commit.

---

## Berpindah branch

Masuk ke panel **Branches**.

Pilih branch.

Tekan:

```
Enter
```

---

## Melihat perubahan file

Pilih file pada panel **Files**.

Panel kanan akan menampilkan perbedaan (diff).

---

## Unstage file

Tekan:

```
Space
```

lagi pada file yang sudah di-stage.

---

# 💻 Workflow

## Membuat commit

```bash
z project

↓

lazygit

↓

Space

↓

c

↓

P
```

---

## Mengecek perubahan

```bash
lazygit
```

↓

Lihat panel **Files**.

↓

Baca diff.

---

## Berpindah branch

```bash
lazygit
```

↓

Branches

↓

Enter

---

# 🤝 Integrasi

## zoxide

```bash
z backend

↓

lazygit
```

Masuk project lalu buka Git.

---

## eza

```bash
ll
```

Melihat struktur project sebelum membuka Git.

---

## bat

```bash
bat README.md
```

Membaca dokumentasi sebelum melakukan perubahan.

---

## rg

```bash
rg TODO
```

Mencari bagian kode yang ingin diubah sebelum membuat commit.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menjalankan

```bash
lazygit
```

di luar repository Git.

Hasilnya akan muncul pesan bahwa direktori tersebut bukan repository Git.

---

## Salah

Commit tanpa membaca perubahan.

Biasakan melihat panel **Diff** terlebih dahulu.

---

## Salah

Langsung melakukan Push.

Pastikan commit yang dibuat memang sudah benar sebelum mengirim ke remote repository.

---

# 🧠 Tips

Shortcut paling penting untuk diingat:

| Tombol | Fungsi |
|--------|--------|
| `Space` | Stage / Unstage |
| `c` | Commit |
| `P` | Push |
| `p` | Pull |
| `q` | Keluar |
| `?` | Bantuan |

Tidak perlu menghafal semua shortcut sekaligus.

Mulailah dengan lima tombol di atas, lalu pelajari sisanya seiring penggunaan.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Membuka Git | `lazygit` |
| Stage file | `Space` |
| Commit | `c` |
| Push | `P` |
| Pull | `p` |
| Keluar | `q` |

---

# 📖 Sebelumnya

← `06-ripgrep.md`

---

# 📖 Selanjutnya

→ `08-starship.md`