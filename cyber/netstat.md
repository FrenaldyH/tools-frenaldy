# netstat

> Melihat koneksi jaringan dan port yang terbuka **dari dalam** mesin sendiri.

---

# 🎯 Tujuan

Menampilkan:

- Port yang sedang mendengarkan (LISTEN)
- Koneksi yang sedang aktif (ESTABLISHED)
- Program mana yang memegang port tersebut
- Tabel routing
- Statistik protokol

Bagian dari paket **net-tools**, kumpulan perintah jaringan klasik Unix.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Ingin tahu port apa saja yang terbuka di mesin sendiri.
- Menemukan program yang diam-diam mendengarkan jaringan.
- Mencari tahu proses mana yang memakai port tertentu (misalnya port 3000 bentrok).
- Memeriksa apakah sebuah service benar-benar sudah berjalan.

Contoh:

> "Kenapa port 8080 bilang sudah dipakai?"

↓

```bash
sudo netstat -tulpn | grep 8080
```

---

# ❌ Kapan TIDAK digunakan?

Perbedaan paling penting — **arah pandangnya**:

| Tujuan | Tool | Sudut pandang |
|--------|------|---------------|
| Port terbuka di mesin sendiri | `netstat` / `ss` | Dari **dalam** |
| Port terbuka di mesin lain | `nmap` | Dari **luar** |
| Isi paket yang lewat | `tcpdump` | Level paket |
| Membuat koneksi | `ncat` / `nc` | — |

`netstat` tidak bisa memindai mesin lain. Ia hanya melaporkan keadaan lokal.

---

# 🧠 Mental Model

`netstat` tidak "mengukur" jaringan. Ia **membaca berkas teks** yang sudah
disediakan kernel di `/proc`, lalu menerjemahkannya agar terbaca manusia.

```
   Kernel
      │
      ▼
 /proc/net/tcp   ← berkas teks berisi hex
 /proc/net/udp
      │
      ▼
   netstat  (baca + terjemahkan)
      │
      ▼
  Output rapi
```

Isi asli `/proc/net/tcp` seperti ini:

```
sl  local_address rem_address   st ...
 0: 3500007F:0035 00000000:0000 0A ...
```

`3500007F:0035` itu alamat dalam heksadesimal, urutan byte terbalik
(little-endian):

```
35 00 00 7F  →  dibalik  →  7F 00 00 35  →  127.0.0.53
0035         →  desimal  →  53           →  port DNS
```

Jadi sebagian besar pekerjaan `netstat` adalah **menerjemahkan hex ini**
menjadi `127.0.0.53:53`.

Memahami ini menjelaskan banyak hal: kenapa `netstat` tidak butuh hak akses
khusus untuk melihat port (berkasnya bisa dibaca siapa saja), tetapi
**butuh root untuk menampilkan nama proses** — memetakan socket ke proses
mengharuskan penelusuran `/proc/<pid>/fd/` milik semua pengguna.

---

# ⚙️ Konfigurasi Saya

Tidak ada berkas konfigurasi.

Paket `net-tools` juga membawa perintah klasik lain:

```
ifconfig   route   arp   rarp   nameif   mii-tool
```

Semuanya berstatus **legacy** — lihat bagian peringatan di bawah.

---

# ⭐ Level 1 (Wajib)

## Lihat semua port yang mendengarkan

```bash
netstat -tuln
```

Arti flag-nya:

| Flag | Arti |
|------|------|
| `-t` | TCP |
| `-u` | UDP |
| `-l` | hanya yang LISTEN |
| `-n` | tampilkan angka, jangan terjemahkan ke nama |

`-n` penting: tanpa itu, netstat mencoba melakukan reverse-DNS untuk setiap
alamat, dan output bisa tertahan lama menunggu jawaban DNS.

---

## Sekaligus tampilkan programnya

```bash
sudo netstat -tulpn
```

`-p` menambahkan kolom PID/Program.

**Wajib `sudo`** — tanpa itu, proses milik pengguna lain hanya tampil
sebagai `-` tanpa nama.

---

## Cari port tertentu

```bash
sudo netstat -tulpn | grep 8080
```

---

# 🚀 Level 2 (Sering)

## Lihat semua koneksi, bukan hanya LISTEN

```bash
netstat -tunap
```

`-a` = all. Ini menampilkan juga koneksi ESTABLISHED.

---

## Tabel routing

```bash
netstat -rn
```

Setara dengan `ip route`.

---

## Statistik per protokol

```bash
netstat -s
```

Berguna untuk melihat jumlah paket yang gagal, retransmisi, dan sejenisnya.

---

## Daftar interface

```bash
netstat -i
```

---

## Pantau terus-menerus

```bash
netstat -tulpnc
```

`-c` = continuous, output diperbarui berkala. Hentikan dengan `Ctrl + C`.

---

# 💻 Workflow

Aplikasi gagal jalan, katanya "address already in use"

↓

```bash
sudo netstat -tulpn | grep <port>
```

↓

Temukan PID pemegang port

↓

```bash
ps -p <PID> -o pid,cmd
```

↓

Hentikan bila memang tidak dibutuhkan

---

# 🤝 Integrasi

## nmap

Dua sudut pandang yang saling melengkapi:

```
netstat  → "port apa yang saya buka?"        (dari dalam)
nmap     → "port apa yang terlihat orang?"   (dari luar)
```

Keduanya bisa berbeda hasilnya, dan selisihnya justru informatif:
port yang muncul di `netstat` tetapi tidak di `nmap` berarti diblokir firewall.

---

## ss

Pengganti modern dengan fungsi hampir identik:

| netstat | ss |
|---------|-----|
| `netstat -tuln` | `ss -tuln` |
| `netstat -tulpn` | `ss -tulpn` |
| `netstat -s` | `ss -s` |

Flag-nya sengaja dibuat mirip agar mudah berpindah.

---

## tcpdump

`netstat` menunjukkan koneksi **ada**.
`tcpdump` menunjukkan **isi** yang lewat di koneksi itu.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menjalankan `netstat -tulpn` tanpa `sudo` lalu bingung kolom Program kosong.

Kernel tidak mengizinkan pengguna biasa memetakan socket milik pengguna lain
ke nama prosesnya.

---

## Salah

Lupa `-n` sehingga output terasa lambat.

Tanpa `-n`, netstat melakukan reverse-DNS untuk tiap alamat.
Kalau DNS lambat, output ikut tertahan.

---

## Salah

Mengira `netstat` bisa memindai mesin lain.

Tidak bisa. Untuk itu gunakan `nmap`.

---

## Salah

Mengira `0.0.0.0:port` sama dengan `127.0.0.1:port`.

Perbedaannya justru penting untuk keamanan:

| Alamat | Artinya |
|--------|---------|
| `127.0.0.1:3000` | Hanya bisa diakses dari mesin ini |
| `0.0.0.0:3000` | Bisa diakses dari **jaringan luar** |

Service yang tidak sengaja mendengarkan di `0.0.0.0` adalah temuan
keamanan yang umum.

---

# 📌 Catatan: netstat sudah legacy

`net-tools` sudah lama berstatus pemeliharaan saja. Penggantinya adalah
`iproute2`, yang **sudah terpasang bawaan** di Ubuntu:

| Lama (net-tools) | Baru (iproute2) |
|------------------|-----------------|
| `netstat` | `ss` |
| `ifconfig` | `ip addr` |
| `route` | `ip route` |
| `arp` | `ip neigh` |

Perbedaan mendasarnya di cara mengambil data:

- `netstat` membaca dan mengurai **berkas teks** di `/proc/net/`.
- `ss` bertanya langsung ke kernel lewat **netlink**, dan menerima data biner terstruktur.

Secara arsitektur `ss` lebih efisien. Tetapi pada mesin desktop biasa
(sekitar 30 socket), selisih waktunya **tidak terasa** — keduanya
sama-sama selesai dalam 0.01–0.02 detik. Keunggulan `ss` baru terlihat
pada server dengan ribuan koneksi.

Jadi alasan memakai `netstat` bukan performa, melainkan **kebiasaan**:
sangat banyak tutorial, buku, dan write-up CTF yang memakai `netstat`.
Mengenalnya tetap berguna.

---

# 🧠 Tips

Hafalkan satu kombinasi ini saja, karena menjawab 90% kebutuhan:

```bash
sudo netstat -tulpn
```

Cara mengingatnya: **T**CP **U**DP **L**istening **P**rogram **N**umeric.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Port yang mendengarkan | `netstat -tuln` |
| Sekaligus nama program | `sudo netstat -tulpn` |
| Cari port tertentu | `sudo netstat -tulpn \| grep 8080` |
| Semua koneksi | `netstat -tunap` |
| Tabel routing | `netstat -rn` |
| Statistik protokol | `netstat -s` |
| Daftar interface | `netstat -i` |
| Versi modern | `ss -tulpn` |

---

# 📖 Sebelumnya

← `04-tcpdump.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `cyber/` untuk saat ini.
