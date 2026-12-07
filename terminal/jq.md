# jq

> Pemroses JSON di terminal — menyaring, mengubah, dan merapikan data JSON lewat pipe. Seperti `sed`/`awk`, tapi khusus JSON.

---

# 🎯 Tujuan

Membaca JSON (dari file atau pipe), lalu mengambil field tertentu, memfilter,
atau mengubah bentuknya — tanpa menulis skrip parsing manual.

---

# 🤔 Kapan saya menggunakannya?

- Menyaring respon API dari [curl](curl.md).
- Membaca file konfigurasi/JSON besar dengan rapi.
- Mengekstrak satu nilai dari struktur JSON bertingkat.

---

# ❌ Kapan TIDAK digunakan?

- Data bukan JSON (CSV, teks bebas) → pakai `awk`/`sed`/`cut`.

---

# 🧠 Mental Model

```
   JSON ──jq '<filter>'──► bagian yang Anda minta
```

Inti `jq` adalah **filter**: sebuah ekspresi yang menyatakan "ambil ini".
`.` = seluruh input; `.key` = ambil field; `.array[]` = tiap elemen array.

Analogi: `jq` itu seperti **alamat** di dalam JSON — Anda tunjuk jalannya
(`.data.user.name`), jq mengantarkan nilainya.

---

# ⚙️ Konfigurasi Saya

Tidak perlu konfigurasi. Terpasang di `/usr/bin/jq`.

---

# ⭐ Level 1 (Wajib)

```bash
jq '.' file.json               # cetak rapi (pretty-print) seluruh JSON
echo '{"a":1}' | jq '.a'       # ambil field a  → 1
jq '.user.name' file.json      # field bertingkat
jq '.items[]' file.json        # tiap elemen array
```

---

# 🚀 Level 2 (Sering)

## Gabung dengan curl

```bash
curl -s https://api/data | jq '.results[0].id'
```

## Output mentah (tanpa tanda kutip)

```bash
jq -r '.name' file.json        # -r = raw: string tanpa " " (enak untuk skrip)
```

## Filter & transformasi

```bash
jq '.items[] | select(.active == true)' file.json    # saring
jq '.items | map(.name)' file.json                   # ambil satu field dari tiap elemen
jq '.items | length' file.json                       # hitung jumlah
```

---

# 💻 Workflow

Dapat JSON (dari `curl` atau file) → `jq '<filter>'` untuk menunjuk bagian yang
dibutuhkan → tambah `-r` bila hasilnya mau dipakai di skrip.

---

# 🤝 Integrasi

## curl

Pasangan utama: [curl](curl.md) mengambil JSON dari API, `jq` menyaringnya.
`curl -s <api> | jq '.field'`.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Lupa tanda kutip pada filter → shell salah tafsir `.`/`[]`.

Selalu bungkus filter: `jq '.key'`.

## Salah

Memakai hasil string di skrip tapi masih ada tanda kutip `"`.

Tambahkan `-r` (raw output) agar string keluar polos.

---

# 🎨 Filosofi Saya

`jq` membuat JSON di terminal jadi bisa dibaca & diolah manusia. Saya pakai untuk
memahami respon API dengan cepat, bukan menebak-nebak struktur.

---

# 🧠 Tips

Bangun filter **bertahap**: mulai `jq '.'` untuk melihat struktur, lalu perdalam
(`.data`, `.data.items[]`, dst). `-r` untuk output yang akan dipakai skrip lain.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Pretty-print | `jq '.' file.json` |
| Ambil field | `jq '.key'` |
| Field bertingkat | `jq '.a.b.c'` |
| Tiap elemen array | `jq '.arr[]'` |
| Output mentah | `jq -r '.key'` |
| Saring | `jq '.arr[] \| select(.x==1)'` |
| Petakan field | `jq '.arr \| map(.name)'` |
| Hitung | `jq '.arr \| length'` |

---

# 📖 Sebelumnya

← `curl.md`

---

# 📖 Selanjutnya

Kembali ke indeks `README.md`.
