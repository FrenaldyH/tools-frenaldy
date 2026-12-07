# openvpn

> Membuat "terowongan" terenkripsi ke jaringan remote — seolah laptop saya dicolok langsung ke LAN tujuan (mis. lab HackTheBox).

---

# 🎯 Tujuan

Membangun tunnel terenkripsi antara mesin saya dan sebuah server VPN.
Setelah tunnel aktif, muncul interface virtual baru (`tun0`), dan traffic
menuju subnet remote dialirkan lewat tunnel itu — bukan lewat WiFi biasa.

Bagi saya kegunaan utamanya: **connect ke lab pentest (HTB/THM)** yang
alamatnya (`10.10.x.x`, `10.129.x.x`) hanya bisa dijangkau lewat VPN.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Masuk lab HackTheBox / TryHackMe (dapat file `.ovpn`).
- Mengakses LAN internal remote (VPS/kantor sendiri) lewat internet publik dengan aman.
- Ingin traffic ke jaringan tertentu lewat server VPN, bukan koneksi langsung.

Contoh:

> "Saya download `lab_htb-student.ovpn` dari HTB, bagaimana masuk labnya?"

↓

```bash
sudo openvpn ~/Downloads/lab_htb-student.ovpn
```

---

# ❌ Kapan TIDAK digunakan?

- Target sudah satu LAN dengan saya → tak perlu VPN, langsung saja.
- Sekadar cek port/koneksi lokal → gunakan `nmap`/`netstat`.
- Menyembunyikan jejak saat menyerang sistem tanpa izin → **jangan**.

| Tujuan | Tool |
|--------|------|
| Tunnel ke jaringan remote | `openvpn` |
| Scan port target | `nmap` |
| Cek port/koneksi lokal | `netstat` |

---

# 🧠 Mental Model

```
     Laptop saya                              Server VPN (HTB)
    ┌──────────┐   terowongan terenkripsi    ┌──────────┐
    │  tun0    │══════════════════════════════│   lab    │
    └──────────┘    (lewat internet publik)   └──────────┘
         │                                          │
   traffic ke subnet lab (10.10.x.x) masuk ke tun0, bukan wlp8s0
```

OpenVPN seperti **lorong rahasia**: dari luar, orang hanya melihat satu koneksi
terenkripsi. Tapi di dalam lorong itu, laptop saya seolah tercolok langsung ke
switch jaringan lab — bisa "menyapa" host yang tadinya tak terjangkau.

---

# ⚙️ Konfigurasi Saya

Tidak ada file konfigurasi permanen. Tiap lab memberi file `.ovpn` sendiri yang
sudah membundel **config + sertifikat + kunci** jadi satu file.

Selalu perlu `sudo`: OpenVPN harus membuat device `tun0` (interface jaringan
virtual), dan hanya root yang boleh melakukannya.

Helper `/etc/openvpn/update-resolv-conf` tersedia — dipakai bila server VPN
mem-push DNS (opsional, tidak wajib untuk HTB).

---

# ⭐ Level 1 (Wajib)

## Connect ke lab

```bash
sudo openvpn ~/Downloads/lab_htb-student.ovpn
```

Biarkan terminal ini terbuka. Tanda **berhasil** = baris:

```
Initialization Sequence Completed
```

---

## Cek tunnel benar-benar aktif

Di terminal lain:

```bash
ip addr show tun0
```

Kalau `tun0` muncul dengan alamat `inet 10.x.x.x`, tunnel siap dipakai.

---

## Berhenti

```
Ctrl + C
```

Menutup terminal (mode foreground) juga otomatis memutus koneksi.

---

# 🚀 Level 2 (Sering)

## Jalan di background (terminal bebas dipakai)

```bash
sudo openvpn --config ~/Downloads/lab.ovpn --daemon --log ~/ovpn.log
```

`--daemon` melepas proses ke background; `--log` menyimpan output supaya tetap
bisa dicek. Matikan dengan: `sudo pkill openvpn`.

---

## Lihat IP VPN saya di dalam lab

```bash
ip addr show tun0 | grep inet
```

---

## Verifikasi target lab terjangkau

```bash
ping <ip-target-lab>
```

Kalau `ping` jalan, recon (`nmap`, `ssh`) sudah bisa dimulai.

---

# 💻 Workflow

Download file `.ovpn` dari HTB

↓

```bash
sudo openvpn ~/Downloads/lab.ovpn
```

↓

Tunggu sampai `Initialization Sequence Completed`

↓

Buka terminal baru → `ip addr show tun0` (pastikan tunnel up)

↓

Mulai recon ke subnet lab (`nmap`, `ssh`, dst)

---

# 🤝 Integrasi

## nmap

Setelah `tun0` aktif, `nmap` bisa menembak IP lab lewat tunnel. Tanpa VPN,
alamat lab (`10.10.x.x`) sama sekali tak terjangkau — jadi `openvpn` adalah
**pintu masuk** sebelum tool lain berguna.

---

## ssh

Login seperti `ssh htb-student@10.129.x.x` baru bisa nyambung **setelah** VPN
connect (untuk lab yang diakses via VPN). Kalau `ssh` selalu timeout, cek dulu
`tun0` sudah up atau belum.

---

## tcpdump

Amati traffic yang lewat tunnel:

```bash
sudo tcpdump -i tun0
```

Berguna untuk melihat apa yang benar-benar dikirim ke/ dari lab.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menjalankan tanpa `sudo` → gagal membuat device (`Cannot open TUN/TAP dev`).

OpenVPN wajib root untuk membuat `tun0`.

---

## Salah

Menutup terminal (mode foreground) lalu heran koneksi putus.

Pakai `--daemon` kalau memang ingin tunnel tetap hidup tanpa menahan terminal.

---

## Salah

Connect dua file `.ovpn` sekaligus → rute jaringan bentrok.

Satu tunnel saja pada satu waktu.

---

## Salah

Mengira VPN mengalihkan **seluruh** traffic internet.

Config lab biasanya **split tunnel**: hanya subnet lab yang lewat `tun0`,
sedangkan browsing biasa tetap lewat WiFi (`wlp8s0`). Cek dengan
`ip route | grep tun0` untuk melihat subnet mana yang diarahkan ke tunnel.

---

# 🎨 Filosofi Saya

VPN ke lab hanya untuk sistem yang memang **disediakan untuk latihan**
(HTB/THM) atau jaringan milik/izin eksplisit saya sendiri.

Bukan alat untuk menyembunyikan jejak saat mengakses sistem orang lain —
tunnel yang terenkripsi bukan izin untuk melanggar batas.

---

# 🧠 Tips

Jadikan `Initialization Sequence Completed` sebagai satu-satunya tanda sukses —
bukan sekadar tulisan `Connecting`. Kalau target tetap tak terjangkau padahal
tunnel up, hampir selalu masalahnya di **routing**: pastikan
`ip route | grep tun0` menunjukkan subnet lab diarahkan ke `tun0`.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Connect lab | `sudo openvpn lab.ovpn` |
| Connect di background | `sudo openvpn --config lab.ovpn --daemon --log ~/ovpn.log` |
| Cek tunnel aktif | `ip addr show tun0` |
| Cek subnet mana lewat VPN | `ip route \| grep tun0` |
| Matikan (mode daemon) | `sudo pkill openvpn` |

---

# 📖 Sebelumnya

← `netstat.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `cyber/` untuk saat ini.
