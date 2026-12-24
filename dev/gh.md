# gh

> GitHub CLI: membuat/melihat pull request, mengecek CI, dan membuat repo dari terminal, tanpa membuka browser.

gh 2.46.0 (apt Ubuntu). Login ke `github.com` sebagai `FrenaldyH`; token tersimpan di keyring sistem; protokol git `ssh`;
scope token: `admin:public_key`, `gist`, `read:org`, `repo`. Pelengkap [git](git.md), bukan penggantinya.

---

## 1. Peta konsep

| | `git` | `gh` |
|---|---|---|
| Mengurus | Riwayat commit, branch, push/pull | Hal khas GitHub: PR, issue, CI, repo |
| Autentikasi | Kunci SSH (`ssh -T git@github.com`) | Token API (`gh auth status`) |
| Bila gagal | `Permission denied (publickey)` | `token ... is invalid` |

Keduanya terpisah: pada 7 Des 2026 token `gh` kedaluwarsa tetapi `git push` lewat SSH tetap lancar.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Cek status login | `gh auth status` |
| Login / login ulang | `gh auth login -h github.com` |
| Segarkan kredensial | `gh auth refresh` |
| Buat PR dari branch saat ini | `gh pr create --base main --title "…" --body "…"` |
| Pantau CI sebuah PR sampai selesai | `gh pr checks --watch` |
| Daftar / status PR | `gh pr list` · `gh pr status` |
| Pindah ke branch sebuah PR | `gh pr checkout <nomor>` |
| Tutup PR | `gh pr close <nomor>` |
| Lihat repo | `gh repo view <pemilik>/<nama>` |
| Buat repo | `gh repo create <nama> --private` (butuh token valid; belum saya coba lewat gh) |

Dua perintah `gh pr create` dan `gh pr checks --watch` sudah saya pakai nyata (laporan akhir PBKK).

---

## 3. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `The token in .../hosts.yml is invalid` | Token kedaluwarsa/dicabut | `gh auth login -h github.com`, lalu `gh auth status` |
| `Could not resolve to a Repository` | Repo tidak ada, atau token tak punya akses (bukan selalu "tidak ada") | Cek nama; login ulang dulu bila token invalid |
| `gh pr create` minta memilih tujuan | Banyak remote atau branch belum di-push | `git push -u origin <branch>` lalu ulangi |
| `git push` ditolak padahal `gh` normal | Masalah kunci SSH, bukan token | `ssh -T git@github.com` |

---

## 4. Jebakan

- Token `gh` dan kunci SSH adalah dua kredensial berbeda; yang satu lancar tidak menjamin yang lain.
- `gh pr create` hanya membuat PR; branch harus sudah ada di remote.
- Membuat repo **public** secara tidak sengaja membuka isinya; pakai `--private` bila ragu.
- `gh auth login` interaktif (perlu terminal biasa), tidak bisa dijalankan dari sesi non-interaktif.

---

## 5. Di setup saya

Akun `FrenaldyH` · protokol `ssh` · token di keyring · dicek 21 Des 2026: login valid.
Repo yang sudah ter-push: `tools-frenaldy` (catatan ini), lihat [git](git.md) untuk alur commit.

---

← `peacock.md` · → `postman.md`
