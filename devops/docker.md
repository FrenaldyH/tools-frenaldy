# docker

> Jalankan aplikasi + semua dependensinya di container yang terisolasi. Berbagi kernel host, jadi jauh lebih ringan dari VM.

Versi saya: Docker 29.10, Compose v5.8. User `fren` ada di grup `docker`, jadi tanpa `sudo`
(⚠️ anggota grup `docker` praktis setara root).

---

## 1. Peta konsep (cukup 5)

```
Dockerfile ──build──► IMAGE ──run──► CONTAINER ──simpan data──► VOLUME
 (resep)              (cetakan,       (proses hidup,             (data yang selamat
                       read-only)      sekali pakai)               walau container dihapus)

compose.yml = daftar beberapa container + volume + jaringan, dijalankan dengan satu perintah
```

| Istilah | Artinya | Hilang kalau... |
|---|---|---|
| image | cetakan read-only | `docker rmi` / `image prune` |
| container | proses yang jalan dari image | `docker rm` / `compose down` |
| volume | penyimpanan permanen | `docker volume rm` / `down -v` / `volume prune` |
| network | LAN virtual antar-container | `docker network rm` |

Container vs VM: container berbagi kernel host (MB, milidetik); VM punya kernel sendiri (GB, menit).
Butuh OS lain (mis. Windows) → VM.

---

## 2. Perintah harian

| Saya ingin... | Perintah |
|---|---|
| Lihat yang jalan / semua | `docker ps` / `docker ps -a` |
| Coba shell sekali pakai | `docker run --rm -it alpine sh` |
| Jalankan di background + nama | `docker run -d --name web -p 8080:80 nginx` |
| Masuk ke container | `docker exec -it <nama> sh` |
| Log (ikuti, 50 baris terakhir) | `docker logs -f --tail 50 <nama>` |
| Hentikan / nyalakan lagi | `docker stop <nama>` / `docker start <nama>` |
| Hapus container / image | `docker rm <nama>` / `docker rmi <image>` |
| CPU & RAM langsung | `docker stats` |
| Daftar image | `docker images` |

Flag `run` yang paling sering:
`--rm` hapus saat keluar · `-it` interaktif · `-d` background · `-p HOST:CONTAINER` buka port ·
`-v nama:/path` pasang volume · `-e KEY=val` variabel env · `--name` nama tetap.

---

## 3. Compose: proyek multi-container

Contoh nyata (Patih, `topik2/patih/docker-compose.yml`), dipangkas:

```yaml
services:
  patih-router:
    build: ./router              # build image dari Dockerfile di folder ini
    env_file: .env               # rahasia di .env, bukan di yaml
    ports: ["8080:8080"]         # host:container
    restart: unless-stopped      # ikut hidup saat laptop boot (lihat di bawah)

  patih-whisper:
    image: ghcr.io/speaches-ai/speaches:latest-cpu   # image jadi, tanpa build
    profiles: ["stt-lokal"]      # hanya jalan kalau --profile stt-lokal disebut
    volumes:
      - whisper-models:/home/ubuntu/.cache/huggingface/hub   # model tidak hilang

volumes:
  whisper-models:
```

Di dalam satu proyek Compose, container saling memanggil lewat **nama service**
(router memanggil `http://patih-whisper:8000`), bukan `localhost`.

| Saya ingin... | Perintah (di folder compose) |
|---|---|
| Nyalakan (background) | `docker compose up -d` |
| Nyalakan + build ulang setelah ubah kode | `docker compose up --build -d` |
| Status | `docker compose ps` |
| Log semua service | `docker compose logs -f` |
| Matikan, container tetap ada | `docker compose stop` → nyalakan lagi: `start` |
| Hapus container (volume aman) | `docker compose down` |
| Hapus container **+ volume** | `docker compose down -v` ⚠️ data hilang |
| Masuk ke service | `docker compose exec <service> sh` |
| Cek yaml valid | `docker compose config -q` |

**Profile:** service dengan `profiles:` diabaikan kecuali profilnya disebut. Jadi di Patih *setiap* perintah
butuh `--profile stt-lokal`; tanpa itu `stop`/`down` tidak menyentuh whisper.

**restart policy**, yang menentukan apakah container hidup sendiri:

| Nilai | Perilaku |
|---|---|
| `no` (default) | tidak pernah dinyalakan ulang otomatis |
| `on-failure` | dinyalakan ulang hanya bila crash |
| `unless-stopped` | selalu, termasuk saat boot, **kecuali** saya `stop` manual |
| `always` | selalu, bahkan setelah `stop` manual begitu daemon restart |

Matikan autostart tanpa ubah yaml: `docker update --restart=no <nama>`.

---

## 4. Dockerfile minimal (multi-stage)

```dockerfile
FROM golang:1.26-alpine AS build      # tahap 1: alat build lengkap (besar)
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download                   # di-cache selama go.mod tidak berubah
COPY . .
RUN CGO_ENABLED=0 go build -o /app .

FROM alpine:3                         # tahap 2: hanya hasil build (kecil)
COPY --from=build /app /app
ENTRYPOINT ["/app"]
```

Kenapa multi-stage: image akhir Patih router hanya ±44 MB karena compiler Go tidak ikut.
Urutan `COPY` penting: yang jarang berubah (go.mod) di atas agar cache tidak terbuang.

---

## 5. Debug cepat

| Gejala | Cek | Penyebab umum |
|---|---|---|
| Container langsung mati | `docker ps -a` lalu `docker logs <nama>` | error saat start, env kurang |
| `port is already allocated` | `ss -ltnp \| grep :8080` | proses lain memakai port |
| Antar-container tidak tersambung | `docker compose exec <a> wget -qO- http://<b>:<port>` | pakai `localhost`, harusnya nama service |
| Perubahan kode tidak terlihat | `docker compose up --build -d` | image lama, lupa `--build` |
| Isi env di dalam container | `docker compose exec <service> env` | `.env` salah/terlewat |
| Detail lengkap (IP, mount, restart) | `docker inspect <nama>` | - |

---

## 6. Bersih-bersih disk

Lihat dulu: `docker system df` (image, container, volume, build cache).

| Perintah | Menghapus | Risiko |
|---|---|---|
| `docker container prune` | container yang sudah berhenti | rendah |
| `docker image prune` | image tanpa tag (sisa build) | rendah |
| `docker builder prune` | cache build | rendah, build berikutnya lebih lama |
| `docker image prune -a` | semua image yang tidak dipakai container | sedang, harus unduh ulang |
| `docker system prune` | semua di atas (tanpa volume) | sedang |
| `docker volume prune` | volume yang tidak dipakai container **mana pun** | ⚠️ tinggi: data hilang |

Jebakan: container yang sudah `down` tidak lagi "memakai" volumenya, jadi `volume prune` ikut menghapus
volume itu (mis. model whisper 486 MB).

---

## 7. Lab jaringan (cyber)

```bash
docker network create labnet
docker run -d --name host1 --network labnet alpine sleep infinity
docker run -d --name host2 --network labnet alpine sleep infinity
docker exec -it host1 ping host2          # saling kenal lewat nama
```

Dua "device" murah untuk uji jaringan (mis. ARP dengan [evillimiter](../cyber/evillimiter.md));
pasang `tcpdump`/`iproute2` di dalamnya bila perlu.

---

## 8. Jebakan

- `docker run` dua kali = **dua container baru**, bukan menimpa. Kembali ke yang lama: `start` + `exec`.
- Data di dalam container hilang saat container dihapus → simpan di volume.
- `docker ps` hanya menampilkan yang hidup → `-a` untuk yang mati.
- Rahasia di `Dockerfile`/yaml ikut ke image dan git → pakai `env_file: .env`, dan `.env` masuk `.gitignore`.
- `-p 8080:8080` membuka port ke **semua** antarmuka jaringan (LAN juga). Hanya lokal: `-p 127.0.0.1:8080:8080`.

---

## 9. Di proyek saya

| Proyek | Container | Port | Catatan |
|---|---|---|---|
| Patih (`topik2/patih`) | `patih-router` (Go) | 8080 | build lokal, ±44 MB |
| | `patih-whisper` ([whisper](../ai/whisper.md)) | 8000 | image 3 GB, volume model 486 MB, RAM ±0,5 GB |

Matikan saat tidak dipakai: `docker compose --profile stt-lokal stop`.

---

← `README.md` (indeks) · → `vmware.md`
