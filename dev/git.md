# git

> Version control: setiap commit adalah snapshot berlabel, jadi riwayat bisa ditelusuri, dibandingkan, dan dikembalikan.

git 2.53.0. TUI di atasnya: [lazygit](../terminal/lazygit.md).

---

## 1. Peta konsep

```
working dir ──git add──► staging ──git commit──► repository ──git push──► remote
```

Staging = keranjang: pilih perubahan mana yang masuk commit berikutnya, tidak harus semua.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Apa yang berubah / ter-stage | `git status` |
| Isi perubahan (belum / sudah stage) | `git diff` / `git diff --staged` |
| Stage berkas tertentu | `git add path/a path/b` |
| Commit | `git commit -m "feat: add login"` |
| Riwayat ringkas | `git log --oneline -10` |
| Riwayat satu berkas | `git log --oneline -- path` |
| Siapa mengubah baris ini | `git blame path` |
| Branch baru / pindah | `git switch -c fitur` / `git switch main` |
| Gabung branch | `git merge fitur` |
| Kirim / tarik | `git push` / `git pull` |
| Buang perubahan berkas (belum commit) | `git restore path` ⚠️ tidak bisa dibatalkan |
| Keluarkan dari staging | `git restore --staged path` |
| Simpan sementara | `git stash` / `git stash pop` |
| Lihat remote / ganti ke SSH | `git remote -v` / `git remote set-url origin git@github.com:USER/REPO.git` |

---

## 3. Submodule (repo di dalam repo)

Dipakai di Penelitian: `topik2/patih` adalah repo publik terpisah di dalam repo privat.

| Saya ingin... | Perintah |
|---|---|
| Status submodule | `git submodule status` |
| Commit perubahan di dalamnya | `cd topik2/patih && git add ... && git commit` |
| Geser penunjuk di repo induk | `cd ../.. && git add topik2/patih && git commit` |
| Clone beserta submodule | `git clone --recurse-submodules <url>` |

Repo induk hanya menyimpan **hash commit** submodule, jadi setiap commit di dalam submodule perlu satu commit
"geser penunjuk" di induk.

---

## 4. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Username for 'https://github.com'` lalu gagal | GitHub tidak menerima password | pakai SSH (`remote set-url` di atas) |
| Commit tidak memuat perubahan | belum `git add` | `git status` sebelum commit |
| `pathspec did not match` | path relatif terhadap repo yang salah (mis. berkas submodule dari repo induk) | `cd` ke repo yang benar |
| Rahasia ter-commit | `.gitignore` terlambat | ganti rahasianya (anggap bocor), lalu hapus dari riwayat |

---

## 5. Jebakan

- `git add .` ikut membawa berkas tak sengaja → tulis path eksplisit.
- `.env`, `node_modules/`, kunci API → `.gitignore` sejak awal.
- `git push --force` di branch bersama menimpa kerja orang → `--force-with-lease`.

---

## 6. Di setup saya

```bash
git config --global user.name "..."; git config --global user.email "..."; git config --list
```

Pesan commit bahasa Inggris, bentuk perintah: `jenis: ringkasan` (feat/fix/docs/chore/refactor), satu urusan per commit.

---

← `README.md` (indeks) · → `wails.md`
