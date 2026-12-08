# blanket

> Pemutar suara ambient (hujan, ombak, api unggun, white noise); beberapa suara diputar bersamaan dengan volume sendiri-sendiri.

Pengaturan lewat gsettings, schema `com.rafaelmardojai.Blanket` (tanpa berkas config). Suara dicampur GStreamer;
play/pause juga ada di menu media GNOME.

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Buka | `blanket` (klik suara, atur slider; simpan kombinasi sebagai preset) |
| Tetap bunyi saat jendela ditutup | `gsettings set com.rafaelmardojai.Blanket background-playback true` |
| Jalan saat login | `gsettings set com.rafaelmardojai.Blanket autostart true` |
| Cegah laptop tidur saat memutar | `gsettings set com.rafaelmardojai.Blanket inhibit-suspension true` |
| Lihat semua pengaturan | `gsettings list-recursively com.rafaelmardojai.Blanket` |

---

## 2. Jebakan

- Menutup jendela menghentikan suara (karena `background-playback = false`).
- Dipakai untuk tidur tapi laptop suspend → aktifkan `inhibit-suspension`.
- Volume rendah lebih efektif: satu suara luas (hujan) + satu bertekstur (api unggun) lebih kecil.

---

## 3. Di setup saya

`autostart` false · `background-playback` false · `inhibit-suspension` false · `dark-mode` false (ikut sistem).
Preset di kunci `presets`/`active-preset`; audio kustom di `custom-audios`.

---

← `variety.md` · → `vitals.md`
