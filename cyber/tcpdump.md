# tcpdump

> Packet sniffer dari terminal — menangkap dan membaca traffic jaringan mentah.

---

# 🎯 Tujuan

Menangkap paket yang lewat di sebuah network interface, lalu menampilkan
isinya (header, kadang payload) untuk dianalisis.

Bekerja di level yang lebih rendah dibanding `nmap`/`ncat` —
`tcpdump` tidak membuat koneksi, hanya **mengamati** yang sudah terjadi.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Memverifikasi apakah request benar-benar sampai ke server (atau berhenti di firewall/proxy).
- Debug kenapa dua service tidak bisa saling connect.
- Melihat traffic `nmap`/`ncat` yang saya jalankan sendiri, untuk belajar cara kerjanya.
- Menganalisis protokol di level paket (DNS, TCP handshake, dll).

Contoh:

> "Apakah request ke port 443 benar-benar keluar dari mesin saya?"

↓

```bash
sudo tcpdump -i any port 443
```

---

# ❌ Kapan TIDAK digunakan?

- Membuat koneksi/mengirim data → gunakan `ncat`/`netcat`.
- Scan banyak port sekaligus → gunakan `nmap`.
- Menyadap traffic orang lain di jaringan yang bukan milik/izin sendiri → **jangan**.

| Tujuan | Tool |
|--------|------|
| Amati traffic | `tcpdump` |
| Buat koneksi | `ncat` / `netcat` |
| Scan port | `nmap` |

---

# 🧠 Mental Model

```
        Network Interface (eth0/wlan0)
                    │
                    ▼
   tcpdump menyalin paket yang lewat
                    │
                    ▼
        Ditampilkan / disimpan ke file .pcap
```

`tcpdump` seperti CCTV untuk jaringan —
ia tidak ikut campur, hanya merekam apa yang lewat.

---

# ⚙️ Konfigurasi Saya

Tidak memerlukan file konfigurasi.

Hampir selalu perlu `sudo` karena capture paket butuh akses raw socket.

---

# ⭐ Level 1 (Wajib)

## Capture semua interface

```bash
sudo tcpdump -i any
```

---

## Capture interface tertentu

```bash
sudo tcpdump -i eth0
```

---

## Berhenti

```
Ctrl + C
```

---

# 🚀 Level 2 (Sering)

## Filter berdasarkan port

```bash
sudo tcpdump -i any port 443
```

---

## Filter berdasarkan host

```bash
sudo tcpdump -i any host 192.168.1.10
```

---

## Simpan ke file .pcap (untuk dibuka di Wireshark nanti)

```bash
sudo tcpdump -i any -w capture.pcap
```

---

## Tampilkan isi paket (ASCII)

```bash
sudo tcpdump -i any -A port 80
```

---

# 💻 Workflow

Curiga ada masalah koneksi

↓

```bash
sudo tcpdump -i any port <port>
```

↓

Coba trigger traffic-nya (`curl`, `ncat`, buka browser, dst)

↓

Lihat apakah paket benar-benar muncul di output

---

# 🤝 Integrasi

## nmap

Jalankan `tcpdump` bersamaan dengan `nmap` untuk melihat paket probe secara langsung — cara paling nyata untuk memahami apa yang sebenarnya dikirim `nmap`.

---

## ncat / netcat

`tcpdump` dipakai untuk memverifikasi data yang dikirim `ncat`/`nc` benar-benar sampai di level jaringan.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Menjalankan `tcpdump` tanpa filter di jaringan yang ramai → output membanjir, sulit dibaca.

---

## Benar

Selalu tambahkan filter (`port`, `host`) sesuai yang sedang didiagnosis.

```bash
sudo tcpdump -i any port 443 and host target.com
```

---

## Salah

Mengira `tcpdump` bisa menangkap traffic terenkripsi (HTTPS) dalam bentuk terbaca.

`tcpdump` tetap melihat isi paket terenkripsi — hanya header (IP, port) yang terbaca jelas, bukan payload-nya.

---

# 🎨 Filosofi Saya

`tcpdump` hanya boleh dipakai untuk mengamati traffic di jaringan/perangkat
yang saya miliki atau punya izin eksplisit — bukan untuk menyadap orang lain.

Saya pakai ini murni untuk debugging dan belajar cara kerja protokol,
bukan untuk mengintip data pihak lain.

---

# 🧠 Tips

Kalau analisisnya rumit, simpan dulu ke `.pcap` (`-w`) lalu buka di Wireshark —
jauh lebih mudah membaca alur paket lewat GUI dibanding scroll terminal.

---

# 📌 Ringkasan

| Saya ingin... | Gunakan |
|--------------|---------|
| Capture semua interface | `sudo tcpdump -i any` |
| Filter port tertentu | `sudo tcpdump -i any port 443` |
| Filter host tertentu | `sudo tcpdump -i any host 192.168.1.10` |
| Simpan ke file | `sudo tcpdump -i any -w capture.pcap` |
| Lihat isi paket (ASCII) | `sudo tcpdump -i any -A port 80` |

---

# 📖 Sebelumnya

← `03-netcat.md`

---

# 📖 Selanjutnya

→ `05-netstat.md`
