# evillimiter

> Membatasi/memblokir bandwidth device lain di satu LAN lewat ARP spoofing. **Tool aktif — menyerang, bukan mengamati.** Hanya untuk jaringan/perangkat milik/izin sendiri.

---

# 🎯 Tujuan

Mengatur (memperlambat) atau memutus koneksi internet perangkat lain yang
berada di **subnet lokal yang sama**, dari sebuah shell interaktif.

Berbeda tajam dari `nmap`/`tcpdump` yang **pasif** (hanya mengintip):
`evillimiter` **aktif mengganggu** perangkat lain. "Korban"-nya selalu device
milik pihak lain — maka pemakaiannya terikat izin.

---

# 🤔 Kapan saya menggunakannya?

Gunakan **hanya** ketika:

- Menguji ketahanan jaringan **milik sendiri** terhadap serangan ARP.
- Belajar cara kerja ARP spoofing di lab dengan **perangkat uji milik sendiri**.
- Sebagai admin jaringan yang punya wewenang & izin eksplisit untuk QoS/uji.

Contoh (lab pribadi):

> "Saya mau lihat apa yang terjadi pada HP-uji saya saat ARP-nya dipalsukan."

↓

```bash
sudo evillimiter-venv/bin/evillimiter
(Main) >>> scan
(Main) >>> limit <id-hp-uji-saya> 100kbit
```

---

# ❌ Kapan TIDAK digunakan?

- Terhadap device **orang lain** tanpa izin (keluarga di WiFi rumah, kafe,
  kampus) → **ilegal** (UU ITE Pasal 33: mengganggu sistem elektronik).
- Ketika ada orang lain sedang memakai jaringan yang sama → merugikan mereka.
- Untuk observasi/scan biasa → itu tugas `nmap`/`tcpdump`, bukan ini.

| Tujuan | Tool |
|--------|------|
| Batasi/putus bandwidth device (uji, berizin) | `evillimiter` |
| Amati traffic | `tcpdump` |
| Scan port/host | `nmap` |
| Deteksi serangan ARP | `ip neigh` / `arpwatch` |

---

# 🧠 Mental Model

```
   Kondisi normal:
   HP korban ──"mau internet"──► Router (192.168.x.1) ──► Internet

   Setelah ARP spoofing evillimiter:
   HP korban ──"mau internet"──► LAPTOP SAYA ──► Router ──► Internet
              (korban DITIPU: mengira laptop saya = router)
```

Dua tahap di balik layar:

1. **ARP spoofing** — laptop membanjiri korban dengan pesan palsu
   *"IP router itu MAC-ku"*. Karena ARP tak punya verifikasi, korban percaya
   dan mengalirkan traffic-nya ke laptop saya (jadi **Man-in-the-Middle**).
2. **Traffic control** — traffic korban yang lewat laptop lalu dibatasi (`tc`)
   atau dibuang (`iptables`) sebelum diteruskan ke router.

Analogi: **lorong yang dibelokkan**. Korban kira jalan menuju pintu keluar
(router), padahal dibelokkan lewat pos saya dulu — dan di pos itu saya bisa
memperlambat atau menutup jalannya.

Inilah kenapa memahami `ip neigh` (tabel ARP) itu kunci: yang dipalsukan tool
ini persis pasangan **IP router ↔ MAC** di tabel ARP korban.

---

# ⚙️ Konfigurasi Saya

Tidak ada di apt — tool Python dari PyPI. Karena Ubuntu modern memblokir
`sudo pip` (PEP 668), saya pasang di **venv terisolasi** di dalam
`~/Sandbox/cyber-playground/` — hub eksperimen cyber saya (mudah dibuang:
`rm -rf` folder venv-nya).

> ⚠️ venv **tak portabel**: shebang-nya menyimpan path absolut. Jangan pernah
> `mv` foldernya — kalau perlu pindah lokasi, **hapus lalu bikin ulang** di
> tempat baru dengan resep di bawah.

## Resep install yang terbukti jalan (Python 3.14)

Resep siap-jalan (seperti `Modelfile`-nya deephat): `~/Tools/cyber/evillimiter/install.sh`.
Bangun/rakit ulang venv dalam satu perintah:

```bash
bash ~/Tools/cyber/evillimiter/install.sh          # bangun (gagal bila sudah ada)
bash ~/Tools/cyber/evillimiter/install.sh --force  # hapus lalu bangun ulang
```

Rincian tiap langkah yang dilakukan script itu:

```bash
# 1. Modul venv (sekali saja)
sudo apt install -y python3-full python3-venv

# 2. Buat venv terisolasi
python3 -m venv ~/Sandbox/cyber-playground/evillimiter-venv

# 3. Install evillimiter ke dalam venv (TANPA sudo)
~/Sandbox/cyber-playground/evillimiter-venv/bin/pip install evillimiter

# 4. FIX WAJIB: turunkan setuptools (lihat catatan di bawah)
~/Sandbox/cyber-playground/evillimiter-venv/bin/pip install "setuptools<81"

# 5. Jalankan sebagai root (path lengkap)
sudo ~/Sandbox/cyber-playground/evillimiter-venv/bin/evillimiter
```

**Kenapa `setuptools<81`?** evillimiter memakai API lama `pkg_resources`.
Di setuptools ≥81 (2025) modul itu **dihapus**, jadi versi terbaru justru bikin
`ModuleNotFoundError`. Pin `<81` mengambil 80.9.0 — versi terakhir yang masih
membawanya. (Gejala tool tak di-maintain: bergantung API yang Python sudah
tinggalkan.)

**Kenapa install tanpa `sudo` tapi jalan pakai `sudo`?** Install = menulis ke
venv milik saya (hak saya cukup). Jalan = butuh raw socket + `tc`/`iptables`
(wajib root). Karena `sudo` tak kenal venv saya, biner ditunjuk path lengkap.

---

# ⭐ Level 1 (Wajib)

## Jalankan

```bash
sudo ~/Sandbox/cyber-playground/evillimiter-venv/bin/evillimiter
```

Tanda siap = prompt `(Main) >>>`. Tool otomatis deteksi interface & gateway.

## Petakan device di LAN

```
(Main) >>> scan
```

## Lihat daftar device

```
(Main) >>> hosts
```

Menampilkan tabel bernomor: **ID, IP, MAC, nama**. **Cocokkan MAC dengan
HP-uji saya sendiri** (lihat MAC di Setelan HP) → catat ID-nya. Ini langkah
paling krusial: pastikan target = perangkat sendiri.

## Keluar

```
(Main) >>> quit
```

**Selalu `free` dulu sebelum keluar** (lihat Level 2) agar ARP korban pulih.

---

# 🚀 Level 2 (Sering)

## Batasi kecepatan (perlambat)

```
(Main) >>> limit <id> 100kbit
```

Satuan: `kbit`, `mbit`. Bisa banyak ID: `limit 1,2,3 1mbit`, atau `limit all 500kbit`.

## Blokir total (putus internet)

```
(Main) >>> block <id>
```

## PULIHKAN — wajib

```
(Main) >>> free <id>
```

Menghentikan spoofing & **memulihkan tabel ARP korban**. Tanpa ini, walau tool
ditutup, ARP korban bisa tertinggal rusak → internetnya tetap kacau.

## Pantau bandwidth

```
(Main) >>> monitor
```

---

# 💻 Workflow

Siapkan perangkat uji milik sendiri (idealnya WiFi sedang sepi)

↓

```bash
sudo .../evillimiter
(Main) >>> scan
(Main) >>> hosts        # cocokkan MAC → kunci ID perangkat uji sendiri
```

↓

```
(Main) >>> limit <id> 100kbit    # atau block <id>
```

↓

Amati efeknya di perangkat uji + tabel ARP-nya (`ip neigh`)

↓

```
(Main) >>> free <id>    # WAJIB pulihkan
(Main) >>> quit
```

---

# 🤝 Integrasi

## ip neigh / arpwatch (deteksi)

Nilai terbesar justru di sisi bertahan. Saat `limit`/`block` aktif, di
perangkat korban jalankan `ip neigh` → **MAC gateway "berubah"** jadi sama
dengan MAC laptop penyerang. Itu bukti ARP spoofing yang bisa dilihat langsung.
`arpwatch` mengotomatiskan alarm ini.

## tcpdump

Karena traffic korban lewat laptop saya, `sudo tcpdump -i wlp8s0` bisa melihat
paket yang dibelokkan itu — memahami MITM secara nyata.

## nmap

`scan` di evillimiter menemukan host mirip `nmap -sn` (host discovery), tapi
`nmap` tetap tool untuk pemetaan port/service yang lebih dalam.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Keluar tanpa `free` → ARP korban tertinggal rusak, internetnya tetap mati.

Selalu `free <id>` (atau `free all`) sebelum `quit`.

## Salah

`sudo pip install evillimiter` di Ubuntu 26.04 → error `externally-managed`.

Pakai venv (lihat Konfigurasi). Jangan `--break-system-packages`.

## Salah

Pasang setuptools terbaru untuk menambal `pkg_resources` → tetap error.

Justru sebaliknya: **turunkan** ke `"setuptools<81"`.

## Salah

`limit` tak berefek padahal `hosts` menemukan target.

Kemungkinan router mengaktifkan **AP/Client Isolation** — device dilarang
saling bicara. Itu **pertahanan**, dan temuan yang bagus, bukan bug.

## Salah

Menarget device yang salah karena tak mengecek MAC.

Selalu cocokkan MAC di `hosts` dengan MAC perangkat uji sendiri lebih dulu.

---

# 🛡️ Deteksi & Pertahanan

Karena paham serangannya, saya bisa melawannya:

| Gejala jadi korban | Deteksi |
|--------------------|---------|
| Internet lambat/putus, sinyal penuh | `ip neigh` — cek MAC gateway |
| Dua IP beda, MAC identik | Tanda kuat ARP spoofing |

Pertahanan: **static ARP** untuk gateway, **`arpwatch`**, dan router dengan
**Dynamic ARP Inspection** / **Client Isolation**.

---

# 🎨 Filosofi Saya

Tool ini *offensive* dan berdampak ke orang lain, jadi batasnya lebih ketat
dari tool observasi. Saya pakai **hanya** di jaringan/perangkat milik sendiri
atau dengan izin eksplisit — untuk memahami serangan **agar bisa mendeteksi &
bertahan**, bukan untuk mengganggu koneksi siapa pun.

Tunnel/akses yang terenkripsi bukan izin melanggar batas; begitu pula
kemampuan memutus jaringan bukan izin merugikan orang.

---

# 🧠 Tips

Jadikan **eksperimen deteksi** sebagai tujuan utama, bukan sekadar "memutus":
pantau `ip neigh` di perangkat uji sambil menyalakan `limit`, dan saksikan MAC
gateway berubah. Anda belajar serangan **dan** pertahanannya sekaligus — jauh
lebih bernilai daripada iseng.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Jalankan | `sudo .../evillimiter-venv/bin/evillimiter` |
| Petakan device | `scan` |
| Lihat daftar (+ MAC) | `hosts` |
| Perlambat | `limit <id> 100kbit` |
| Putus total | `block <id>` |
| **Pulihkan (wajib)** | `free <id>` / `free all` |
| Pantau bandwidth | `monitor` |
| Keluar | `quit` (setelah `free`) |

---

# 📖 Sebelumnya

← `openvpn.md`

---

# 📖 Selanjutnya

→ `speedtest.md`
