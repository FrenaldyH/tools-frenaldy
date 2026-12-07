# protege

> Editor ontologi OWL (GUI, Java) dari Stanford — membuat class, property, individual, lalu menalar dan meng-query-nya.

---

# 🎯 Tujuan

Membangun dan memeriksa **ontologi**: model pengetahuan formal berisi
class, object property, data property, dan individual.

Protégé juga membawa **reasoner** (HermiT, ELK) untuk mengecek konsistensi
dan menyimpulkan fakta baru, serta tab **SPARQL Query** untuk mengambil data.

Dipakai di kuliah RSBP (TM-05 sampai TM-08).

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Membuat atau mengedit file ontologi `.owl` / `.ttl`.
- Ingin mengecek apakah ontologi konsisten (reasoner).
- Ingin melihat fakta yang disimpulkan, bukan hanya yang ditulis.
- Ingin mencoba query SPARQL terhadap ontologi.

---

# ❌ Kapan TIDAK digunakan?

Protégé bukan:

- Database graf → gunakan Neo4j (materi RSBP TM-10).
- Triple store untuk data besar → gunakan GraphDB / Apache Jena Fuseki.
- Alat otomasi/skrip → gunakan library Python seperti `owlready2` atau `rdflib`.

Protégé adalah **editor**, cocok untuk ontologi berukuran kecil sampai sedang.

---

# 🧠 Mental Model

```
   Saya klik di GUI (class, property, individual)
            │
            ▼
   Aksioma OWL disimpan di memori (OWL API)
            │
            ├──► Reasoner (HermiT) ──► fakta disimpulkan (latar kuning)
            │
            ├──► Tab SPARQL Query ──► hanya membaca aksioma yang DITULIS
            │
            ▼
   File → Save  →  file .owl (RDF/XML) / .ttl (Turtle)
```

Ontologi pada dasarnya adalah **kumpulan triple** (subjek, predikat, objek).

Protégé hanya memberi tampilan GUI di atasnya; isi filenya tetap teks RDF biasa.

---

# ⚙️ Konfigurasi Saya

Lokasi instalasi (bukan lewat apt, tapi tarball resmi dari GitHub):

```
~/.local/opt/Protege-5.6.9/
```

Shortcut perintah (symlink ke `run.sh`):

```
~/.local/bin/protege -> ~/.local/opt/Protege-5.6.9/run.sh
```

| Bagian | Isi |
|--------|-----|
| `jre/` | Java bawaan Protégé (tidak memakai Java sistem) |
| `plugins/` | HermiT, ELK, SPARQL Query, DL Query, OntoGraf, OWLViz, SWRLTab, Explanation |
| `conf/jvm.conf` | Pengaturan memori (`max_heap_size`) |
| `~/.Protege/` | Preferensi user (dibuat saat pertama kali jalan) |

---

# ⭐ Level 1 (Wajib)

## Menjalankan Protégé

```bash
protege
```

---

## Membuka & menyimpan ontologi

Menu **File → Open…** lalu **File → Save** (Ctrl+S).

Protégé **tidak menyimpan otomatis**.

---

## Atur Ontology IRI

Tab **Active ontology** → isian **Ontology IRI**.

IRI ini nanti menjadi `PREFIX` di SPARQL (tambahkan `#` di akhir).

---

## Membuat entitas

| Mau membuat | Tempat |
|-------------|--------|
| Class | Entities → Classes |
| Object property | Entities → Object properties |
| Data property | Entities → Data properties |
| Individual | Entities → Individuals |

---

## Menjalankan reasoner

**Reasoner → HermiT** → **Reasoner → Start reasoner**.

Setelah mengubah ontologi: **Reasoner → Synchronize reasoner**.

---

# 🚀 Level 2 (Sering)

## Query SPARQL

**Window → Tabs → SPARQL Query** → tulis query → **Execute**.

---

## Bikin hierarki class sekaligus

**Tools → Create class hierarchy…** → satu nama per baris, **Tab** = subclass.

---

## Visualisasi ontologi sebagai graf

**Window → Tabs → OntoGraf**.

Bagus untuk demo atau screenshot laporan.

---

## Menambah memori (ontologi besar)

Edit `conf/jvm.conf`, buka komentar:

```
max_heap_size=8G
```

---

# 💻 Workflow

Tentukan pertanyaan yang harus dijawab ontologi

↓

Buat class → object property → data property → individual

↓

**Start reasoner** → pastikan tidak inkonsisten

↓

Tab **SPARQL Query** → uji pertanyaan tadi

↓

**File → Save** (.owl)

---

# 🤝 Integrasi

## owlready2 / rdflib (Python)

File `.owl` yang disimpan Protégé bisa dibaca Python:

```python
from rdflib import Graph
g = Graph(); g.parse("ontologi.owl", format="xml")
```

`owlready2` bahkan membawa HermiT yang sama untuk reasoning dari skrip.

---

## Java

Protégé membawa `jre/` sendiri, jadi tidak bergantung pada Java sistem.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

PREFIX di SPARQL tidak sama persis dengan Ontology IRI (lupa `#`).

Query **tidak error**, tapi hasilnya kosong.

---

## Salah

Mengira hasil reasoner ikut muncul di tab SPARQL Query.

Plugin SPARQL membaca aksioma yang **ditulis** saja; fakta berlatar kuning
(hasil reasoner) tidak ikut di-query.

---

## Salah

Mengisi angka sebagai string (`"2020"`), lalu memakai `FILTER (?x > 2015)`.

Pilih **Type** `xsd:integer` saat mengisi Data property assertion.

---

## Salah

Menganggap dua nama individual otomatis berarti dua benda berbeda.

OWL tidak punya *unique name assumption* — nyatakan **Different Individuals**
kalau perbedaan itu penting (misalnya untuk property Functional).

---

# 🧠 Tips

Simpan dengan **File → Save** setiap selesai satu langkah besar,
dan jalankan reasoner sesering mungkin: inkonsistensi lebih mudah
dilacak saat perubahannya masih sedikit.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Menjalankan Protégé | `protege` |
| Simpan ontologi | File → Save (Ctrl+S) |
| Ganti IRI | Active ontology → Ontology IRI |
| Buat class/property/individual | Entities → (sub-tab terkait) |
| Cek konsistensi | Reasoner → Start reasoner |
| Query | Window → Tabs → SPARQL Query |
| Lihat graf | Window → Tabs → OntoGraf |
| Tambah memori | `conf/jvm.conf` → `max_heap_size` |

---

# 📖 Sebelumnya

← `workspace-switching.md`

---

# 📖 Selanjutnya

→ `blender.md`
