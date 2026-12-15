# neo4j

> Database graf: data disimpan sebagai node dan relasi, ditanya dengan bahasa pola Cypher.

Neo4j 5.26.33 Community di container `neo4j:5.26-community`. Neo4j Desktop 2.3.1 (AppImage, diekstrak di
`~/Applications/neo4j-desktop/squashfs-root`, ada entri menu) untuk melihat graf tanpa Docker.

---

## 1. Peta konsep

```
(:Individual {name:'Suroboyo Bus'})-[:INSTANCE_OF]->(:Class {name:'BusKota'})-[:IS_A]->(:Class {name:'AngkutanJalan'})
   node + label + properti              relasi (selalu berarah, punya tipe)
```

| Istilah | Artinya |
|---|---|
| node | benda; boleh punya beberapa label (`:Class`, `:Individual`) |
| relasi | hubungan berarah dengan satu tipe; **tidak bisa** menjadi ujung relasi lain |
| properti | pasangan kunci-nilai di node atau relasi; yang tidak ada = `null` |
| pola :Class/:Individual | kelas juga disimpan sebagai node, jadi hierarki ikut ditanya dengan pola (`IS_A*0..`) |

Butuh menunjuk sebuah hubungan (mis. gangguan pada jalur)? Jadikan hubungan itu node.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Nyalakan / matikan container | `docker start neo4j-transit` / `docker stop neo4j-transit` |
| Buka Browser | http://localhost:7474 (container kurikulum: :17474) |
| Shell Cypher di terminal | `docker exec -it neo4j-transit cypher-shell -u neo4j -p <sandi>` |
| Jalankan file `.cypher` | `docker exec -i neo4j-transit cypher-shell -u neo4j -p <sandi> < file.cypher` |
| Hitung node | `MATCH (n) RETURN count(n);` |
| Lihat constraint / index | `SHOW CONSTRAINTS;` / `SHOW INDEXES;` |
| Lihat skema graf (Browser) | `CALL db.schema.visualization();` |
| Rencana eksekusi | `PROFILE MATCH ...` |
| Keluar dari cypher-shell | `:exit` |

---

## 3. Cypher inti

| Tujuan | Cypher |
|---|---|
| Buat kalau belum ada (idempoten) | `MERGE (k:Class {name:'BusKota'})` |
| Selalu buat baru | `CREATE (n:Individual {name:'Manyar'})` |
| Nama unik | `CREATE CONSTRAINT class_name IF NOT EXISTS FOR (c:Class) REQUIRE c.name IS UNIQUE;` |
| Semua leluhur kelas (termasuk diri sendiri) | `MATCH (:Class {name:'BusKota'})-[:IS_A*0..]->(k) RETURN k.name;` |
| Jarak terpendek | `MATCH p = shortestPath((a)-[:SEGMEN_KE*]-(b)) RETURN length(p);` |
| Ulang pola tertentu (5.x) | `MATCH (a)((x)-[:SEGMEN_KE]->(y)){1,2}(b) ...` (*quantified path pattern*) |
| Nilai tidak ada → default | `coalesce(n.akses, 'belum_tercatat')` |
| Hapus node + relasinya | `MATCH (n {name:'X'}) DETACH DELETE n;` |

---

## 4. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| Jumlah node naik tiap kali skrip dijalankan | `CREATE`, atau `MERGE` satu pola panjang | `MERGE` per node, baru `MERGE` relasinya |
| Baris hilang dari hasil `WHERE n.x <> 'ya'` | `null <> 'ya'` bernilai `null`, dan `WHERE` membuangnya | `coalesce(n.x, '?') <> 'ya'` atau `n.x IS NULL OR ...` |
| `The client is unauthorized` | sandi salah; `NEO4J_AUTH` hanya dipakai saat container **pertama** dibuat | sandi yang dulu dipakai, atau buat container baru |
| `port is already allocated` | Neo4j lain (container atau Desktop) memakai 7474/7687 | `docker ps`, hentikan yang lain |
| Query panjang lambat / tak selesai | `*` tanpa batas di graf besar | batasi `*1..10`, cek `PROFILE` |

---

## 5. Jebakan

- `MATCH (n) DETACH DELETE n` menghapus **seluruh** database tanpa konfirmasi.
- Relasi tanpa arah di `MATCH` (`-[]-`) tetap cocok, tetapi `CREATE`/`MERGE` relasi wajib berarah.
- Satu relasi hanya dilewati sekali per lintasan, jadi `*` tidak berputar di siklus, tetapi jumlah lintasan bisa meledak.
- Angka di `{1,2}` / `*1..3` tidak bisa diisi parameter `$n`.
- `-p 7474:7474` membuka port ke LAN. Hanya lokal: `-p 127.0.0.1:7474:7474 -p 127.0.0.1:7687:7687`.
- Container tanpa `-v nama:/data` menyimpan data di volume anonim; `docker rm -v` ikut menghapusnya.

---

## 6. Di setup saya

| Container | Proyek | Port | Catatan |
|---|---|---|---|
| `neo4j-transit` | FP RSBP Kelompok 8 (`4_neo4j/`), dibuat oleh `5_uji/uji.sh` | 7474, 7687 | ⚠️ terbuka ke LAN (container lama, dibuat sebelum `uji.sh` memakai `127.0.0.1`); volume anonim; `restart=no` |
| `neo4j-kurikulum` | tugas KG kurikulum | 17474, 17687 | volume `neo4j-kurikulum-data`; `restart=unless-stopped` |

Membuat ulang `neo4j-transit` dengan port lokal saja: `docker rm -v neo4j-transit`, lalu `bash 5_uji/uji.sh`
(skrip membuatnya lagi dan memuat ulang data). Pasangan model rule-based-nya: [swipl](../bahasa/swipl.md).

---

← `mysql.md` · → `postgresql.md`
