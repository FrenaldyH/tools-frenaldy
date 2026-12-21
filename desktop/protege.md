# protege

> Editor ontologi OWL (GUI, Java, Stanford): class, property, individual, lalu reasoner dan SPARQL. Dipakai di kuliah RSBP (TM-05 s.d. TM-08).

Protégé 5.6.9 dari tarball GitHub di `~/.local/opt/Protege-5.6.9/`; perintah `protege` = symlink ke `run.sh`.

---

## 1. Peta konsep

```
klik GUI ──► aksioma OWL (di memori) ──┬─► reasoner HermiT ──► fakta disimpulkan (latar kuning)
                                       ├─► tab SPARQL Query ──► hanya aksioma yang DITULIS
                                       └─► File → Save ──► .owl (RDF/XML) / .ttl (Turtle)
```

Isi berkasnya tetap triple RDF biasa (subjek, predikat, objek). Untuk data besar atau otomasi pakai yang lain:
Neo4j (RSBP TM-10), GraphDB/Fuseki, atau `rdflib`/`owlready2` di Python.

---

## 2. Perintah harian

| Saya ingin... | Tempat |
|---|---|
| Jalankan | `protege` |
| Simpan (tidak ada autosave) | File → Save (Ctrl+S) |
| Atur IRI (jadi `PREFIX` SPARQL, akhiri `#`) | tab Active ontology → Ontology IRI |
| Class / object property / data property / individual | Entities → sub-tab terkait |
| Banyak class sekaligus | Tools → Create class hierarchy… (satu nama per baris, Tab = subclass) |
| Cek konsistensi | Reasoner → HermiT → Start reasoner; setelah ubah: Synchronize reasoner |
| Query | Window → Tabs → SPARQL Query → Execute |
| Graf untuk laporan | Window → Tabs → OntoGraf |
| Tambah memori | `conf/jvm.conf`: buka komentar `max_heap_size=8G` |
| Baca dari Python | `from rdflib import Graph; g = Graph(); g.parse("o.owl", format="xml")` |

---

## 3. Jebakan

- `PREFIX` tidak persis sama dengan IRI (lupa `#`) → query tidak error, hasilnya kosong.
- Fakta hasil reasoner (latar kuning) **tidak** ikut di tab SPARQL Query.
- Angka diisi sebagai string (`"2020"`) → `FILTER (?x > 2015)` gagal. Pilih Type `xsd:integer`.
- OWL tidak punya unique name assumption: dua nama individual belum tentu dua benda → nyatakan Different Individuals
  (penting untuk property Functional).

---

## 4. Di setup saya

| Bagian | Isi |
|---|---|
| `jre/` | Java bawaan (tidak memakai Java sistem) |
| `plugins/` | HermiT, ELK, SPARQL Query, DL Query, OntoGraf, OWLViz, SWRLTab, Explanation |
| `conf/jvm.conf` | memori (`max_heap_size`) |
| `~/.Protege/` | preferensi user |
| `~/.local/opt/protege-backup` | salinan cadangan |

---

← `workspace-switching.md` · → `flatpak.md`
