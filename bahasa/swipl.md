# swipl

> SWI-Prolog: bahasa logika. Program berisi fakta dan aturan, lalu mesin mencari semua jawaban yang bisa dibuktikan.

SWI-Prolog 11.0.2, **hanya lewat Docker** (image `swipl:stable`, 468 MB). Belum terpasang native; kalau perlu:
`sudo apt install swi-prolog-nox` (versi apt 9.2.9, lebih lama).

---

## 1. Peta konsep

| Istilah | Artinya | Contoh |
|---|---|---|
| fakta | hal yang dianggap benar | `subkelas('BusKota', 'AngkutanJalan').` |
| aturan | benar *jika* badannya terbukti (`:-` = "jika", `,` = "dan", `;` = "atau") | `leluhur(K, L) :- subkelas(K, I), leluhur(I, L).` |
| query | pertanyaan di prompt `?-` | `?- leluhur('BusKota', X).` |
| unifikasi | mencocokkan dua term sampai sama, sambil mengisi variabel | `f(X, b) = f(a, Y)` → `X = a, Y = b` |
| backtracking | kalau satu jalan gagal, mundur dan coba klausa berikutnya | tekan `;` untuk jawaban lain |
| `\+` | *negation as failure*: benar jika **tidak bisa dibuktikan** (dunia tertutup) | `\+ akses(J, ya)` |
| tabling | simpan jawaban yang sudah ditemukan; rekursi di graf bersiklus jadi berhenti | `:- table jarak(_, _, min).` |

Huruf besar/`_` di awal = variabel. Huruf kecil atau `'kutip'` = konstanta (atom).

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Muat file, masuk prompt | `docker run --rm -it -v "$PWD":/w -w /w swipl:stable swipl file.pl` |
| Jalankan satu goal lalu keluar | `docker run --rm -v "$PWD":/w -w /w swipl:stable swipl -g 'cq(5)' -t halt file.pl` |
| Muat ulang setelah edit | `?- make.` |
| Jawaban berikutnya / berhenti | `;` / `Enter` |
| Semua jawaban dalam list | `?- findall(X, leluhur('BusKota', X), L).` |
| Lihat isi predikat yang termuat | `?- listing(leluhur).` |
| Telusuri langkah demi langkah | `?- trace, leluhur('BusKota', X).` lalu `notrace.` |
| Cek tipe aritmetika | `?- X is 7 * 60 + 26.` |
| Keluar | `?- halt.` atau `Ctrl+D` |

Kalau sudah native: ganti awalan `docker run ... swipl:stable` dengan `swipl` saja.

---

## 3. Tiga tanda sama dengan

| Tulisan | Arti | Contoh |
|---|---|---|
| `=` | unifikasi, tidak menghitung | `X = 1 + 2` → `X = 1+2` (term, bukan 3) |
| `is` | hitung kanan, ikat ke kiri | `X is 1 + 2` → `X = 3` |
| `=:=` | bandingkan dua angka, keduanya harus sudah terisi | `3 =:= 1 + 2` → `true` |
| `==` | identik tanpa mengikat variabel | `X == Y` → `false` bila belum sama |

---

## 4. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Clauses of foo/2 are not together in the source-file` | fakta sejenis terpisah oleh predikat lain | dekatkan, atau `:- discontiguous foo/2.` |
| `Unknown procedure: foo/2` | salah nama/jumlah argumen, atau file belum dimuat | `?- listing(foo).`, cek arity |
| Query tidak pernah selesai | rekursi masuk siklus (A → B → A) | `:- table pred/N.` atau batasi kedalaman |
| `Arguments are not sufficiently instantiated` | `is`/`>` dipakai pada variabel kosong | isi variabelnya dulu (urutan goal) |
| Hasil tidak berubah setelah edit | file belum disimpan / belum `make.`, atau tabel jawaban lama | simpan, `make.`, `abolish_all_tables.` |
| `Singleton variables: [X]` (peringatan) | variabel hanya muncul sekali, biasanya salah ketik | perbaiki, atau ganti `_X` / `_` |

---

## 5. Jebakan

- Setiap klausa diakhiri titik `.`. Lupa titik → error di baris **berikutnya**.
- `Bus` adalah variabel, bukan nama. Konstanta berhuruf besar harus dikutip: `'Bus'`.
- `\+` menganggap yang tidak tercatat sebagai salah. "Tidak tahu" perlu nilai sendiri (mis. `belum_tercatat`).
- Urutan klausa dan goal menentukan hasil pertama dan bisa membuat rekursi kiri tidak berhenti.
- `assertz` mengubah database saat jalan; `make.` tidak menghapusnya → `retractall` dulu.
- Container `--rm` tidak menyimpan apa pun selain yang ada di folder yang di-mount (`-v "$PWD":/w`).

---

## 6. Di setup saya

| Proyek | Pakai |
|---|---|
| FP RSBP Kelompok 8 (`RSBP/Final_Project/3_prolog`) | model rule-based transit Surabaya: hierarki kelas, default/pengecualian, `rute_ke/6` rekursif, tabling CQ4; dibandingkan dengan [neo4j](../data/neo4j.md) |

Dijalankan dari folder FP: `docker run --rm -it -v "$PWD":/fp -w /fp swipl:stable swipl 3_prolog/transit.pl`.
Untuk ontologi OWL (bukan aturan Prolog), pakai [protege](../desktop/protege.md).

---

← `python.md` · → `terpasang.md`
