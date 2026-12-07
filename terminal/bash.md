# bash

> Shell utama yang saya gunakan untuk berinteraksi dengan sistem Linux.

---

# 🎯 Tujuan

Bash adalah command interpreter yang menerima input dari pengguna, menjalankan command, dan mengelola environment shell.

Semua aktivitas di terminal pada akhirnya dijalankan oleh Bash.

---

# 🤔 Kapan saya menggunakannya?

Setiap kali membuka terminal.

Bash akan:

- Menampilkan prompt
- Menjalankan command
- Memuat konfigurasi dari `.bashrc`
- Menyediakan alias
- Menjalankan fungsi
- Mengatur environment variable

---

# ❌ Kapan TIDAK digunakan?

Bash bukan:

- Terminal Emulator
- Prompt
- File Manager
- Git Client

Bash hanya shell.

---

# 🧠 Mental Model

```
Keyboard
      │
      ▼
 WezTerm
      │
      ▼
   Bash
      │
      ▼
 Linux Kernel
      │
      ▼
 Program
```

WezTerm menerima input keyboard.

↓

Bash membaca command.

↓

Linux menjalankan program.

---

# ⚙️ Konfigurasi Saya

Lokasi konfigurasi:

```
~/.bashrc
```

Konfigurasi yang saya gunakan:

- Starship
- Eza
- Bat
- Zoxide
- Fzf
- fd
- Alias pribadi
- Reload shortcut
- WezTerm Window Title

---

# ⭐ Level 1 (Wajib)

## Reload konfigurasi

```bash
reload
```

atau

```bash
source ~/.bashrc
```

---

## Mengedit konfigurasi

```bash
bashrc
```

atau

```bash
code ~/.bashrc
```

---

# 🚀 Level 2 (Sering)

## Menambahkan Alias

Contoh

```bash
alias gs='git status'
```

---

## Alias navigasi folder

Alias bawaan saya di `~/.bashrc`:

```bash
alias ..='cd ..'      # naik 1 folder
alias ....='cd ~'     # langsung ke home
```

`....` awalnya `cd ../..` (naik 2 folder). Diubah menjadi `cd ~` (1 Nov 2026) supaya satu ketukan langsung ke home dari folder sedalam apa pun.

Kenapa bisa begitu: alias hanyalah penggantian teks sebelum command dijalankan, jadi `....` murni singkatan yang saya definisikan sendiri, bukan fitur bawaan Bash.

---

## Menambahkan Function

Contoh

```bash
hello() {
    echo "Hello"
}
```

---

## Menambahkan Environment Variable

```bash
export EDITOR=code
```

---

# 💻 Workflow

Terminal dibuka

↓

Bash membaca `.bashrc`

↓

Semua alias dimuat

↓

Starship aktif

↓

Prompt muncul

↓

Shell siap digunakan

---

# 🤝 Integrasi

## WezTerm

WezTerm menjalankan Bash sebagai shell utama.

---

## Starship

Starship mengambil alih tampilan prompt Bash.

---

## Git

Semua command Git dijalankan melalui Bash.

---

## Zoxide

Menambahkan command `z`.

---

## Fzf

Menambahkan fuzzy search pada shell.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira Bash adalah terminal.

Bukan.

Bash adalah shell.

Terminal hanyalah aplikasi yang menampilkan shell.

---

## Salah

Mengira `.bashrc` dijalankan setiap command.

Tidak.

`.bashrc` hanya dijalankan saat shell interaktif dibuat.

---

## Salah

Mengubah `PROMPT_COMMAND` sembarangan.

Beberapa aplikasi seperti Starship menggunakan mekanisme internal untuk membangun prompt.

Mengganti `PROMPT_COMMAND` secara langsung dapat menyebabkan prompt tidak bekerja sebagaimana mestinya.

---

# 🎨 Filosofi Saya

Saya berusaha menjaga `.bashrc` tetap sederhana.

Prinsip yang saya gunakan:

- Satu tool memiliki satu tanggung jawab.
- Hindari konfigurasi yang saling tumpang tindih.
- Gunakan konfigurasi bawaan terlebih dahulu.
- Tambahkan hanya yang benar-benar meningkatkan produktivitas.

Saya juga menghindari menambahkan script yang berjalan terus-menerus di background hanya untuk mempercantik terminal.

---

# 🧠 Tips

Jika konfigurasi mulai terlalu panjang, pecah menjadi beberapa file terpisah agar lebih mudah dirawat.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Reload Bash | `reload` |
| Edit Bash | `bashrc` |
| Naik 1 folder | `..` |
| Langsung ke home | `....` |
| Lokasi konfigurasi | `~/.bashrc` |

---

# 📖 Sebelumnya

← `08-starship.md`

---

# 📖 Selanjutnya

→ `10-wezterm.md`
