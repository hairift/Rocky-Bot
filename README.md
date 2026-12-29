<div align="center">
<img src="dok/ikon.png" width="148" alt="Rocky, manusia batu dengan tunas hijau dan syal jingga">

# Rocky Bot

**Satu asisten untuk WhatsApp dan Telegram.**<br>
Tanya Rocky, buat stiker, kelola grup, dan ingat tenggat kuliah dari ruang percakapan yang sama.

[![Versi](https://img.shields.io/badge/versi-1.0.0-f6bc49?style=flat-square&logo=github)](https://github.com/hairift/Rocky-Bot/releases/latest)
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

## Tampilan

Tangkapan layar dari demo lokal dengan mesin perintah yang sama. Tampilan akhir mengikuti aplikasi pesan masing-masing.

<p align="center"><img src="dok/menu.png" width="47%" valign="top" alt="Menu Rocky dengan sembilan kategori"> <img src="dok/bantuan.png" width="47%" valign="top" alt="Bantuan AI dan status proses demo"></p>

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
| `MODEL_AI` | Identitas model sesuai `.model`. |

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
