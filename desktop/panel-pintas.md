# panel-pintas

> Dua tombol di panel atas, masing-masing membuka popup: Google Calendar, dan **Tugas** untuk tugas Notion (database College dan Life).

GNOME Shell 50.1, libadwaita 1.9, GJS. Sumber: [panel-pintas@fren/](panel-pintas@fren/).

---

## 1. Peta konsep

```
tombol panel (extension.js) ──klik──► popup Tugas (app.js, ui.js) ──► notion.js ──► Notion
        ▲                                        │
        └── angka ◄── $XDG_RUNTIME_DIR/tugas-count ◄── count.js, tiap 5 menit
```

Keduanya aplikasi terpisah (kalender = aplikasi web Brave), tetapi `popup.js` membuatnya bersikap sebagai popup: menempel di bawah tombolnya, menutup sendiri saat klik di luar,
dan tidak muncul di `Alt+Tab`, dock, atau overview selama tertutup. Hanya satu popup yang terbuka pada satu waktu. Tombol panel sengaja hanya menampilkan angka dan membuka popup. Semua kode Notion dan keyring berjalan di proses lain, supaya
kesalahannya tidak menjatuhkan GNOME Shell. Itu pernah terjadi (24 Des 2026): GNOME lalu mematikan semua ekstensi.

---

## 2. Perintah harian

| Saya ingin... | Caranya |
|---|---|
| Buka / sembunyikan kalender | `Super+C`, atau klik ikon kalender di panel; tombol minimize di jendelanya juga menyembunyikan |
| Kalender memenuhi layar | tombol maximize; pembukaan berikutnya kembali seukuran popup |
| Tutup kalender sepenuhnya | tombol X; pembukaan berikutnya memuat ulang halamannya |
| Kalender dalam jendela penuh | `calendar.google.com` di Brave biasa; aplikasi webnya selalu tampil sebagai popup |
| Buka / sembunyikan popup Tugas | `Super+T`, atau klik `✓ n` di panel. Klik di luar juga menutupnya; tulisan yang belum disimpan tetap ada |
| Kembali ke daftar, lalu sembunyikan | `Esc` |
| Tutup sepenuhnya | `Ctrl+W` |
| Tandai selesai / batalkan | kotak centang di daftar; "Urungkan" muncul 6 detik, sesudahnya lewat "Selesai 7 hari terakhir" |
| Ganti status, prioritas, Role, Task type | buka tugas, klik pilihannya; klik lagi untuk melepas (kecuali status) |
| Ganti atau hapus tenggat | tombol di baris Tenggat |
| Ganti judul | klik judul besar, ketik, Enter |
| Baca atau tambah catatan | bagian Catatan; teks baru masuk di bagian bawah halaman |
| Tambah tugas | `Ctrl+N`, ketik, Enter; database dipilih di kanan kotak |
| Cari / segarkan | `Ctrl+F` / `F5` |
| Ukuran popup kalender | `CALENDAR_SIZE` di `extension.js`, lalu login ulang |
| Ganti tombol `Super+T` | `gsettings --schemadir ~/Tools/desktop/panel-pintas@fren/schemas set org.gnome.shell.extensions.panel-pintas toggle-tasks "['<Super>t']"` |
| Ganti tombol `Super+C` | sama, dengan kunci `toggle-calendar` |
| Coba tanpa menyentuh data asli | `gjs -m ~/Tools/desktop/panel-pintas@fren/app.js --demo` |

Titik warna = database (College merah muda, Life hijau). Status **Done** juga mengisi **Done Date** bila ada. Tenggat lewat berwarna merah.

**Harus di Notion:** mengubah catatan lama, tabel, gambar, menghapus tugas, dan membuat pilihan Role baru.

---

## 3. Memasang token (sekali saja)

1. Buka <https://www.notion.so/profile/integrations> (*Developer connections*) → **New connection**, metode **API token** (bukan OAuth).
2. Di pengaturan koneksi, Capabilities: **Read content**, **Update content**, **Insert content**, dan **Read user information without email**.
3. Salin token API-nya.
4. `python3 ~/Tools/desktop/panel-pintas@fren/simpan-token.py`, tempel, Enter.
5. Di Notion, buka database **College** → `•••` → **Connections** → `fren-ubuntu` (nama koneksi saya). Ulangi di **Life**.
   Menambahkannya di halaman *Gabungan* saja tidak cukup: tampilan tertaut tidak memberi akses ke database aslinya.

Database lain ikut tampil bila dibagikan ke koneksi itu **dan** punya properti tipe *Status*.

---

## 4. Keamanan

- Token disimpan di keyring GNOME (`service notion-panel`), tidak di file, dan hanya dikirim ke `api.notion.com`.
- Token dibaca proses terpisah (`token.js`), **jangan** dipindah ke `extension.js`: GNOME Shell sendiri yang menggambar dialog keyring, dan membaca
  keyring dari proses yang sama membuatnya crash.
- Jangan tempel token ke chat AI, catatan, atau repo. Bocor → hapus koneksinya di halaman integrasi.

---

## 5. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| Tombol tidak ada, atau masih versi lama | GNOME memuat kode ekstensi saat login | logout, lalu login |
| `?` | token belum dipasang | bagian 3 |
| `🔒` | keyring masih terkunci (login otomatis) | isi dialog password, atau "Buka kunci" di jendela Tugas; dicek ulang tiap 20 detik |
| `!` | Notion tidak terjangkau | buka jendela Tugas, pesannya tertulis di sana |
| Semua ekstensi hilang | GNOME mematikannya setelah crash | `gsettings set org.gnome.shell disable-user-extensions false` |
| Database tidak muncul | belum dibagikan ke koneksi | bagian 3 langkah 5 |
| Tugas baru tanpa Assignee | izin *Read user information* belum aktif, atau workspace berisi lebih dari satu orang | aktifkan izinnya |
| Popup muncul sebagai jendela biasa | ekstensi mati, jadi `popup.js` tidak berjalan | `gnome-extensions enable panel-pintas@fren` |
| Popup ngebug setelah tombol jendelanya diklik (sebelum 24 Des 19.00) | GNOME menolak minimize untuk jendela yang disembunyikan dari daftar | sudah diperbaiki di `popup.js`; login ulang |
| Error jendela | | jalankan `gjs -m app.js` dari terminal |

Uji: `gjs -m notion.test.js` (klien) dan `gjs -m ui.test.js` (jendela, memakai server tiruan). Popup: `uji/popup.test.sh` dan `uji/popup.test.sh brave`, di sesi GNOME terpisah yang tidak terlihat. Token: `gjs -m token.js >/dev/null; echo $?` (0 terbaca, 2 belum ada, 3 terkunci).

---

## 6. Di setup saya

- Kalender: aplikasi web Brave (konstanta `CALENDAR_APP` di `extension.js`).
- Berkas aplikasi: `~/.local/share/applications/id.fren.Tugas.desktop`. Ekstensi dipasang lewat symlink di `~/.local/share/gnome-shell/extensions/`.
- Notion API versi `2025-09-03`; halaman *Gabungan* menampilkan College dan Life.
- 24 Des 2026: membaca data asli sudah diuji; mengubah data asli belum.

---

← `kanagawa.md` · → `google-calendar.md`
