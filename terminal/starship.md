# starship

> Prompt modern untuk berbagai shell.

---

# 🎯 Tujuan

Menampilkan informasi penting langsung pada prompt terminal.

Starship membuat prompt lebih informatif tanpa mengubah cara kerja Bash.

Contoh informasi yang bisa ditampilkan:

- Direktori saat ini
- Branch Git
- Status Git
- Versi Node.js
- Versi Python
- Rust
- Go
- Docker
- Kubernetes
- Waktu
- Exit code

dan masih banyak lagi.

---

# 🤔 Kapan saya menggunakannya?

Selalu.

Setiap kali membuka terminal, Starship akan otomatis dijalankan.

Saya tidak menjalankannya secara manual.

---

# ❌ Kapan TIDAK digunakan?

Starship bukan tool untuk:

- Navigasi folder
- Mencari file
- Membaca file
- Mengelola Git

Ia hanya mempercantik dan memperkaya informasi pada prompt terminal.

---

# 🧠 Mental Model

Tanpa Starship

```
user@ubuntu:~/Projects$
```

Dengan Starship

```
~/Projects
❯
```

Starship hanya mengubah **tampilan prompt**, bukan cara kerja terminal.

Semua command tetap sama.

---

# ⚙️ Konfigurasi Saya

Inisialisasi pada `.bashrc`

```bash
eval "$(starship init bash)"
```

Konfigurasi disimpan di

```
~/.config/starship.toml
```

Jika file tersebut tidak ada, Starship menggunakan konfigurasi bawaan.

## Menggunakan Konfigurasi Bawaan

Saya sengaja memulai dengan konfigurasi bawaan Starship.

Alasannya:

- Memahami workflow default terlebih dahulu.
- Mengetahui modul mana yang benar-benar berguna.
- Menghindari konfigurasi yang terlalu kompleks sejak awal.

Setelah benar-benar terbiasa dengan workflow sehari-hari, barulah saya mulai melakukan kustomisasi sedikit demi sedikit melalui `starship.toml`.

---

# ⭐ Level 1 (Wajib)

## Menampilkan prompt

Tidak perlu menjalankan command apa pun.

Starship akan muncul setiap kali terminal dibuka.

---

## Reload konfigurasi

Setelah mengubah `.bashrc`

```bash
reload
```

atau

```bash
source ~/.bashrc
```

---

## Mengubah konfigurasi

Edit file

```bash
code ~/.config/starship.toml
```

Jika file belum ada, buat terlebih dahulu.

---

# 🚀 Level 2 (Sering)

## Menggunakan preset

Starship menyediakan berbagai preset konfigurasi.

Misalnya:

- Nerd Font
- Minimal
- Tokyo Night
- Plain

Preset dapat dijadikan titik awal sebelum melakukan kustomisasi sendiri.

---

## Menampilkan waktu

Contoh konfigurasi

```toml
[time]
disabled = false
```

---

## Menampilkan durasi command

Contoh

```toml
[cmd_duration]
min_time = 500
```

Jika sebuah command berjalan lebih dari 500 ms, durasinya akan ditampilkan.

---

# 💻 Workflow

## Membuka terminal

↓

Starship otomatis muncul.

↓

```bash
z backend
```

↓

```bash
ll
```

↓

```bash
lazygit
```

Prompt akan selalu memperbarui informasi sesuai kondisi saat ini.

---

# 🤝 Integrasi

## Git

Saat berada di repository Git, Starship akan menampilkan:

- Nama branch
- Status perubahan
- Informasi sinkronisasi dengan remote (jika dikonfigurasi)

---

## Python

Masuk ke virtual environment.

↓

Prompt akan menampilkan nama environment.

---

## Node.js

Masuk ke project Node.

↓

Versi Node.js dapat ditampilkan.

---

## Docker

Masuk ke project Docker.

↓

Informasi Docker dapat ditampilkan jika dikonfigurasi.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira Starship adalah shell baru.

Bukan.

Shell tetap:

- Bash
- Zsh
- Fish
- PowerShell

Starship hanya mengganti prompt.

---

## Salah

Mengedit `.bashrc` untuk mengubah tampilan prompt.

Sebagian besar kustomisasi dilakukan di:

```
~/.config/starship.toml
```

---

## Salah

Mengira Starship mempercepat terminal.

Starship hanya mengubah tampilan.

Kecepatan terminal lebih dipengaruhi oleh konfigurasi shell dan plugin yang digunakan.

---

# 🧠 Tips

Mulailah dengan konfigurasi bawaan.

Jangan terburu-buru menambahkan banyak modul.

Semakin banyak modul yang aktif, semakin ramai prompt dan bisa sedikit memperlambat proses render.

Tambahkan hanya informasi yang benar-benar berguna untuk workflow sehari-hari.

## Jangan Terburu-buru Mengubah Default

Saya sempat mencoba mengubah:

```toml
add_newline = false
```

Tujuannya agar prompt lebih hemat ruang vertikal.

Setelah digunakan dalam workflow sehari-hari, saya memutuskan kembali menggunakan konfigurasi bawaan (`add_newline = true`).

Walaupun satu baris lebih pendek terlihat menarik, pemisahan satu baris kosong antar prompt ternyata membuat output command jauh lebih mudah dibaca, terutama ketika bekerja lama atau menjalankan banyak command secara berurutan.

Pelajaran yang saya dapat:

> Jangan mengubah konfigurasi hanya karena terlihat lebih rapi. Gunakan terlebih dahulu, lalu putuskan berdasarkan kenyamanan saat bekerja.

---

# 🎨 Filosofi Saya

Starship saya gunakan untuk satu tujuan utama:

> Menampilkan informasi yang membantu mengambil keputusan, bukan mempercantik terminal.

Saya berusaha menjaga prompt tetap sederhana.

Informasi yang penting akan saya tampilkan, seperti:

- Direktori saat ini
- Branch Git
- Virtual environment
- Status repository

Sedangkan informasi yang jarang digunakan atau hanya menambah keramaian akan saya hindari.

Saya juga berusaha membedakan tanggung jawab setiap komponen terminal:

- **Starship** → Prompt
- **Bash** → Menjalankan command
- **WezTerm** → Tampilan window
- **Git** → Informasi repository

Dengan pembagian tanggung jawab yang jelas, konfigurasi menjadi lebih mudah dipahami dan dirawat.

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Mengaktifkan Starship | `eval "$(starship init bash)"` |
| Reload konfigurasi | `reload` |
| Mengedit konfigurasi | `code ~/.config/starship.toml` |
| Lokasi konfigurasi | `~/.config/starship.toml` |

---

# 📖 Sebelumnya

← `07-lazygit.md`

---

# 📖 Selanjutnya

→ `09-yazi.md`
