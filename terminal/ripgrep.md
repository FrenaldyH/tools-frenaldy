# ripgrep (rg)

> Pencarian teks super cepat di dalam file.

---

# 🎯 Tujuan

Mencari **teks di dalam file** dengan cepat.

`ripgrep` (`rg`) adalah pengganti modern untuk `grep`.

Secara default:

- Sangat cepat
- Menghormati `.gitignore`
- Recursive (mencari ke seluruh subfolder)
- Menampilkan nama file, nomor baris, dan isi yang cocok

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Lupa lokasi sebuah fungsi.
- Mencari nama variabel.
- Mencari TODO.
- Mencari konfigurasi.
- Mencari error message.
- Menemukan semua penggunaan suatu fungsi.

Contoh:

> "Di file mana ada `calculateTax`?"

↓

```bash
rg calculateTax
```

---

# ❌ Kapan TIDAK digunakan?

Jangan gunakan ketika:

- Mencari nama file.
- Membaca file.
- Memilih file.

Gunakan tool yang sesuai.

| Tujuan | Tool |
|---------|------|
| Cari nama file | `fd` |
| Cari isi file | `rg` |
| Baca file | `bat` |
| Pilih hasil | `fzf` |

---

# 🧠 Mental Model

Bayangkan project berikut.

```
Project
├── README.md
├── main.cpp
├── utils.cpp
└── config.json
```

Pertanyaan:

> "Di file mana ada kata **calculateTax**?"

↓

```bash
rg calculateTax
```

`rg` akan membuka seluruh file dan mencari teks tersebut.

---

# ⚙️ Konfigurasi Saya

Tidak memerlukan konfigurasi tambahan.

Cukup gunakan:

```bash
rg
```

---

# ⭐ Level 1 (Wajib)

## Cari sebuah kata

```bash
rg calculateTax
```

Output:

```
src/tax.cpp
25: int calculateTax(...)
```

---

## Cari TODO

```bash
rg TODO
```

---

## Cari di folder tertentu

```bash
rg config ~/Projects
```

---

## Tidak membedakan huruf besar-kecil

```bash
rg -i error
```

Akan menemukan:

```
Error
ERROR
error
```

---

# 🚀 Level 2 (Sering)

## Hanya nama file

```bash
rg -l calculateTax
```

Output:

```
src/tax.cpp
src/utils.cpp
```

---

## Cari hanya file tertentu

```bash
rg TODO *.cpp
```

---

## Menggunakan Regular Expression

Cari semua angka

```bash
rg "[0-9]+"
```

---

## Hitung jumlah hasil

```bash
rg -c TODO
```

---

# 💻 Workflow

## Saya lupa lokasi fungsi

```bash
rg calculateTax
```

↓

Buka file yang ditemukan.

---

## Saya ingin melihat semua TODO

```bash
rg TODO
```

---

## Saya ingin mencari konfigurasi

```bash
rg database
```

---

## Saya ingin memilih hasil

```bash
rg calculateTax | fzf
```

---

# 🤝 Integrasi

## fd

```
Nama file?

↓

fd
```

---

```
Isi file?

↓

rg
```

---

## bat

```bash
rg calculateTax

↓

bat src/tax.cpp
```

---

## fzf

```bash
rg calculateTax | fzf
```

Memilih salah satu hasil pencarian.

---

## VS Code

```bash
code .
```

VS Code menggunakan `ripgrep` di balik fitur pencarian (`Ctrl + Shift + F`).

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Saya ingin mencari README

```bash
rg README
```

Kalau kata **README** tidak ada di dalam file mana pun, hasilnya kosong.

---

## Benar

```bash
fd README
```

---

## Salah

Saya ingin membaca file

```bash
rg calculateTax
```

`rg` hanya menunjukkan baris yang cocok.

---

## Benar

```bash
bat src/tax.cpp
```

---

## Salah

Saya ingin mencari folder

```bash
rg src
```

---

## Benar

```bash
fd -t d src
```

---

# 🧠 Tips

Ingat perbedaan paling penting:

```
fd

↓

Mencari nama file
```

```
rg

↓

Mencari isi file
```

Kalau lupa lokasi sebuah fungsi, variabel, atau string, hampir selalu gunakan `rg`.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Cari isi file | `rg kata` |
| Cari TODO | `rg TODO` |
| Cari tanpa peduli huruf besar/kecil | `rg -i kata` |
| Hanya tampilkan nama file | `rg -l kata` |
| Pilih hasil | `rg kata \| fzf` |

---

# 📖 Sebelumnya

← `05-fd.md`

---

# 📖 Selanjutnya

→ `07-lazygit.md`