# tcpdump

> Penangkap paket: merekam traffic yang lewat di sebuah interface, tanpa membuat koneksi sendiri.

Butuh `sudo` (raw socket). **Hanya di jaringan/perangkat milik sendiri atau yang diizinkan.**

---

## 1. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Semua interface | `sudo tcpdump -i any` |
| Daftar interface | `tcpdump -D` |
| Filter port / host | `sudo tcpdump -i any port 443` / `... host 192.168.1.10` |
| Gabung filter | `sudo tcpdump -i any port 443 and host target.com` |
| Tanpa resolve nama (lebih cepat, IP asli) | `sudo tcpdump -ni any port 53` |
| Lihat isi paket (ASCII) | `sudo tcpdump -i any -A port 80` |
| Simpan untuk Wireshark | `sudo tcpdump -i any -w capture.pcap` |
| Baca ulang berkas | `tcpdump -r capture.pcap` |
| Berhenti setelah N paket | `sudo tcpdump -c 50 -i any` |
| Berhenti | `Ctrl+C` |

Pola debug: jalankan tcpdump dengan filter, lalu picu traffic-nya (`curl`, `ncat`) dan lihat apakah paketnya muncul.

---

## 2. Jebakan

- Tanpa filter di jaringan ramai → output membanjir.
- HTTPS tetap terenkripsi; yang terbaca hanya header (IP, port), bukan isinya.

---

← `netcat.md` · → `netstat.md`
