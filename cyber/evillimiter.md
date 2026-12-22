# evillimiter

> Batasi atau putus bandwidth perangkat lain di satu LAN lewat ARP spoofing. **Tool aktif (menyerang)**: hanya untuk
> perangkat/jaringan milik sendiri atau dengan izin eksplisit. Ke perangkat orang lain = ilegal (UU ITE Pasal 33).

Tool Python dari PyPI, dipasang di venv `~/Sandbox/cyber-playground/evillimiter-venv`. Dijalankan sebagai root.

---

## 1. Peta konsep

```
normal:          HP ──► router ──► internet
setelah spoof:   HP ──► LAPTOP SAYA (tc batasi / iptables buang) ──► router ──► internet
```

1. **ARP spoofing**: korban dibanjiri pesan palsu "IP router = MAC laptop ini"; ARP tidak punya verifikasi, jadi dipercaya (MITM).
2. **Traffic control**: traffic korban yang lewat laptop diperlambat (`tc`) atau dibuang (`iptables`).

---

## 2. Perintah (di prompt `(Main) >>>`)

| Saya ingin... | Perintah |
|---|---|
| Jalankan | `sudo ~/Sandbox/cyber-playground/evillimiter-venv/bin/evillimiter` |
| Petakan perangkat | `scan` |
| Daftar ID, IP, MAC, nama | `hosts` → **cocokkan MAC dengan perangkat uji sendiri** |
| Perlambat | `limit <id> 100kbit` (bisa `1,2,3` atau `all`; satuan `kbit`/`mbit`) |
| Putus total | `block <id>` |
| **Pulihkan (wajib)** | `free <id>` / `free all` |
| Pantau bandwidth | `monitor` |
| Keluar | `quit` (setelah `free`) |

---

## 3. Deteksi dan pertahanan (tujuan utama belajar)

| Gejala di sisi korban | Cek |
|---|---|
| Internet lambat/putus padahal sinyal penuh | `ip neigh`: MAC gateway berubah jadi MAC penyerang |
| Dua IP berbeda dengan MAC identik | tanda kuat ARP spoofing |

Pertahanan: static ARP untuk gateway, `arpwatch`, router dengan Dynamic ARP Inspection / Client Isolation.
Traffic yang dibelokkan bisa diamati di laptop: `sudo tcpdump -i wlp8s0`.

---

## 4. Debug cepat

| Gejala | Penyebab | Solusi |
|---|---|---|
| `limit` tidak berefek padahal host ditemukan | router memakai AP/Client Isolation | itu pertahanan yang bekerja, bukan bug |
| `ModuleNotFoundError: pkg_resources` | setuptools ≥ 81 menghapus `pkg_resources` | `pip install "setuptools<81"` di venv |
| `externally-managed-environment` | `sudo pip` diblokir PEP 668 | pakai venv, jangan `--break-system-packages` |
| Korban tetap tanpa internet setelah tool ditutup | keluar tanpa `free` | jalankan lagi, `free all` |

---

## 5. Di setup saya

Pasang ulang dalam satu perintah: `bash ~/Tools/cyber/evillimiter/install.sh` (tambah `--force` untuk bangun ulang).
Isinya: `python3-full python3-venv` → `python3 -m venv ...` → `pip install evillimiter` → `pip install "setuptools<81"`
(Python 3.14). Pasang tanpa sudo (venv milik saya), jalan dengan sudo dan path lengkap (raw socket, `tc`, `iptables`).
venv tidak portabel (shebang berisi path absolut): jangan `mv`, hapus lalu bangun ulang.

---

← `tailscale.md` · → `speedtest.md`
