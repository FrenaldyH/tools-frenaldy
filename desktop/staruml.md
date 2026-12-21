# staruml

> Aplikasi pemodelan UML (class, sequence, use case, ERD, dll.) berbasis GUI.

StarUML 8.1.0 dari berkas `.deb` lepas (bukan repo apt), terpasang di `/opt/StarUML`, perintah `/usr/bin/staruml`.
Cara kelola paketnya: [apt](../package-manager/apt.md).

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Buka | `staruml` atau menu aplikasi |
| Versi terpasang | `dpkg -l staruml` |
| Berkas milik paket | `dpkg -L staruml` |
| Pengaturan, ekstensi, pustaka | `~/.config/StarUML` (`preferences.json`, `extensions/`, `lib.so`) |
| Copot | `sudo apt purge staruml` |
| Buang sisa pengguna | `rm -r ~/.config/StarUML` (setelah tutup aplikasi) |

---

## 2. Jebakan

- Dipasang dari `.deb` lepas, jadi **tidak ada** repo yang memperbaruinya: `apt upgrade` tidak menaikkan versinya.
- Berkas model `.mdj` milik proyek bukan bagian aplikasi; tidak terhapus saat dicopot (simpan di folder tugas).
- Berbeda dengan snap/flatpak, tidak ada sandbox: aplikasi punya akses penuh ke folder rumah.

---

## 3. Di setup saya

`staruml` 8.1.0 · `/opt/StarUML` · launcher `/usr/share/applications/staruml.desktop` · config `~/.config/StarUML`.
Belum dicatat: lisensi yang dipakai dan proyek `.mdj` mana yang aktif.

---

← `jaamsim.md` · → `notion.md`
