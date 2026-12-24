# panel-pintas

> Ekstensi GNOME buatan sendiri: dua tombol di panel atas, Google Calendar (aplikasi web) dan daftar tugas Notion yang bisa dicentang dan ditambah.

GNOME Shell 50.1. Sumber: [panel-pintas@fren/](panel-pintas@fren/).

---

## 1. Perintah harian

| Saya ingin... | Caranya |
|---|---|
| Buka kalender | klik ikon kalender di panel |
| Lihat tugas terbuka | klik `✓ n` di panel |
| Tandai selesai / batalkan | klik kotak `☐`; klik lagi untuk batal (selama belum disegarkan) |
| Ganti status atau prioritas | klik judul tugas, lalu pilih |
| Lihat Role dan Task type | tertulis di bawah judul, lengkapnya saat dibuka |
| Buka satu tugas di Notion | klik judul → "Buka halaman ini di Notion" |
| Tambah tugas | pilih database dengan tombol di kanan kotak (College / Life), ketik, Enter |
| Muat ulang daftar | "Segarkan" (otomatis tiap 5 menit) |
| Isi tanggal, Role, Task type, catatan | "Buka Notion" (membuka [aplikasinya](notion.md); web hanya bila aplikasi tidak ada) |

Titik warna = database (College merah muda, Life hijau). Mencentang mengubah status menjadi **Done** dan mengisi **Done Date** bila ada;
membatalkan mengosongkannya lagi. Tenggat yang sudah lewat berwarna merah. Tampil paling banyak 15 tugas, urut tenggat.

---

## 2. Memasang token (sekali saja)

1. Buka <https://www.notion.so/profile/integrations> (*Developer connections*) → **New connection**. Nama `panel-pintas`, metode **API token** (bukan OAuth).
2. Di pengaturan koneksi, Capabilities: **Read content**, **Update content**, **Insert content**, dan **Read user information without email**.
3. Salin token API-nya.
4. `python3 ~/Tools/desktop/panel-pintas@fren/simpan-token.py`, tempel, Enter.
5. Di Notion, buka database **College** → `•••` → **Connections** → `fren-ubuntu` (nama koneksi saya). Ulangi di **Life**.
   Menambahkannya di halaman *Gabungan* saja tidak cukup: tampilan tertaut tidak memberi akses ke database aslinya.

Database lain ikut tampil bila dibagikan ke integrasi itu **dan** punya properti tipe *Status*.

---

## 3. Keamanan

- Token disimpan di keyring GNOME (`service notion-panel`), tidak di file, dan hanya dikirim ke `api.notion.com`.
- Token dibaca proses terpisah (`token.js`), **jangan** dipindah ke `extension.js`: GNOME Shell sendiri yang menggambar dialog keyring, dan membaca
  keyring dari proses yang sama membuatnya crash ([audit-perubahan](audit-perubahan.md)).
- Jangan tempel token ke chat AI, catatan, atau repo. Bocor → hapus integrasinya di halaman integrasi.
- Integrasi hanya melihat halaman yang dibagikan kepadanya; bagikan database tugas saja.

---

## 4. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| Tombol tidak ada | ekstensi baru dimuat saat login | logout, lalu login |
| `?` | token belum dipasang | bagian 2, lalu "Segarkan" |
| `🔒` | keyring masih terkunci (login otomatis) | isi dialog password yang muncul, atau "Buka kunci…" di menu; dicek ulang tiap 20 detik |
| Semua ekstensi hilang | GNOME mematikannya setelah crash | `gsettings set org.gnome.shell disable-user-extensions false` |
| `!` | pesan error ada di menu | `401` = token salah; `404` = database belum dibagikan |
| "Belum ada database" | integrasi belum ditambahkan ke database | bagian 2 langkah 5 |
| Tugas baru tidak muncul di "Tugas Saya" | tidak ada Assignee | aktifkan *Read user information*; hanya jalan bila workspace berisi satu orang |
| Error lain | | `journalctl --user -b -g panel-pintas` |

Matikan: `gnome-extensions disable panel-pintas@fren`. Uji klien: `gjs -m notion.test.js`. Uji token: `gjs -m token.js >/dev/null; echo $?` (0 terbaca, 2 belum ada, 3 terkunci).

---

## 5. Di setup saya

- Kalender: aplikasi web Brave `brave-kjbdgfilnfhdoflbpgamdcdgpehopbep-Default.desktop` (konstanta `CALENDAR_APP` di `extension.js`).
- Notion API versi `2025-09-03`; database tugas saya: `College` dan `Life` (halaman *Gabungan* menampilkan keduanya).
- Dipasang lewat symlink di `~/.local/share/gnome-shell/extensions/`.
- Diuji dengan server Notion tiruan, dan dengan keyring terkunci bersama program lain (24 Des). Pembacaan dari Notion asli sudah diuji (24 Des: College dan Life terbaca); mengubah status, prioritas, dan menambah di data asli belum.

---

← `kanagawa.md` · → `google-calendar.md`
