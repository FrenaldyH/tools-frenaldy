# node

> Runtime JavaScript di luar browser + ekosistem paketnya (npm/pnpm). Dasar kerja frontend & tooling JS saya.

---

# 🎯 Tujuan

Menjalankan JavaScript di luar browser (server, CLI, build tool), dan mengelola
dependensi proyek lewat **package manager** (npm/pnpm/yarn).

---

# 🤔 Kapan saya menggunakannya?

- Proyek frontend (React/Vite, dll) & tooling build.
- Skrip otomasi berbasis JS (mis. `notion-automation`).
- Menjalankan CLI berbasis npm lewat `npx`.

---

# ❌ Kapan TIDAK digunakan?

- Tugas CPU-berat/konkuren tinggi → bahasa terkompilasi (Go) lebih pas.
- Skrip sistem sederhana → shell/python sudah cukup.

---

# 🧠 Mental Model

```
   package.json ──manifest proyek (nama, script, daftar dependensi)
   node_modules ──dependensi ter-download (LOKAL per-proyek, jangan di-commit)
   nvm          ──pengatur versi Node (ganti-ganti v20/v22/v24)
```

- **node** = mesin yang menjalankan JS.
- **npm/pnpm** = pengunduh & pengelola dependensi (CLI global).
- **library** (React, dll) = **bukan** tool global — ia tinggal di `node_modules`
  proyek, di-`import` di kode. (Makanya library tak masuk `~/Tools`.)

Analogi: `node` = kompor; `npm` = tukang belanja bahan; `node_modules` = kulkas
**dapur ini saja**; `nvm` = memilih model kompor mana yang dipakai.

---

# ⚙️ Konfigurasi Saya

Node **v24.18.1** (dikelola lewat **nvm**), dengan **npm 11** & **pnpm 11**.
nvm memungkinkan berganti versi Node per-proyek.

```bash
node --version
nvm ls              # daftar versi Node terpasang
nvm use 22          # pindah ke Node 22 (mis. untuk proyek tertentu)
```

---

# ⭐ Level 1 (Wajib)

```bash
node app.js               # jalankan file JS
npm init -y               # buat package.json cepat
npm install <paket>       # pasang dependensi (lokal, masuk node_modules)
npm install               # pasang semua dari package.json
npm run <script>          # jalankan script di package.json
```

---

# 🚀 Level 2 (Sering)

## pnpm (lebih hemat & cepat)

```bash
pnpm install
pnpm add <paket>
pnpm run <script>
```

Kenapa lebih hemat? pnpm menyimpan paket **sekali** di store global lalu
mem-*hardlink* ke tiap proyek — tak menggandakan `node_modules` berulang.

## Jalankan CLI tanpa install permanen

```bash
npx <cli>                 # mis. npx create-vite@latest
```

## Global vs lokal

```bash
npm install -g <cli>      # global: jadi command sistem
npm install <paket>       # lokal: hanya untuk proyek ini (default & disarankan)
```

---

# 💻 Workflow

`npm init` (atau clone) → `npm install` → kerjakan → `npm run dev`/`build`.
Ganti versi Node bila perlu: `nvm use <versi>`.

---

# 🤝 Integrasi

## Proyek frontend

Package manager inilah yang menarik framework (React, Vite, dll) ke dalam
`node_modules` proyek. Framework itu **dependensi proyek**, bukan tool global —
jadi didokumentasikan di level proyek (`package.json`), bukan di `~/Tools`.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Meng-commit `node_modules/` ke git.

Ia besar & bisa dibangun ulang dari `package.json`. Masukkan ke `.gitignore`;
cukup commit `package.json` + lockfile.

## Salah

Mencampur package manager (npm + pnpm) di satu proyek.

Lockfile bentrok. Pilih satu (mis. pnpm) dan konsisten.

## Salah

`install -g` untuk hal yang sebenarnya dependensi proyek.

Default-nya lokal. Global hanya untuk CLI yang dipakai lintas-proyek.

---

# 🎨 Filosofi Saya

Dependensi **lokal per-proyek** menjaga tiap proyek reproducible & tak saling
mengganggu. Global sehemat mungkin. Versi Node dikelola nvm agar tiap proyek
bisa pakai versi yang tepat tanpa konflik.

---

# 🧠 Tips

Untuk proyek baru, pertimbangkan **pnpm** (hemat disk & cepat). Dan simpan
`node_modules` selalu di `.gitignore` — jangan pernah masuk repo.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Jalankan JS | `node app.js` |
| Buat manifest | `npm init -y` |
| Pasang dependensi | `npm install <paket>` |
| Pasang semua | `npm install` |
| Jalankan script | `npm run <script>` |
| Pakai pnpm | `pnpm install` / `pnpm add <paket>` |
| CLI sekali jalan | `npx <cli>` |
| Ganti versi Node | `nvm use <versi>` |

---

# 📖 Sebelumnya

← `go.md`

---

# 📖 Selanjutnya

→ `python.md`
