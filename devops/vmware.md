# vmware

> VM penuh via VMware Workstation — mesin virtual dengan OS & **kernel sendiri**, terisolasi setingkat hardware. Lebih berat dari container, tapi lebih kuat isolasinya.

---

# 🎯 Tujuan

Menjalankan **sistem operasi lengkap** di dalam jendela — VM punya kernel, boot
sendiri, dan hardware virtual (CPU, RAM, disk, NIC) yang dikelola hypervisor
VMware (`vmmon`).

Berbeda dari [docker](docker.md): container berbagi kernel host; VM membawa
kernel sendiri. Itu sebabnya VM bisa menjalankan OS berbeda (Windows di atas
Linux) dan memberi isolasi lebih tegas.

---

# 🤔 Kapan saya menggunakannya?

Gunakan ketika:

- Butuh **OS/kernel berbeda** dari host (Windows, distro lain, kernel khusus).
- Perlu **lab jaringan terisolasi** dengan beberapa "mesin" sungguhan (mis. uji
  ARP/evillimiter tanpa menyentuh jaringan asli).
- Eksperimen berisiko yang harus bisa **di-rollback** utuh (lewat snapshot).
- Menjalankan OS desktop GUI penuh, bukan sekadar proses.

Contoh:

> "Saya butuh mesin korban terpisah untuk uji serangan, aman & bisa direset."

↓ buat VM, ambil snapshot, eksperimen, `revertToSnapshot` bila kacau.

---

# ❌ Kapan TIDAK digunakan?

- Cuma perlu lingkungan ringan sekali-pakai, kernel sama → pakai [docker](docker.md) (detik vs menit).
- Menjalankan banyak instance sekaligus → container jauh lebih hemat.

| Tujuan | Alat |
|--------|------|
| OS/kernel berbeda, isolasi kuat, snapshot | **VM (vmware)** |
| Isolasi ringan, berbagi kernel, banyak & cepat | **container (docker)** |

---

# 🧠 Mental Model

```
   Host (Ubuntu)
   └── Hypervisor VMware (vmmon)
        ├── VM "attacker"  → OS + kernel sendiri, NIC virtual
        └── VM "victim"    → OS + kernel sendiri, NIC virtual
             keduanya dihubungkan lewat "switch virtual" (vmnet)
```

- **VM** = **rumah terpisah** dengan pondasi (kernel) sendiri — kokoh, berat.
- **Snapshot** = **tombol save-game**: rekam kondisi VM utuh, lalu bisa kembali
  ke titik itu kapan saja. Ini jaring pengaman eksperimen.
- **vmnet** = **switch virtual**: menentukan bagaimana VM terhubung (ke LAN
  fisik, ke NAT, atau ke jaringan terkurung antar-VM saja).

---

# ⚙️ Konfigurasi Saya

VMware Workstation **26.0.0** terpasang. Tool yang tersedia:

| Alat | Fungsi |
|------|--------|
| `vmware` | GUI utama |
| `vmrun` | Kontrol VM dari terminal (start/stop/snapshot) |
| `vmware-netcfg` | Editor jaringan virtual (vmnet) |
| `ovftool` | Impor/ekspor VM (format OVF/OVA) |

Catatan: `/dev/kvm` ada, tapi VMware memakai hypervisor **sendiri** (`vmmon`),
bukan KVM. Modul `vmmon`/`vmnet` dimuat otomatis saat VMware pertama dijalankan.

---

# 🌐 Mode Jaringan (INTI untuk lab)

Ini bagian terpenting untuk uji jaringan. Atur per-VM di Settings → Network Adapter:

| Mode | vmnet | Perilaku | Untuk apa |
|------|-------|----------|-----------|
| **Bridged** | vmnet0 | VM jadi device sungguhan di LAN fisik (IP & MAC sendiri) | VM ikut jaringan rumah |
| **NAT** | vmnet8 | VM di balik NAT host, jaringan privat, tetap bisa internet | Akses internet aman, tersembunyi |
| **Host-only** | vmnet1 | Jaringan **terkurung** antara host & VM, **tanpa** internet | **Lab terisolasi** — paling aman |

> ⚠️ **Bridged lewat WiFi sering rewel** (AP mengikat 1 MAC/koneksi). Untuk lab
> ARP/evillimiter, lebih andal pakai **Host-only** atau **LAN Segment**: dua VM
> di satu jaringan terkurung → eksperimen aman, tak menyentuh WiFi asli.

---

# ⭐ Level 1 (Wajib)

## Buka GUI

```bash
vmware
```

Buat VM baru (New Virtual Machine), atau buka `.vmx` yang sudah ada.

## Kontrol VM dari terminal (vmrun)

```bash
vmrun -T ws start  /path/ke/vm.vmx          # nyalakan (dengan GUI)
vmrun -T ws start  /path/ke/vm.vmx nogui    # nyalakan headless (tanpa GUI)
vmrun -T ws stop   /path/ke/vm.vmx          # matikan
vmrun    list                               # daftar VM yang sedang jalan
```

`-T ws` = tipe produk Workstation.

---

# 🚀 Level 2 (Sering)

## Snapshot — jaring pengaman eksperimen

```bash
vmrun -T ws snapshot          /path/vm.vmx  "bersih"      # rekam kondisi
vmrun -T ws listSnapshots     /path/vm.vmx                # lihat daftar
vmrun -T ws revertToSnapshot  /path/vm.vmx  "bersih"      # kembali ke titik itu
```

Alur ideal: buat VM → snapshot `"bersih"` → eksperimen → kalau kacau,
`revertToSnapshot "bersih"` → seperti tak pernah terjadi.

## Suspend / reset

```bash
vmrun -T ws suspend /path/vm.vmx     # bekukan (RAM tersimpan, resume cepat)
vmrun -T ws reset   /path/vm.vmx     # restart paksa
```

## Impor/ekspor VM (ovftool)

```bash
ovftool /path/vm.vmx  ~/vm-export.ova     # ekspor jadi 1 file .ova (portabel)
```

---

# 💻 Workflow

Buat/buka VM di GUI (`vmware`)

↓

Atur **mode jaringan** (Host-only untuk lab terisolasi)

↓

`vmrun snapshot vm.vmx "bersih"`  ← titik aman

↓

Eksperimen di dalam VM

↓

Kacau? `vmrun revertToSnapshot vm.vmx "bersih"` — reset utuh

---

# 🤝 Integrasi

## evillimiter / lab jaringan (cyber)

Untuk mengamati ARP spoofing dengan [evillimiter](../cyber/evillimiter.md):
buat **dua VM** di jaringan **Host-only** (atau LAN Segment) → satu penyerang,
satu korban. Karena terkurung, aman & tak mengganggu WiFi rumah. Ambil snapshot
`"bersih"` di korban agar mudah reset tiap selesai uji.

## docker

Pembagian peran: [docker](docker.md) untuk lab ringan/cepat berbagi kernel;
`vmware` untuk lab yang butuh OS penuh, kernel terpisah, atau isolasi lebih kuat.

---

# ⚠️ Kesalahan yang Sering Terjadi

## Salah

Memakai **Bridged over WiFi** lalu VM tak dapat koneksi LAN.

AP WiFi menolak MAC "asing" VM. Untuk lab, pakai **Host-only**/LAN Segment.

## Salah

Tertukar **NAT** vs **Host-only**.

NAT = tetap bisa internet (privat di balik host). Host-only = **terkurung, tanpa
internet** — pilih ini untuk isolasi penuh.

## Salah

Eksperimen berisiko tanpa snapshot dulu.

Selalu `snapshot "bersih"` sebelum uji yang bisa merusak — itu tombol undo-nya.

## Salah

Menjalankan banyak VM sekaligus di RAM terbatas.

VM berat (tiap satu makan GB RAM). Untuk banyak "device", pertimbangkan container.

---

# 🎨 Filosofi Saya

VM adalah **lab yang bisa dibuang dan diulang**. Kombinasi isolasi hardware +
snapshot membuat eksperimen berisiko jadi aman: apa pun yang saya rusak di dalam
VM tak menyentuh host, dan selalu bisa di-rollback.

Untuk latihan keamanan, ini pagar utama: serangan/korban dikurung di jaringan
Host-only, tak pernah membahayakan jaringan atau perangkat asli.

---

# 🧠 Tips

Biasakan urutan: **snapshot dulu, eksperimen kemudian.** Dan untuk lab jaringan,
mulai dari **Host-only** (paling aman) sebelum menyentuh Bridged. Guest OS ringan
(mis. Alpine/Debian minimal) mempercepat boot & hemat RAM saat butuh banyak VM.

---

# 📌 Ringkasan

| Saya ingin... | Perintah |
|--------------|----------|
| Buka GUI | `vmware` |
| Nyalakan VM | `vmrun -T ws start vm.vmx` |
| Nyalakan headless | `vmrun -T ws start vm.vmx nogui` |
| Matikan | `vmrun -T ws stop vm.vmx` |
| VM yang jalan | `vmrun list` |
| Snapshot | `vmrun -T ws snapshot vm.vmx "bersih"` |
| Rollback | `vmrun -T ws revertToSnapshot vm.vmx "bersih"` |
| Ekspor portabel | `ovftool vm.vmx ~/vm.ova` |
| Atur jaringan | `vmware-netcfg` |

---

# 📖 Sebelumnya

← `docker.md`

---

# 📖 Selanjutnya

Tool terakhir di kategori `devops/` untuk saat ini.
