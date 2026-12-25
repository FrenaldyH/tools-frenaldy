# peacock

> Ekstensi VS Code yang memberi tiap proyek warna jendela sendiri, plus perintah `peacock-…` buatan sendiri agar warnanya tidak pernah kembar.

Peacock 4.5.1. Skrip: [peacock/peacock.py](peacock/peacock.py), dipasang sebagai tiga symlink di `~/.local/bin/`; nama yang dipanggil menentukan tindakannya.
Ketik `peacock` lalu `Tab` untuk melihat ketiganya.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Lihat semua proyek dan warnanya | `peacock-list` |
| Beri folder ini warna acak yang unik | `peacock-shuffle` |
| Beri folder lain warna acak | `peacock-shuffle ~/Workspace/Work/Career` |
| Ganti semua yang kembar | `peacock-fix` |
| Pilih warna sendiri | `Ctrl+Shift+P` → "Peacock: Change to a Favorite Color" |

---

## 2. Cara kerjanya

```
buka folder ──► sudah punya peacock.color? ──ya──► dibiarkan
                          └─tidak─► ambil warna berikutnya dari peacock.favoriteColors ──► simpan di .vscode/settings.json
```

- Peacock memakai penghitung dan **tidak** memeriksa warna proyek lain, jadi ia sendiri tidak bisa menjamin unik.
- Skrip membaca warna semua proyek yang dikenal VS Code (juga yang di server), membuat 400 warna redup acak, lalu mengambil salah satu dari 12 yang
  paling jauh bedanya. Jaraknya dihitung di OKLab, ruang warna yang mengikuti mata.
- Setiap `peacock-shuffle` dan `peacock-fix` juga mengisi ulang daftar favorit dengan 9 warna yang belum dipakai, supaya proyek baru langsung unik.

---

## 3. Jebakan

- Unik kodenya tidak selalu beda di mata: di atas ±20 proyek warnanya mulai mirip, dan skrip memberi tahu bila itu terjadi.
- Antreannya 9 warna. Lebih dari 9 proyek baru sejak daftar itu terakhir diisi ulang → mulai mengulang; jalankan `peacock-fix`.
- Warna proyek di server hanya dibaca, tidak diubah. Ganti dari jendela VS Code-nya.
- `.vscode/settings.json` yang berisi komentar tidak diubah, agar komentarnya tidak hilang.
- Jendela yang terbuka belum berubah → `Ctrl+Shift+P` → "Reload Window".

---

## 4. Di setup saya

Pengaturan di `~/.config/Code/User/settings.json` (`peacock.…`), berlaku di semua profil lewat `workbench.settings.applyToAllProfiles`, asalkan Peacock terpasang di
profil itu: `code --install-extension johnpapa.vscode-peacock --profile "<nama>"`. Sebelum diubah skrip, berkas itu disalin ke `settings.json.bak-peacock`.
Uji skrip: `peacock/peacock.test.sh` (memakai folder tiruan).

---

← `code.md` · → `gh.md`
