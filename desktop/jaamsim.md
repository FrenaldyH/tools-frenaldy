# jaamsim

> Simulator kejadian diskrit (discrete-event) berbasis GUI untuk model antrean, produksi, dan proses; dipakai di matkul Pemodelan & Simulasi.

JaamSim 2026-05 berupa satu berkas `.jar` (19,5 MB) di `~/Applications/jaamsim/JaamSim2026-05.jar`. Instalasi **manual**:
tidak ada paket apt/snap, tidak ada launcher di menu.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Jalankan | `java -jar ~/Applications/jaamsim/JaamSim2026-05.jar` (belum saya coba dari terminal; jar-nya dipakai untuk praktikum) |
| Buka model tertentu | `java -jar … model.cfg` (belum saya coba) |
| Cek Java | `java -version` (OpenJDK 17, **JRE saja**, tanpa `javac`) |
| Berkas model | `*.cfg` (konfigurasi) dan `*.log` (catatan jalan simulasi) |
| Letak berkas praktikum saya | `~/Workspace/College/2026-Ganjil_Sem5/PemodelanSimulasi/praktikum/` (12 berkas) |

---

## 2. Jebakan

- JaamSim butuh Java; Java yang terpasang adalah JRE 17 (default), bahasa lain di [terpasang](../bahasa/terpasang.md). Cukup untuk menjalankan, tidak untuk mengompilasi.
- Berkas `.cfg` dan `.log` lahir dari model yang sama di folder yang sama; memindahkan hanya salah satunya merusak pasangannya.
- Tidak ada pembaruan otomatis: versi baru = unduh `.jar` baru dan ganti.
- Beberapa berkas praktikum bernama dengan spasi dan tanda kurung (mis. `Activitas4_klp2 (1).cfg`); beri tanda kutip di terminal.

---

## 3. Copot

Karena manual, tidak ada yang melacaknya: hapus `~/Applications/jaamsim/`, lalu cek sisa `~/.config/JaamSim*` (belum saya periksa
apakah ada). Berkas praktikum di folder kuliah tetap, itu hasil kerja.

---

## 4. Di setup saya

`JaamSim2026-05.jar` (tanggal berkas 7 Sep 2026) di `~/Applications/jaamsim` · Java: `/usr/bin/java`, OpenJDK 17.0.21.1.

---

← `protege.md` · → `staruml.md`
