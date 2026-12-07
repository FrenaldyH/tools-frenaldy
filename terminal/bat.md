# bat

> Modern replacement untuk `cat`.

---

# 🎯 Tujuan

Melihat isi file dengan lebih nyaman.

Dibandingkan `cat`, `bat` memberikan:

- Syntax highlighting
- Nomor baris
- Integrasi Git
- Output yang lebih mudah dibaca

Pada komputer ini, perintah `cat` telah dialihkan ke `bat` melalui alias.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika ingin:

- Membaca source code
- Membaca file konfigurasi
- Membaca README
- Melihat isi file dengan cepat tanpa membuka editor

Contoh:

- `.bashrc`
- `README.md`
- `main.cpp`
- `settings.json`

---

# ❌ Kapan TIDAK digunakan?

Jangan gunakan ketika:

- Mengedit file
- Membaca file log berukuran sangat besar
- Output akan diproses oleh command lain

Untuk file log besar gunakan:

```bash
less
```

Untuk mengedit gunakan:

```bash
nano
```

atau

```bash
code
```

---

# ⚙️ Konfigurasi Saya

Alias yang digunakan

```bash
alias bat='batcat'
alias cat='batcat'
```

Ubuntu menggunakan executable:

```bash
batcat
```

Karena nama `bat` sudah digunakan oleh package lain.

Alias dibuat agar tetap bisa menggunakan:

```bash
bat
```

---

# ⭐ Level 1 (Wajib)

## Melihat isi file

```bash
bat README.md
```

Command yang paling sering digunakan.

---

## Membaca file konfigurasi

```bash
bat ~/.bashrc
```

---

## Membaca source code

```bash
bat main.cpp
```

Syntax highlighting akan aktif secara otomatis.

---

# 🚀 Level 2 (Sering)

## Menampilkan nomor baris

```bash
bat --style=numbers main.cpp
```

Biasanya berguna ketika berdiskusi mengenai kode.

---

## Tanpa paging

```bash
bat --paging=never README.md
```

Digunakan ketika output ingin langsung ditampilkan.

---

## Melihat beberapa file

```bash
bat file1.cpp file2.cpp
```

---

# 💻 Workflow

## Saya ingin membaca README

```bash
bat README.md
```

---

## Saya ingin melihat konfigurasi Bash

```bash
bat ~/.bashrc
```

---

## Saya ingin mengecek source code

```bash
bat src/main.cpp
```

---

# 🤝 Integrasi

## eza

```bash
ll
```

↓

Menemukan file.

↓

```bash
bat README.md
```

---

## fd

```bash
fd README
```

↓

```bash
bat README.md
```

---

## fzf

```bash
fd | fzf
```

↓

Pilih file.

↓

```bash
bat nama_file
```

---

## rg

```bash
rg calculateTax
```

↓

Menemukan file.

↓

```bash
bat tax.cpp
```

---

# 🧠 Tips

Jika muncul tulisan:

```
(END)
```

itu bukan berasal dari `bat`.

Melainkan dari program:

```
less
```

Tekan:

```
q
```

untuk keluar.

Shortcut yang berguna ketika berada di `less`:

| Tombol | Fungsi |
|--------|--------|
| q | Keluar |
| / | Cari teks |
| n | Hasil berikutnya |
| g | Ke awal file |
| G | Ke akhir file |
| Space | Halaman berikutnya |
| b | Halaman sebelumnya |

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Membaca README | `bat README.md` |
| Membaca source code | `bat main.cpp` |
| Membaca `.bashrc` | `bat ~/.bashrc` |

---

# 🔗 Selanjutnya

Setelah mengetahui cara membaca file,

pelajari:

➡ zoxide

untuk berpindah antar direktori dengan cepat.