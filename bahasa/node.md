# node

> Runtime JavaScript di luar browser + package manager (npm/pnpm). Dasar frontend dan tooling JS saya.

Node v24.18.1 (lewat **nvm**), npm 11, pnpm 11. Library (React, Vite, Tailwind) adalah dependensi **proyek**, jadi
dicatat di proyek masing-masing, bukan di `~/Tools`.

---

## 1. Peta konsep

```
package.json       manifest: nama, script, daftar dependensi
package-lock.json  versi pasti setiap dependensi → COMMIT
node_modules/      unduhan dependensi, lokal per proyek → JANGAN commit
nvm                pemilih versi Node
```

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Pasang semua dependensi | `npm install` |
| Pasang persis sesuai lockfile (CI/VPS) | `npm ci` |
| Tambah dependensi / dev-dependency | `npm install x` / `npm install -D x` |
| Jalankan script | `npm run dev` / `npm run build` |
| Teruskan argumen ke script | `npm run dev -- --port 5173` |
| CLI sekali jalan | `npx <cli>` (mis. `npx create-vite@latest`) |
| Paket yang usang | `npm outdated` |
| pnpm (hemat disk: satu store, di-hardlink) | `pnpm install` / `pnpm add x` |
| Versi Node | `nvm ls` · `nvm use 22` |

---

## 3. Jebakan

- `nvm use` hanya berlaku di terminal itu; terminal baru kembali ke versi terbaru yang terpasang ([bash](../terminal/bash.md)).
- `node_modules/` ter-commit → besar dan bisa dibangun ulang; masukkan `.gitignore`.
- Mencampur npm dan pnpm di satu proyek → lockfile bentrok; pilih satu.
- `npm install -g` untuk dependensi proyek → default lokal; global hanya untuk CLI lintas-proyek.
- Proses `npm run dev` yang tertinggal masih memegang port → `ss -ltnp | grep 5173`, lalu `kill <PID>`.

---

## 4. Di proyek saya

| Proyek | Pakai |
|---|---|
| Patih web (`topik2/patih/web`) | React 19 + TypeScript + Tailwind 4 + Vite 8, npm; dev server proxy ke router Go |
| wails | frontend app desktop ([wails](../dev/wails.md)) |
| notion-automation | skrip otomasi JS |

---

← `go.md` · → `python.md`
