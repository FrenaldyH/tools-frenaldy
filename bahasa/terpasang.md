# terpasang

> Inventaris semua bahasa pemrograman di laptop ini: yang sengaja dipakai, dan yang ikut terpasang sebagai dependensi.

Dicek 15 Des 2026. Ulangi pengecekan dengan perintah di bagian 2.

---

## 1. Daftar

| Bahasa | Versi | Sumber | Status |
|---|---|---|---|
| Python | 3.14.4 (+ 3.10) | apt (sistem); `python3.10` dipasang manual | [python](python.md) |
| JavaScript (Node) | 24.18.1, npm 11.16.0, pnpm | nvm | [node](node.md) |
| Go | 1.26.8 | apt `golang-go` (`/usr/lib/go-1.26`) | [go](go.md) |
| Prolog | SWI-Prolog 11.0.2 | Docker `swipl:stable`, tidak native | [swipl](swipl.md) |
| Bash | 5.3.9 | sistem | [bash](../terminal/bash.md) |
| C / C++ | gcc/g++ 15.2.0 | apt `build-essential`, `g++` (manual) | belum dicatat |
| Java | JRE 17 (default), 8, 25 | apt `openjdk-17-jre`, `openjdk-8-jre` (manual); 25 dari `default-jre` | belum dicatat; **tanpa `javac`** (hanya bisa menjalankan, tidak mengompilasi) |
| PHP | 8.5.4 (CLI) | apt `php`, `php-cli`, ekstensi `mysql`, `sqlite3`, `curl`, `mbstring`, `xml`, `zip` (manual) | belum dicatat; dipakai tugas Laravel PBKK |
| Ruby | 3.3.8 | dependensi, ditarik `texlive-pictures` (TeX Live) | tidak dipakai langsung |
| Perl | 5.40.1 | bawaan sistem (banyak skrip Ubuntu bergantung padanya) | tidak dipakai langsung |
| Tcl | 8.6 (`tclsh`) | dependensi, ditarik `usb-modeswitch` | tidak dipakai langsung |

Tidak ada: Rust (`rustc`), Clang, Lua, .NET (`dotnet`), klien `sqlite3`.

---

## 2. Cek ulang

| Saya ingin... | Perintah |
|---|---|
| Versi satu bahasa | `python3 --version` · `node -v` · `go version` · `java -version` · `gcc --version` · `php -v` · `ruby -v` · `perl -v` · `echo 'puts $tcl_version' \| tclsh` |
| Apakah ada di `PATH` | `command -v rustc clang lua dotnet` (tidak keluar apa-apa = tidak ada) |
| Paket yang sengaja saya pasang | `apt-mark showmanual \| grep -E '^(php\|openjdk\|golang\|python3\|g\+\+)'` |
| Siapa yang menarik sebuah paket | `apt-cache rdepends --installed ruby` |
| Java mana yang aktif / ganti | `update-alternatives --display java` / `sudo update-alternatives --config java` |

---

## 3. Jebakan

- Menghapus paket "dependensi" (Ruby, Tcl, Perl) ikut menghapus paket yang membutuhkannya. Lihat `apt-cache rdepends --installed` dulu.
- `java` ada, `javac` tidak: kompilasi Java butuh `openjdk-<versi>-jdk`.
- Python 3.10 dan 3.14 hidup berdampingan; `python3` = 3.14. Buat venv dengan versi eksplisit: `python3.10 -m venv .venv`.
- Node dari nvm hanya ada di shell interaktif (`PATH`-nya dipasang di `.bashrc`, lihat [bash](../terminal/bash.md)); skrip `systemd`/cron tidak melihatnya.

---

← `swipl.md` · → `README.md` (indeks)
