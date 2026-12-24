# peacock

> Ekstensi VS Code yang memberi tiap proyek warna jendela sendiri, plus perintah `warna` buatan sendiri agar warnanya tidak pernah kembar.

Peacock 4.5.1. Skrip: [peacock/warna](peacock/warna), dipasang sebagai symlink di `~/.local/bin/warna`.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Lihat semua proyek dan warnanya | `warna` |
| Beri folder ini warna acak yang unik | `warna acak` |
| Beri folder lain warna acak | `warna acak ~/Workspace/Work/Career` |
| Ganti semua yang kembar | `warna perbaiki` |
| Pilih warna sendiri | `Ctrl+Shift+P` → "Peacock: Change to a Favorite Color" |

---

## 2. Cara kerjanya

```
buka folder ──► sudah punya peacock.color? ──ya──► dibiarkan
                          └─tidak─► ambil warna berikutnya dari peacock.favoriteColors ──► simpan di .vscode/settings.json
```

- Peacock memakai penghitung dan **tidak** memeriksa warna proyek lain, jadi ia sendiri tidak bisa menjamin unik.
- `warna` membaca warna semua proyek yang dikenal VS Code (juga yang di server), membuat 400 warna redup acak, lalu mengambil salah satu dari 12 yang
  paling jauh bedanya. Jaraknya dihitung di OKLab, ruang warna yang mengikuti mata.
- Setiap `acak` dan `perbaiki` juga mengisi ulang daftar favorit dengan 9 warna yang belum dipakai, supaya proyek baru langsung unik.

---

## 3. Jebakan

- Unik kodenya tidak selalu beda di mata: di atas ±20 proyek warnanya mulai mirip, dan skrip memberi tahu bila itu terjadi.
- Antreannya 9 warna. Lebih dari 9 proyek baru sejak `warna` terakhir dijalankan → mulai mengulang; jalankan `warna perbaiki`.
- Warna proyek di server hanya dibaca, tidak diubah. Ganti dari jendela VS Code-nya.
- `.vscode/settings.json` yang berisi komentar tidak diubah, agar komentarnya tidak hilang.
- Jendela yang terbuka belum berubah → `Ctrl+Shift+P` → "Reload Window".

---

## 4. Di setup saya

Pengaturan di `~/.config/Code/User/settings.json` (`peacock.…`), berlaku di semua profil lewat `workbench.settings.applyToAllProfiles`, asalkan Peacock terpasang di
profil itu: `code --install-extension johnpapa.vscode-peacock --profile "<nama>"`. Sebelum diubah skrip, berkas itu disalin ke `settings.json.bak-warna`.
Uji skrip: `peacock/warna.test.sh` (memakai folder tiruan).

---

← `code.md` · → `gh.md`
