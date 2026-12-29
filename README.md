<div align="center">
<img src="dok/ikon.png" width="148" alt="Rocky, manusia batu dengan tunas hijau dan syal jingga">

# Rocky Bot

**Satu asisten untuk WhatsApp dan Telegram.**<br>
Tanya Rocky, buat stiker, kelola grup, dan ingat tenggat kuliah dari ruang percakapan yang sama.

[![Versi](https://img.shields.io/badge/versi-1.1.0-f6bc49?style=flat-square&logo=github)](https://github.com/hairift/Rocky-Bot/releases/latest)
![Node](https://img.shields.io/badge/Node.js-22.18%2B-24654f?style=flat-square&logo=nodedotjs)
![Perintah](https://img.shields.io/badge/perintah-128-19344c?style=flat-square)
[![Pengujian](https://github.com/hairift/Rocky-Bot/actions/workflows/pengujian.yml/badge.svg)](https://github.com/hairift/Rocky-Bot/actions/workflows/pengujian.yml)

[Katalog perintah](dok/PERINTAH.md) · [Panduan VPS](dok/VPS.md) · [Catatan rilis](CHANGELOG.md) · [Lisensi](LICENSE)
</div>

## Kenalan dengan Rocky

Ketik `.menu` untuk melihat semua kategori. Gunakan `.menu media` untuk membuka satu kategori, `.cari foto` untuk mencari fungsi, dan `.help s` untuk mempelajari satu perintah. Rocky mengenali awalan `.`, `!` dan `/`.

| Kebutuhan | Coba kirim |
| --- | --- |
| Tanya jawab dengan konteks | `.ai Jelaskan apa itu indeks basis data` lalu `.ai Beri contoh` |
| Mulai percakapan baru | `.reset` |
| Persiapan ujian | `.kuis struktur data`, `.kartu fotosintesis` |
| Catatan dan tugas | `.catat Bawa laptop`, `.tugas Kirim revisi`, `.daftartugas`, `.selesai 2` |
| Pengingat | `.ingat 30m Cek laporan`, `.pengingat`, `.batalingat 3` |
| Gambar dan stiker | Balas foto dengan `.s`, `.kotak` atau `.fotopdf` |
| Dokumen | `.pdf Agenda rapat` atau kirim PDF dengan keterangan `.mergepdf` sambil membalas PDF kedua |
| Audio | Balas rekaman milik sendiri dengan `.tovn`, `.tomp3` atau `.towav` |
| Administrasi | `.infogrup`, `.sambut aktif`, `.antilink aktif` |
| Status | `.ping`, `.info`, `.statistik` dan `.kesehatan` untuk pemilik |

128 perintah utama mencakup fungsi khusus admin, pemilik, dan fitur opsional. Alias seperti `.help`, `.aimodel` dan `.kick` tidak menambah hitungan. [Lihat seluruh fungsi dan contoh](dok/PERINTAH.md).

## Galeri WhatsApp dan Telegram

Buka bagian di bawah untuk melihat contohnya. Gambar percakapan berasal dari simulasi lokal dengan keluaran Rocky v1.1.0 dan pemformatan masing-masing konektor. Bentuk gelembung, waktu, dan indikator kirim merupakan ilustrasi. Tampilan aplikasi asli dapat berbeda.

<details>
<summary><strong>Menu lengkap</strong> · WhatsApp dan Telegram</summary>

Ketik `.menu` atau `/menu`. Gunakan `.menu agenda` untuk melihat satu kategori beserta keterangannya.

| WhatsApp | Telegram |
| :---: | :---: |
| <img src="dok/wa-menu.png" width="380" alt="Simulasi WhatsApp • Menu lengkap"> | <img src="dok/tg-menu.png" width="380" alt="Simulasi Telegram • Menu lengkap"> |

</details>

<details>
<summary><strong>Bantuan stiker dan status bot</strong> · WhatsApp dan Telegram</summary>

Ketik `.help s` untuk petunjuk membuat stiker. Gunakan `.info` untuk melihat model dan status proses.

| WhatsApp | Telegram |
| :---: | :---: |
| <img src="dok/wa-bantuan.png" width="380" alt="Simulasi WhatsApp • Bantuan stiker dan status bot"> | <img src="dok/tg-bantuan.png" width="380" alt="Simulasi Telegram • Bantuan stiker dan status bot"> |

</details>

<details>
<summary><strong>Pilihan model dan contoh pertanyaan</strong> · WhatsApp dan Telegram</summary>

Ketik `.model` lalu pilih nomor, misalnya `.model 2`. Ketik `.ai` diikuti pertanyaan.

| WhatsApp | Telegram |
| :---: | :---: |
| <img src="dok/wa-model.png" width="380" alt="Simulasi WhatsApp • Pilihan model dan contoh pertanyaan"> | <img src="dok/tg-model.png" width="380" alt="Simulasi Telegram • Pilihan model dan contoh pertanyaan"> |

</details>

<details>
<summary><strong>Membuat dan memindai QR</strong> · WhatsApp dan Telegram</summary>

Kirim `.qr https://github.com/hairift/Rocky-Bot`, lalu **balas gambar** dengan `.scanqr`. Kedua QR di bawah berisi alamat repositori Rocky.

| WhatsApp | Telegram |
| :---: | :---: |
| <img src="dok/wa-qr.png" width="380" alt="Simulasi WhatsApp • Membuat dan memindai QR"> | <img src="dok/tg-qr.png" width="380" alt="Simulasi Telegram • Membuat dan memindai QR"> |

</details>

<details>
<summary><strong>Contoh QR penautan WhatsApp di terminal</strong></summary>

Jalankan `npm start` dengan `WHATSAPP=ya`. Pindai hanya kode dari terminal pribadi Anda. Gambar ini menggunakan data contoh yang tidak dapat membuka sesi.

<img src="dok/terminal.png" width="445" alt="Contoh terminal Rocky dengan QR demonstrasi tanpa sesi">

Telegram menggunakan token BotFather. Simpan token di `.env` dan jangan kirim tangkapan layar token.

</details>

<details>
<summary><strong>Demo lokal di peramban</strong></summary>

<p align="center"><img src="dok/menu.png" width="47%" alt="Menu demo dengan sepuluh kategori"> <img src="dok/bantuan.png" width="47%" alt="Bantuan dan status demo"></p>

</details>

## Cakupan verifikasi

[Pengujian otomatis](https://github.com/hairift/Rocky-Bot/actions/workflows/pengujian.yml) mencakup pemanggilan setiap perintah melalui kedua konektor dalam simulasi. Terdapat 128 perintah utama dan 10 kategori.

- SQLite, pembuatan stiker, gambar, PDF, FFmpeg dan pemindaian QR diproses secara lokal. Tes memindai ulang tiga gambar QR dalam galeri ini.
- Pengujian konektor mengganti jaringan WhatsApp, Telegram, Ptero dan pemanggilan yt-dlp dengan data uji. Pengujian tersebut tidak mengirim pesan, mengubah anggota grup, atau mengunduh video dari situs publik.
- Di luar tes otomatis, tujuh model Ptero telah menjawab permintaan uji pada akun pengembangan. Tarif dan batas penggunaan dapat berubah.
- Setelah menautkan akun, uji `.ping`, `.menu`, `.model`, `.ai halo`, `.qr Halo`, balas QR dengan `.scanqr`, lalu coba `.ingat 30d Tes`. Periksa izin dan moderasi hanya di grup uji yang Anda kelola.

## Mulai di komputer

Gunakan Node.js 22.18 atau lebih baru, npm dan Git. Pasang FFmpeg untuk konversi suara dan pengujian. Pada Windows, FFmpeg dapat dipasang dengan `winget install Gyan.FFmpeg`. Buka ulang terminal setelah pemasangan.

```bash
git clone https://github.com/hairift/Rocky-Bot.git
cd Rocky-Bot
npm ci
npm run demo
```

Buka [demo lokal](http://127.0.0.1:4173). Coba tombol pintas atau ketik `.calc (15+5)*3`. Demo membatasi fungsi ke menu, informasi, agenda sementara, hitung, teks dan permainan ringan. Hentikan dengan Ctrl+C.

Jika belum ada `.env`, salin `.env.contoh` menjadi `.env`. Gunakan `Copy-Item .env.contoh .env` di PowerShell atau `cp .env.contoh .env` di Linux. Pertahankan konfigurasi lokal yang sudah ada.

### 1. Sambungkan Ptero

Isi `KUNCI_PTERO` di `.env`, lalu jalankan `npm run periksa`. Pemeriksaan meminta katalog model dan satu jawaban singkat. Model awal adalah `llama-4-scout-cf:cfworkers`. Ketersediaan, tarif dan kuota mengikuti akun Ptero. Pilih model yang tersedia di paket Anda. Rocky tidak beralih otomatis ke model berbayar.

Rocky mengirim teks permintaan AI ke [Ptero](https://ptero.pro/) melalui `/wp-json/mlp/v1/chat/completions`. Hanya `.ai` yang menggunakan konteks empat pertukaran terakhir per akun dan ruang. Konteks kedaluwarsa setelah 30 menit tanpa aktivitas dan hilang ketika proses berhenti. Perintah `.reset` membersihkan konteks lokal, tanpa menghapus data yang sudah dikirim ke penyedia.

#### Pilih model di percakapan

Kirim `.model` untuk melihat pilihan. Perubahan disimpan khusus akun dan ruang tersebut, sekaligus menghapus konteks AI sebelumnya. Untuk kembali ke Llama, kirim `.model 1`. Rocky memeriksa katalog Ptero sebelum menyimpan perubahan.

| Perintah | Model |
| --- | --- |
| `.model 1` | Llama 4 Scout |
| `.model 2` | GPT-6 Luna |
| `.model 3` | GPT-6.1 Terra |
| `.model 4` | SenseNova 6.8 Flash Lite |
| `.model 5` | Nemotron 3.5 Super VL |
| `.model 6` | Agnes 3.0 Flash |
| `.model 7` | Agnes 2.5 Flash |

Ketujuh model dipilih berdasarkan daftar gratis yang diberikan pemilik. Periksa paket akun Ptero sebelum membuka akses ke orang lain. Rocky mengirim teks saja, termasuk ketika model mendukung gambar.

### 2. Aktifkan satu atau kedua kanal

**WhatsApp**

1. Atur `WHATSAPP=ya` lalu jalankan `npm start`.
2. Di ponsel, buka WhatsApp → Perangkat tertaut → Tautkan perangkat. Pindai QR di terminal pribadi.
3. Buka percakapan dengan nomor sendiri dan kirim `.menu`. Pesan perintah dari akun tertaut di chat sendiri diperlakukan sebagai pemilik. Untuk akun lain, minta pengguna mengirim `.id` ke bot.
4. Gunakan `.izinkan` diikuti ID akun atau ID ruang grup dari hasil tersebut. Salin persis, termasuk akhiran `@lid`, `@s.whatsapp.net` atau `@g.us`.

Integrasi memakai Baileys, pustaka WhatsApp Web tidak resmi. Gunakan nomor khusus bila memungkinkan. Perubahan protokol dapat mengganggu koneksi dan penggunaan otomatis dapat berisiko bagi akun. Hindari spam. Rocky tidak membuka media sekali lihat.

**Telegram**

1. Buka [@BotFather](https://t.me/BotFather), gunakan `/newbot` dan ikuti petunjuk. Pasang [ikon Rocky](dok/ikon.png) sebagai foto profil bot.
2. Isi `TOKEN_TELEGRAM`, jalankan `npm start`, lalu kirim `/id` secara pribadi ke bot baru.
3. Salin ID akun Anda, misalnya `tg:123456`, ke `PEMILIK`. Mulai ulang bot lalu kirim `/start`.
4. Tambahkan bot ke grup, kirim `/id` di grup dan izinkan ID ruang dari chat pemilik. Beri hak admin yang dibutuhkan untuk moderasi. Jika pesan biasa tidak diterima karena mode privasi, gunakan perintah garis miring atau sesuaikan pengaturan di BotFather dengan persetujuan anggota.

### 3. Pahami akses dan data

| Variabel | Nilai awal dan kegunaan |
| --- | --- |
| `PEMILIK` | Kosong. Isi ID akun dipisah koma, misalnya `tg:123456,wa:628123456789@s.whatsapp.net`. |
| `AKSES` | `terbatas` menerima pemilik, akun atau ruang yang diizinkan. `terbuka` memungkinkan semua pengguna memakai fitur umum termasuk AI. |
| `OBROLAN_OTOMATIS` | `tidak`. Jika `ya`, pesan teks pribadi pengguna berizin tanpa perintah ikut dikirim ke AI. |
| `UNDUHAN` | `tidak`. Gunakan `ya` hanya untuk pemilik yang telah memasang yt-dlp. |
| `ZONA_WAKTU` | `Asia/Jakarta`. Alternatif `Asia/Makassar` atau `Asia/Jayapura`. |
| `MODEL_AI` | ID model awal sesuai katalog Ptero. Pilihan yang sudah disimpan di ruang tetap berlaku. |

- `.id` tersedia sebelum izin diberikan. `.izin`, `.izinkan tg:123456` dan `.cabut tg:123456` hanya untuk pemilik melalui pesan pribadi. Izin ruang berlaku bagi seluruh anggota. Mencabut izin akun tidak membatalkan izin ruang.
- Perintah grup memeriksa status admin pemanggil. Untuk `.promosi` dan `.turunkan`, Rocky juga memeriksa pembuat grup. `.keluarkan` di Telegram mengeluarkan anggota lalu membuka kemungkinan bergabung kembali. `.antilink` memeriksa teks HTTP dan HTTPS yang diterima. Kirim `.antilink mati` untuk menonaktifkannya.
- Agenda disimpan per akun dan ruang. Semua balasan di grup, termasuk pengingat, terlihat oleh anggota. Gunakan chat pribadi untuk materi pribadi. Durasi memakai `d` detik, `m` menit, `j` jam atau `h` hari. Bot memeriksa agenda setiap lima detik ketika berjalan.
- SQLite lokal di `data/` menyimpan agenda, izin, statistik, pengaturan grup serta 500 catatan aktivitas terakhir berupa waktu, nama perintah dan status. Direktori sesi WhatsApp dan cadangan perlu dilindungi seperti kata sandi. Jangan unggah `.env`, QR, sesi atau basis data.
- Batas masukan 3.500 karakter, 15 perintah per menit untuk pengguna biasa, enam pekerjaan bersamaan dan satu proses per akun per ruang. `.batal` dapat menghentikan permintaan AI atau proses eksternal yang mendukung pembatalan.

### 4. Media dan layanan opsional

Batas berkas 12 MiB, gambar masukan 24 megapiksel dan audio keluaran maksimum lima menit. Stiker gambar bersifat statis. PDF teks memakai font Latin bawaan. `.hd` memakai pembesaran dan penajaman lokal. `.samarkan` hanya mengenali pola surel dan angka panjang. Tinjau hasil sebelum membagikan.

`.dl` dan delapan perintah situs menggunakan yt-dlp untuk tautan video HTTPS publik berizin. Batas diatur ke MP4 hingga 720p dan durasi di bawah sepuluh menit. Ketersediaan bergantung pada format, versi alat, wilayah dan kebijakan situs. Gunakan hanya konten milik sendiri atau yang diizinkan. Tidak ada dukungan untuk mengakali akses privat, DRM atau mengunduh katalog musik.

## Pemeliharaan

- [Panduan Docker, VPS gratis, pencadangan dan pemulihan](dok/VPS.md)
- `npm test` menjalankan pengujian otomatis tanpa token asli. `npm run katalog` membangun ulang daftar perintah langsung dari kode.
- `sumber/rocky.js` mengatur izin, menu dan eksekusi. Konektor berada di `sumber/telegram.js` dan `sumber/whatsapp.js`. Modul fitur dipisahkan di `ai.js`, `alat.js`, `media.js` dan `data.js`.
- [Logo resolusi penuh](dok/rocky.png) · [Ikon 256 piksel](dok/ikon.png) · [Ikon Windows](dok/rocky.ico)

## Kepemilikan

© 2026 **Muhammad Arif Triyana**. Seluruh hak dilindungi. Repositori publik ini berlisensi [proprietari](LICENSE). Pustaka pihak ketiga mengikuti lisensinya masing-masing.
