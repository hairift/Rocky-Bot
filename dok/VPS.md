# Menjalankan Rocky sepanjang hari

## Memilih mesin

**Rekomendasi awal untuk Rocky adalah Oracle Cloud Always Free.** Coba Ubuntu pada VM.Standard.A1.Flex dengan 1 OCPU, RAM 4 GB dan penyimpanan 50 GB di wilayah asal akun. Pastikan konsol menampilkan Always Free dan periksa estimasi biaya sebelum membuat mesin. Kapasitas bisa habis. Kuota A1 yang dicantumkan Oracle saat panduan dibuat setara hingga 2 OCPU dan 12 GB RAM secara total. Mesin yang dianggap menganggur selama tujuh hari dapat ditarik kembali. Pendaftaran umumnya memerlukan kartu dan nomor telepon. [Ketentuan sumber daya Oracle](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) · [Pendaftaran](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier.htm)

**Alternatif Google Compute Engine** menyediakan waktu pakai setara satu e2-micro per bulan di us-west1, us-central1 atau us-east1, 30 GB disk persisten standar serta kuota transfer keluar terbatas. Periksa biaya IP eksternal, jaringan dan disk, serta syarat akun penagihan. Pilih mesin kecil ini untuk percakapan ringan. [Batas Google Cloud](https://docs.cloud.google.com/free/docs/free-cloud-features#compute) · [Tarif jaringan](https://cloud.google.com/vpc/network-pricing)

Periksa ulang kuota di konsol. Aktifkan peringatan biaya. Peringatan tidak menghentikan pengeluaran. Jika belum siap memakai layanan cloud, jalankan Rocky di komputer sendiri selama komputer terhubung dan tidak tidur.

## Instalasi di Ubuntu

1. Buat mesin dengan kunci SSH. Batasi port SSH ke IP Anda. Bot menggunakan koneksi keluar, sehingga tidak membutuhkan domain atau port web publik.
2. Masuk melalui SSH. Pasang Git, [Docker Engine dan Compose untuk Ubuntu](https://docs.docker.com/engine/install/ubuntu/). Jalankan contoh berikut dengan akun yang memiliki akses Docker.
3. Salin isi konfigurasi secara pribadi. Kunci lokal di komputer tidak ikut masuk ke GitHub. Gunakan kunci baru jika kunci lama pernah dibagikan.

```bash
git clone https://github.com/hairift/Rocky-Bot.git
cd Rocky-Bot
umask 077
cp .env.contoh .env
nano .env
docker compose build
docker compose run --rm rocky npm run periksa
docker compose up -d
docker compose logs -f --tail 40 rocky
```

Atur setidaknya satu kanal di `.env` sebelum memulai. Untuk WhatsApp, lebarkan terminal dan pindai QR dari menu Perangkat tertaut. Tekan Ctrl+C untuk keluar dari tampilan log. Jangan bagikan log karena dapat memuat QR. Hindari menjalankan dua proses dengan sesi atau token yang sama.

## Operasi

- Lihat status dengan `docker compose ps`, lalu uji `.ping` dan `.info`.
- Seusai perubahan konfigurasi jalankan `docker compose up -d --force-recreate`.
- Untuk pembaruan, cadangkan data dahulu lalu jalankan `git pull --ff-only` dan `docker compose up -d --build`.
- Untuk menghentikan layanan gunakan `docker compose down`. Pertahankan volume penyimpanan.
- Untuk menyalin basis data, kirim `.cadangan` melalui pesan pribadi pemilik. Gunakan nama berkas yang dikembalikan, misalnya `docker compose cp rocky:/aplikasi/data/salinan-123.sqlite ./salinan-123.sqlite`. Simpan terenkripsi di luar VPS. Hapus salinan lama ketika tidak dibutuhkan.
- Untuk pemulihan, hentikan bot dan simpan salinan seluruh volume terlebih dahulu. Pulihkan berkas cadangan sebagai `rocky.sqlite` dalam volume baru tanpa berkas WAL atau SHM lama. Pastikan pengguna aplikasi dapat menulis dan tautkan ulang WhatsApp.
- Jika sesi keluar, periksa Perangkat tertaut dan cabut sesi lama. Saat bot berhenti, pindahkan direktori `data/whatsapp` ke lokasi pribadi untuk pemulihan, lalu jalankan ulang dan pindai kode baru.

## Diagnosis

| Gejala | Pemeriksaan |
| --- | --- |
| AI tidak menjawab | Jalankan `npm run periksa` di lingkungan bot. Periksa model, kunci, jaringan dan kuota Ptero. |
| Telegram diam | Cek token, proses lain, ID akun dan mode privasi grup. Mulai lewat pesan pribadi. |
| WhatsApp diam | Periksa perangkat tertaut, gunakan `.id` dari akun tujuan dan pastikan ID cocok termasuk akhiran LID. |
| Admin gagal | Pastikan bot dan pemanggil memiliki hak yang sesuai. Telegram membatasi perubahan hak admin. |
| Media gagal | Periksa batas ukuran, tipe berkas, FFmpeg, font dan ruang sementara. |
| Unduhan gagal | Periksa versi yt-dlp, format MP4, akses publik dan pembatasan situs. Versi bawaan distribusi dapat tertinggal. |
| Proses berhenti | Periksa log pribadi, kapasitas RAM, penyimpanan dan status mesin penyedia. |
