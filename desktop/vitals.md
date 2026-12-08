# vitals

> Ekstensi GNOME: suhu, CPU, RAM, jaringan, GPU langsung di panel atas. Alarm dini; diagnosa tetap di [btop](../terminal/btop.md).

`Vitals@CoreCoding.com` versi 80, schema `org.gnome.shell.extensions.vitals`. Membaca angka dari kernel
(`/sys/class/hwmon`, `/proc`) dan libgtop; tidak mengukur sendiri.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Lihat semua sensor / sematkan ke panel | klik indikator di panel, klik ikon di samping sensor |
| Preferensi | `gnome-extensions prefs Vitals@CoreCoding.com` |
| Status ekstensi | `gnome-extensions info Vitals@CoreCoding.com` |
| Interval polling (besar = hemat daya) | `gsettings set org.gnome.shell.extensions.vitals update-time 10` |
| Matikan kelompok sensor | `gsettings set org.gnome.shell.extensions.vitals show-voltage false` |
| Matikan cek IP publik (request internet tiap 60 s) | `gsettings set org.gnome.shell.extensions.vitals include-public-ip false` |
| Semua pengaturan | `gsettings list-recursively org.gnome.shell.extensions.vitals` |
| Schema tidak dikenal | `GSETTINGS_SCHEMA_DIR=~/.local/share/gnome-shell/extensions/Vitals@CoreCoding.com/schemas gsettings list-recursively org.gnome.shell.extensions.vitals` |

---

## 2. Debug cepat

| Gejala | Penyebab | Cek |
|---|---|---|
| Statistik penyimpanan tidak muncul (tanpa error) | `gir1.2-gtop-2.0` tidak ada | `find /usr/lib -name "GTop*.typelib"` |
| Ragu sumber suhu | - | `ls /sys/class/hwmon/*/name \| xargs cat` |

`lm-sensors` **tidak** diperlukan; ia hanya menyediakan CLI `sensors`.

---

## 3. Di setup saya

`update-time` 5 s · posisi panel 2 · semua kelompok sensor aktif (suhu, prosesor, memori, jaringan, GPU, baterai, kipas,
voltase) · IP publik aktif · `storage-path` `/` · `monitor-cmd` `gnome-system-monitor`.
Di panel: suhu tertinggi, memori, beban dan frekuensi CPU, uptime/load 1 menit, jaringan naik/turun, memori dan frekuensi GPU.

---

← `blanket.md` · → `prime-gpu.md`
