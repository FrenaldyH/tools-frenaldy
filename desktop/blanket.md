# blanket

> Pemutar suara ambient untuk fokus dan relaksasi.

---

# 🎯 Tujuan

Memutar suara latar seperti hujan, ombak, angin, api unggun, dan white noise —
beberapa suara bisa dinyalakan bersamaan dengan volume masing-masing.

Tujuannya menutupi kebisingan sekitar agar lebih mudah fokus atau tidur.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Sedang coding dan butuh suara latar yang tidak mengganggu.
- Lingkungan sekitar berisik.
- Ingin suara latar tanpa lirik (musik berlirik sering memecah konsentrasi).
- Ingin membantu tidur atau relaksasi.

---

# ❌ Kapan TIDAK digunakan?

Blanket bukan:

- Pemutar musik → gunakan Rhythmbox.
- Perekam suara.
- Equalizer sistem.

Blanket hanya memutar kumpulan suara ambient bawaannya
(dan file suara kustom yang ditambahkan sendiri).

---

# 🧠 Mental Model

```
   Blanket
      │
      ├── Hujan      ──► volume 60%
      ├── Ombak      ──► volume 30%
      └── Api unggun ──► volume 45%
                │
                ▼
        Dicampur oleh GStreamer
                │
                ▼
          Output audio
```

Blanket bukan playlist yang berpindah lagu.

Semua suara yang aktif diputar **bersamaan** dan berulang tanpa henti,
lalu dicampur menjadi satu keluaran.

---

# ⚙️ Konfigurasi Saya

Blanket tidak memakai file konfigurasi biasa.
Semua pengaturan disimpan lewat **gsettings** pada schema:

```
com.rafaelmardojai.Blanket
```

Pengaturan saat ini:

| Kunci | Nilai | Arti |
|-------|-------|------|
| `autostart` | false | Tidak jalan otomatis saat login |
| `background-playback` | false | Berhenti saat jendela ditutup |
| `inhibit-suspension` | false | Tidak mencegah komputer sleep |
| `dark-mode` | false | Mengikuti tema sistem |
| `playing` | true | Sedang memutar |

Melihat seluruh pengaturan:

```bash
gsettings list-recursively com.rafaelmardojai.Blanket
```

---

# ⭐ Level 1 (Wajib)

## Membuka Blanket

```bash
blanket
```

Atau lewat menu aplikasi.

---

## Menyalakan suara

Klik ikon suara yang diinginkan, lalu atur slider volumenya.

Beberapa suara boleh aktif bersamaan.

---

## Menghentikan semua suara

Tekan tombol play/pause utama di jendela Blanket.

---

# 🚀 Level 2 (Sering)

## Tetap berbunyi walau jendela ditutup

```bash
gsettings set com.rafaelmardojai.Blanket background-playback true
```

Tanpa ini, menutup jendela akan menghentikan suara.

---

## Jalan otomatis saat login

```bash
gsettings set com.rafaelmardojai.Blanket autostart true
```

---

## Mencegah komputer tidur saat memutar

```bash
gsettings set com.rafaelmardojai.Blanket inhibit-suspension true
```

Berguna saat dipakai untuk membantu tidur,
agar suara tidak terputus karena laptop suspend.

---

## Preset

Kombinasi suara beserta volumenya dapat disimpan sebagai preset,
lalu dipanggil kembali sewaktu-waktu.

Preset tersimpan pada kunci `presets` dan `active-preset`.

---

## Menambah suara sendiri

Blanket mendukung file audio kustom,
yang tercatat pada kunci `custom-audios`.

---

# 💻 Workflow

Mulai sesi kerja

↓

Buka Blanket

↓

Nyalakan hujan + api unggun

↓

Atur volume masing-masing

↓

Simpan sebagai preset

↓

Sesi berikutnya cukup panggil preset itu

---

# 🤝 Integrasi

## GStreamer

Blanket memutar dan mencampur suara lewat GStreamer.

Paket `libgstreamer-plugins-bad` ikut terpasang sebagai dependensi
karena beberapa codec berada di sana.

---

## GNOME

Kontrol play/pause muncul di menu media GNOME,
sehingga bisa dijeda tanpa membuka jendelanya.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menutup jendela Blanket dan mengira suara tetap berjalan.

Dengan `background-playback = false` (pengaturan saat ini),
menutup jendela **menghentikan** suara.

## Benar

```bash
gsettings set com.rafaelmardojai.Blanket background-playback true
```

---

## Salah

Memakai Blanket untuk tidur, tetapi laptop keburu suspend
sehingga suara berhenti di tengah malam.

Aktifkan `inhibit-suspension` bila memang dipakai semalaman.

---

## Salah

Menaikkan semua slider ke maksimum.

Suara ambient bekerja paling baik pada volume rendah —
cukup untuk menutupi kebisingan, tidak untuk didengarkan secara aktif.

---

# 🧠 Tips

Kombinasi yang enak biasanya: satu suara **luas** (hujan, ombak)
sebagai dasar, ditambah satu suara **bertekstur** (api unggun, angin)
pada volume lebih kecil.

Terlalu banyak suara sekaligus justru terdengar ramai dan melelahkan.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Buka aplikasi | `blanket` |
| Lihat semua pengaturan | `gsettings list-recursively com.rafaelmardojai.Blanket` |
| Tetap bunyi saat ditutup | `gsettings set com.rafaelmardojai.Blanket background-playback true` |
| Jalan saat login | `gsettings set com.rafaelmardojai.Blanket autostart true` |
| Cegah sleep | `gsettings set com.rafaelmardojai.Blanket inhibit-suspension true` |

---

# 📖 Sebelumnya

← `01-variety.md`

---

# 📖 Selanjutnya

→ `03-vitals.md`
