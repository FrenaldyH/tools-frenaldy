# jq

> Pemroses JSON di terminal: ambil, saring, dan ubah bentuk JSON lewat pipe.

Terpasang di `/usr/bin/jq`, tanpa konfigurasi.

---

## 1. Peta konsep

Filter = alamat di dalam JSON: `.` seluruh input · `.a.b` field bertingkat · `.arr[]` tiap elemen · `|` sambung filter.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Rapikan (pretty-print) | `jq . file.json` |
| Ambil field | `jq '.user.name' file.json` |
| Tiap elemen array | `jq '.items[]'` |
| Teks polos tanpa tanda kutip (untuk skrip) | `jq -r '.name'` |
| Saring | `jq '.items[] \| select(.active)'` |
| Ambil satu field dari tiap elemen | `jq '.items \| map(.name)'` |
| Hitung | `jq '.items \| length'` |
| Bentuk objek baru | `jq '{text, language}'` |
| Satu baris (compact) | `jq -c .` |
| Respon API | `curl -s <url> \| jq '.data'` |

---

## 3. Jebakan

- Filter selalu dalam tanda kutip tunggal (`'...'`), kalau tidak shell salah tafsir `[]` dan `|`.
- `parse error: Invalid numeric literal` = input bukan JSON (mis. server membalas teks/HTML error). Cek dulu dengan `head -c 300`.
- String untuk skrip masih bertanda kutip → tambahkan `-r`.

---

## 4. Di proyek saya

Patih: `curl ... -F response_format=verbose_json | jq '{text, language}'` untuk hasil whisper.

---

← `curl.md` · → `ffmpeg.md`
