# starship

> Prompt shell yang menampilkan konteks (folder, branch git, venv, versi bahasa). Hanya prompt, bukan shell baru.

Konfigurasi: `~/.config/starship.toml` (tanpa berkas = bawaan). Saya masih memakai **konfigurasi bawaan**.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Edit konfigurasi | `code ~/.config/starship.toml` |
| Terapkan perubahan | buka prompt baru (toml dibaca ulang tiap prompt) |
| Lihat modul yang aktif dan waktunya | `starship explain` / `starship timings` |
| Pakai preset sebagai titik awal | `starship preset <nama> -o ~/.config/starship.toml` |

Contoh potongan toml:

```toml
[time]
disabled = false        # tampilkan jam

[cmd_duration]
min_time = 500          # tampilkan durasi bila perintah > 500 ms
```

---

## 2. Jebakan

- Mengubah tampilan prompt lewat `.bashrc`/`PS1` → bentrok; ubah di `starship.toml`.
- Mengganti `PROMPT_COMMAND` sembarangan bisa merusak prompt starship.
- Prompt lambat → `starship timings` untuk mencari modul yang berat.

---

## 3. Di setup saya

```bash
eval "$(starship init bash)"     # di ~/.bashrc
```

Keputusan: pernah mencoba `add_newline = false` agar hemat baris, lalu kembali ke bawaan (`true`), karena baris kosong
antar-prompt membuat output panjang jauh lebih mudah dibaca.

---

← `lazygit.md` · → `bash.md`
