# vmware

> VM penuh lewat VMware Workstation: OS dan kernel sendiri, isolasi setingkat hardware, bisa di-snapshot.

VMware Workstation 26.0.0 (`vmrun` 1.17.0). Hypervisor-nya `vmmon` milik VMware, bukan KVM (walau `/dev/kvm` ada);
modul `vmmon`/`vmnet` dimuat saat VMware pertama dijalankan.

---

## 1. Peta konsep

```
host Ubuntu ── vmmon ──┬─ VM "attacker" (OS + kernel + NIC virtual)
                       └─ VM "victim"   (OS + kernel + NIC virtual)
                          keduanya disambung switch virtual (vmnet)
```

| Butuh | Pakai |
|---|---|
| OS/kernel lain (Windows), isolasi kuat, snapshot | VM (vmware) |
| Lingkungan ringan, kernel sama, banyak dan cepat | container ([docker](docker.md)) |

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| GUI | `vmware` |
| Nyalakan / tanpa jendela | `vmrun -T ws start vm.vmx` / `... start vm.vmx nogui` |
| Matikan / restart paksa / bekukan | `vmrun -T ws stop vm.vmx` / `reset` / `suspend` |
| VM yang jalan | `vmrun list` |
| Snapshot (titik aman) | `vmrun -T ws snapshot vm.vmx "bersih"` |
| Daftar / kembali ke snapshot | `vmrun -T ws listSnapshots vm.vmx` / `revertToSnapshot vm.vmx "bersih"` |
| Ekspor ke satu berkas | `ovftool vm.vmx ~/vm.ova` |
| Atur jaringan virtual | `vmware-netcfg` |

`-T ws` = produk Workstation. Snapshot dulu, eksperimen kemudian.

---

## 3. Mode jaringan (per VM: Settings → Network Adapter)

| Mode | vmnet | Perilaku |
|---|---|---|
| Bridged | vmnet0 | VM jadi device nyata di LAN fisik (IP dan MAC sendiri) |
| NAT | vmnet8 | jaringan privat di balik host, tetap bisa internet |
| Host-only | vmnet1 | terkurung host + VM, **tanpa internet** → lab paling aman |

Lab ARP ([evillimiter](../cyber/evillimiter.md)): dua VM di Host-only atau LAN Segment, snapshot `"bersih"` di korban.

---

## 4. Jebakan

- Bridged lewat WiFi sering gagal: AP menolak MAC kedua. Untuk lab pakai Host-only/LAN Segment.
- NAT ≠ Host-only: NAT masih bisa internet.
- Tiap VM memakan GB RAM; untuk banyak "device" lebih murah container.
- Guest ringan (Alpine/Debian minimal) mempercepat boot.

---

← `docker.md` · → `README.md` (indeks)
