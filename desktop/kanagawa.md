# kanagawa

> Tema tampilan laptop: warna Kanagawa di terminal dan editor, aksen biru di GNOME, wallpaper lukisan Jepang (Hokusai, Hiroshige).

Dipasang 24 Des 2026. Skrip pembingkai: [bingkai.py](kanagawa/bingkai.py).

---

## 1. Yang dipakai

| Bagian | Nilai sekarang | Sebelumnya |
|---|---|---|
| WezTerm | `Kanagawa (Gogh)` | sama |
| VS Code (profil Default) | tema `Kanagawa` (`qufiwefefwoyn.kanagawa` 1.5.1, isinya hanya warna) | `Catppuccin Frappé` |
| GNOME aksen / GTK / ikon | `blue` / `Yaru-blue-dark` / `Yaru-blue-dark` | `slate` / `Yaru-sage-dark` / `Yaru-sage-dark` |
| Wallpaper | folder `~/Pictures/Kanagawa/wallpaper`, ganti tiap 1 jam | Bing dan Unsplash, tiap 5 menit |
| Dock | sembunyi otomatis (`dock-fixed false`) | selalu tampil |
| Panel Vitals | CPU, RAM, suhu | 8 sensor |

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Lukisan berikutnya / sebelumnya | `variety -n` / `variety -p` |
| Pasang lukisan tertentu | `variety --set ~/Pictures/Kanagawa/wallpaper/ombak-besar.jpg` |
| Ganti selang waktu (detik) | `variety --set-option change_interval 1800` |
| Berhenti berganti / lanjut | `variety --toggle-pause` |

---

## 3. Cara mengganti

**Menambah gambar:** taruh di `~/Pictures/Kanagawa/asli/`, lalu `python3 ~/Tools/desktop/kanagawa/bingkai.py`.
Membuang: hapus berkasnya di `asli/` **dan** `wallpaper/`.

**Lebih terang/gelap, latar lain:** ubah `BRIGHTNESS`, `BACKGROUND`, atau `ART_MAX` di `bingkai.py`, lalu jalankan lagi.
Wallpaper baru terlihat setelah `variety -n`.

**Kembali ke foto Bing/Unsplash:** Variety → Preferences → centang Bing/Unsplash, hilangkan centang folder Kanagawa.

**Warna GNOME:** Settings → Appearance → Accent color. Atau:

```bash
gsettings set org.gnome.desktop.interface accent-color slate    # blue, teal, green, purple, ...
gsettings set org.gnome.desktop.interface gtk-theme Yaru-sage-dark
gsettings set org.gnome.desktop.interface icon-theme Yaru-sage-dark
```

**Tema VS Code:** `Ctrl+K Ctrl+T`, pilih dari daftar (panah untuk pratinjau).

**Tema terminal:** `config.color_scheme` di `~/.config/wezterm/wezterm.lua`, lalu `Ctrl+Shift+R`.

**Dock:** `gsettings set org.gnome.shell.extensions.dash-to-dock dock-fixed true` (selalu tampil) / `false`.

**Panel Vitals:** klik indikatornya, lalu klik sensor untuk menyematkan atau melepas.

---

## 4. Kembali sepenuhnya

```bash
I=org.gnome.desktop.interface
gsettings set $I accent-color slate; gsettings set $I gtk-theme Yaru-sage-dark; gsettings set $I icon-theme Yaru-sage-dark
gsettings set org.gnome.shell.extensions.dash-to-dock dock-fixed true
gsettings --schemadir ~/.local/share/gnome-shell/extensions/Vitals@CoreCoding.com/schemas set org.gnome.shell.extensions.vitals hot-sensors \
  "['__temperature_max__', '_memory_usage_', '_system_uptime_', '_system_load_1m_', '__network-tx_max__', '__network-rx_max__', '_processor_usage_', '_processor_frequency_']"
variety --quit
cp ~/.config/variety/variety.conf.bak-2026-12-24 ~/.config/variety/variety.conf
setsid -f variety >/dev/null 2>&1
```

VS Code: `Ctrl+K Ctrl+T` → `Catppuccin Frappé`.

---

## 5. Sumber gambar (Wikimedia Commons)

| Berkas | Lisensi | Halaman |
|---|---|---|
| ombak-besar.jpg | Public domain | https://commons.wikimedia.org/wiki/File:Tsunami_by_hokusai_19th_century.jpg |
| badai-di-bawah-puncak.jpg | Public domain | https://commons.wikimedia.org/wiki/File:Rainstorm_Beneath_the_Summit_by_Hokusai_(Shimane_Art_Museum).jpg |
| hujan-shono.jpg | Public domain | https://commons.wikimedia.org/wiki/File:Hiroshige,_Travellers_surprised_by_sudden_rain.jpg |
| senja-numazu.jpg | CC0 | https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E6%B5%B7%E9%81%93%E4%BA%94%E5%8D%81%E4%B8%89%E6%AC%A1_%E6%B2%BC%E6%B4%A5-Numazu_MET_DP122893.jpg |
| bulan-ishiyama.jpg | CC0 | https://commons.wikimedia.org/wiki/File:%E8%BF%91%E6%B1%9F%E5%85%AB%E6%99%AF%E4%B9%8B%E5%86%85_%E7%9F%B3%E5%B1%B1%E7%A7%8B%E6%9C%88-The_Autumn_Full_Moon_at_Ishiyama_MET_DP122131.jpg |
| kanbara.jpg | Public domain | https://commons.wikimedia.org/wiki/File:Kanbara_LCCN2009615497.jpg |
| mishima.jpg | CC0 | https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E6%B5%B7%E9%81%93%E4%BA%94%E5%8D%81%E4%B8%89%E6%AC%A1_%E4%B8%89%E5%B3%B6-Mishima_MET_DP122892.jpg |

---

← `grid-overview.md` · → `panel-pintas.md`
