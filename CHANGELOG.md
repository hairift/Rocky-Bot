# Riwayat versi

## v1.1.0 • 29 Desember 2026

- Judul dan kategori dicetak tebal, contoh perintah memakai huruf lebar tetap, dan pesan panjang dipisah di batas baris jika memungkinkan.
- Tujuh pilihan Ptero melalui `.model 1` hingga `.model 7`. Pilihan disimpan per pengguna dan ruang. Pergantian model memulai konteks baru.
- Rocky membersihkan judul otomatis Ptero dan mempertahankan jawaban satu baris.
- Galeri lipat untuk WhatsApp, Telegram, QR, dan demo peramban. [Buka galeri](https://github.com/hairift/Rocky-Bot#galeri-whatsapp-dan-telegram).
- 19 tes otomatis, termasuk 128 perintah di masing-masing konektor simulasi dan pemindaian QR dokumentasi. Akun asli, tindakan admin langsung, dan unduhan situs publik tetap bergantung pada konfigurasi pengguna serta layanan terkait.

Instal dengan `npm ci` dan jalankan `npm start` setelah [mengatur kanal](https://github.com/hairift/Rocky-Bot#mulai-di-komputer). Untuk memperbarui v1.0.0, cadangkan direktori data dan pertahankan berkas konfigurasi pribadi.

## v1.0.0 • 29 Desember 2026

Rilis perdana Rocky Bot milik Muhammad Arif Triyana.

- WhatsApp melalui Baileys dan Telegram melalui grammY, dengan awalan titik, tanda seru dan garis miring.
- 128 perintah utama dalam sembilan kategori. Menu, pencarian dan bantuan membaca daftar fungsi yang sama.
- Ptero AI dengan konteks terbatas, pemilihan model melalui konfigurasi dan pembatalan.
- Agenda SQLite, konversi media, administrasi grup, statistik dan akses khusus pemilik.
- Demo lokal, logo Rocky, ikon PNG dan ICO, tangkapan layar, panduan VPS serta konfigurasi Docker.
- Pengujian otomatis tanpa kredensial dan pemeriksaan Ptero opsional.

### Instalasi

Unduh arsip proyek, ekstrak, pasang Node.js 22.18+ dan FFmpeg, lalu jalankan `npm ci` dan `npm run demo`. Ikuti [panduan aktivasi](https://github.com/hairift/Rocky-Bot#mulai-di-komputer) untuk konfigurasi akun. Arsip tidak menyertakan token atau sesi.

### Batasan

Pengiriman langsung memerlukan akun yang sudah ditautkan. Integrasi WhatsApp menggunakan pustaka tidak resmi. Unduhan video bersifat opsional dan bergantung pada dukungan situs. Ketersediaan model dan biaya mengikuti akun Ptero.
