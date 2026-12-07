# vitals

> Ekstensi GNOME yang menampilkan suhu, beban CPU, RAM, dan jaringan langsung di panel atas.

---

# 🎯 Tujuan

Menampilkan sensor sistem secara ringkas di panel GNOME,
supaya kondisi mesin terpantau tanpa membuka aplikasi apa pun.

Data yang bisa ditampilkan:

- Suhu (CPU, NVMe, motherboard)
- Beban & frekuensi prosesor
- Pemakaian memori
- Kecepatan jaringan naik/turun
- Voltase & kecepatan kipas
- Statistik penyimpanan
- GPU
- Uptime & load average

---

# 🤔 Kapan saya menggunakannya?

Vitals berjalan terus-menerus di latar belakang.

Berguna untuk:

- Menyadari laptop mulai panas sebelum kipas meraung.
- Melihat ada proses yang diam-diam memakan RAM.
- Memantau trafik jaringan saat mengunduh.

---

# ❌ Kapan TIDAK digunakan?

Vitals hanya **menampilkan angka**, tidak bisa menganalisis atau menghentikan proses.

| Tujuan | Tool |
|--------|------|
| Pantau sekilas dari panel | Vitals |
| Cari proses penyebabnya | `btop` |
| Spesifikasi mesin | `fastfetch` |

Alurnya: Vitals memberi tanda ada yang aneh → `btop` mencari penyebabnya.

---

# 🧠 Mental Model

```
   /sys/class/hwmon/     ← sensor kernel (suhu, voltase, kipas)
   /proc/                ← CPU, memori, jaringan
   libgtop               ← statistik penyimpanan
            │
            ▼
      Vitals (polling tiap N detik)
            │
            ▼
     Ditampilkan di panel atas GNOME
```

Vitals tidak mengukur apa pun sendiri.

Ia hanya membaca angka yang **sudah disediakan kernel**, lalu merapikannya.

---

# ⚙️ Konfigurasi Saya

Ekstensi:

```
Vitals@CoreCoding.com   (versi 80)
```

Pengaturan disimpan pada schema `org.gnome.shell.extensions.vitals`.

Pengaturan saat ini:

| Kunci | Nilai |
|-------|-------|
| `update-time` | 5 detik |
| `position-in-panel` | 2 |
| `show-temperature` | true |
| `show-processor` | true |
| `show-memory` | true |
| `show-network` | true |
| `show-gpu` | true |
| `show-battery` | true |
| `show-fan` | true |
| `show-voltage` | true |
| `include-public-ip` | true |
| `storage-path` | `/` |
| `monitor-cmd` | `gnome-system-monitor` |

Sensor yang ditampilkan di panel (`hot-sensors`):

- Suhu tertinggi
- Pemakaian memori
- Beban & frekuensi prosesor
- Uptime & load 1 menit
- Kecepatan jaringan naik/turun
- Memori & frekuensi GPU

---

# ⭐ Level 1 (Wajib)

## Membuka detail

Klik indikator Vitals di panel atas — seluruh sensor akan ditampilkan.

---

## Menampilkan sensor di panel

Pada menu Vitals, klik ikon di sebelah sensor
untuk menyematkannya ke panel atas.

---

## Membuka preferensi

```bash
gnome-extensions prefs Vitals@CoreCoding.com
```

---

# 🚀 Level 2 (Sering)

## Mengubah interval polling

```bash
gsettings set org.gnome.shell.extensions.vitals update-time 10
```

Nilai lebih besar = lebih hemat daya.

---

## Mematikan kelompok sensor tertentu

```bash
gsettings set org.gnome.shell.extensions.vitals show-voltage false
gsettings set org.gnome.shell.extensions.vitals show-fan false
```

Mengurangi sensor yang dipantau mengurangi beban polling.

---

## Mematikan pengecekan IP publik

```bash
gsettings set org.gnome.shell.extensions.vitals include-public-ip false
```

Fitur ini melakukan permintaan ke internet secara berkala
(`network-public-ip-interval` = 60 detik).

---

## Melihat seluruh pengaturan

```bash
gsettings list-recursively org.gnome.shell.extensions.vitals
```

Jika schema tidak dikenali, arahkan ke folder schema ekstensi:

```bash
GSETTINGS_SCHEMA_DIR=~/.local/share/gnome-shell/extensions/Vitals@CoreCoding.com/schemas \
  gsettings list-recursively org.gnome.shell.extensions.vitals
```

---

# 💻 Workflow

Melihat suhu di panel naik tinggi

↓

Klik Vitals untuk melihat sensor mana yang panas

↓

```bash
btop
```

↓

Temukan proses penyebabnya

---

# 🤝 Integrasi

## btop

Vitals memberi peringatan dini, btop dipakai untuk mendiagnosa.

---

## libgtop

Statistik penyimpanan Vitals memerlukan binding introspeksi GTop
(`gir1.2-gtop-2.0`).

Tanpa itu, Vitals tetap berjalan tetapi statistik penyimpanan dilewati.

---

## GNOME System Monitor

Tombol monitor pada menu Vitals menjalankan perintah pada `monitor-cmd`.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Mengira Vitals memerlukan paket `lm-sensors` untuk membaca suhu.

Tidak. Vitals membaca `/sys/class/hwmon` secara langsung.

`lm-sensors` hanya menyediakan perintah CLI `sensors`
dan `sensors-detect` untuk memuat modul kernel chip tertentu.

Cek sumber suhu yang tersedia:

```bash
ls /sys/class/hwmon/*/name | xargs cat
```

---

## Salah

Mengira statistik penyimpanan pasti muncul.

Bagian ini memerlukan `gir1.2-gtop-2.0`.
Jika typelib GTop tidak ada, Vitals **diam-diam melewatinya** tanpa pesan error.

Cek keberadaannya:

```bash
find /usr/lib -name "GTop*.typelib"
```

---

## Salah

Menampilkan terlalu banyak sensor di panel.

Panel jadi penuh, dan polling tiap 5 detik untuk semua kelompok sensor
menambah konsumsi daya pada laptop.

---

# 🧠 Tips

Sematkan hanya sensor yang benar-benar memicu tindakan.

Suhu maksimum dan pemakaian memori biasanya sudah cukup —
sisanya dapat dilihat dengan mengklik menunya saat diperlukan.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Buka preferensi | `gnome-extensions prefs Vitals@CoreCoding.com` |
| Ubah interval | `gsettings set org.gnome.shell.extensions.vitals update-time 10` |
| Matikan IP publik | `gsettings set org.gnome.shell.extensions.vitals include-public-ip false` |
| Lihat semua setting | `gsettings list-recursively org.gnome.shell.extensions.vitals` |
| Cek sumber suhu | `ls /sys/class/hwmon/*/name \| xargs cat` |
| Cek GTop | `find /usr/lib -name "GTop*.typelib"` |
| Status ekstensi | `gnome-extensions info Vitals@CoreCoding.com` |

---

# 📖 Sebelumnya

← `02-blanket.md`

---

# 📖 Selanjutnya

→ `workspace-switching.md`
