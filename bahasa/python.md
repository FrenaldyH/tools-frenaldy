# python

> Bahasa interpreted serbaguna. Di Ubuntu modern paket **selalu** dipasang di venv (PEP 668 memblokir `sudo pip`).

Python 3.14.4 + pip dari sistem.

---

## 1. Peta konsep

venv = kotak pasir berisi Python + pip sendiri; paket di dalamnya tidak menyentuh Python OS. Buang kotaknya (`rm -rf .venv`),
sistem tetap bersih. Satu proyek, satu venv.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Jalankan skrip / REPL / modul | `python3 skrip.py` / `python3` / `python3 -m http.server` |
| Buat venv | `python3 -m venv .venv` |
| Aktifkan / keluar | `source .venv/bin/activate` / `deactivate` |
| Tanpa activate | `.venv/bin/pip install x` · `.venv/bin/python skrip.py` |
| Pasang / versi tertentu / upgrade | `pip install x` / `pip install x==1.2.3` / `pip install -U x` |
| Daftar / info / copot | `pip list` / `pip show x` / `pip uninstall x` |
| Catat dan pulihkan dependensi | `pip freeze > requirements.txt` / `pip install -r requirements.txt` |
| CLI Python global (venv sendiri per CLI) | `pipx install <cli>` |
| Jalankan skrip yang membaca data tak tepercaya | `python3 -I skrip.py` (mode isolasi: abaikan folder kerja dan env) |

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `externally-managed-environment` | `sudo pip` / pip sistem diblokir PEP 668 | venv; jangan `--break-system-packages` |
| Paket "tidak ada" padahal sudah dipasang | venv belum aktif | `activate`, atau panggil `.venv/bin/python` |
| Pylance menandai `import` bahkan `print` sebagai undefined | interpreter tidak ter-resolve (ekstensi rebutan) | `.vscode/settings.json`: `{"python.defaultInterpreterPath": "${workspaceFolder}/.venv/bin/python"}` lalu Restart Language Server |
| `HTTP 403` dari API padahal curl berhasil | beberapa gateway menolak User-Agent `Python-urllib` | kirim header `User-Agent` sendiri |

---

## 4. Jebakan

- `.venv/` jangan di-commit; cukup `requirements.txt`.
- Dua venv di satu proyek (`.venv/` dan `venv/`) "untuk jaga-jaga" → hanya membingungkan.
- venv tidak bisa dipindah (`mv`): shebang berisi path absolut → hapus lalu buat ulang.
- venv di `/tmp` hilang saat reboot.

---

## 5. Di proyek saya

evillimiter di venv ([evillimiter](../cyber/evillimiter.md)); skrip Patih `fetch_fleurs.py` hanya pustaka standar,
dijalankan dengan `python3 -I`.

---

← `node.md` · → `swipl.md`
