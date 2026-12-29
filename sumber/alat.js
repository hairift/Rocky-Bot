import { randomInt as acak, randomUUID as identitas } from "node:crypto";
import { Parser as Pengurai } from "expr-eval-fork";
import { tanggal } from "./data.js";
const angka = (nilai) =>
  nilai.toLocaleString("id-ID", { maximumFractionDigits: 8 });
const pecah = (teks) => teks.split(/[,\s]+/).map(Number);
function hitung(teks) {
  if (!/^[\d+*/^%.() -]{1,150}$/.test(teks))
    return "Gunakan angka, kurung dan + - * / % ^.";
  const hasil = Pengurai.evaluate(teks);
  return Number.isFinite(hasil) ? angka(hasil) : "Hasil tidak terdefinisi.";
}
export function pasangAlat(tambah) {
  const alat = tambah("Hitung");
  alat(
    "calc",
    "Kalkulator aritmetika",
    ({ teks }) => hitung(teks),
    "(25 + 5) * 4",
  );
  const rumus = {
    jumlah: (daftar) => daftar.reduce((a, b) => a + b, 0),
    rata: (daftar) => rumus.jumlah(daftar) / daftar.length,
    median: (daftar) => {
      const urut = daftar.sort((a, b) => a - b);
      return (
        (urut[Math.floor(urut.length / 2)] +
          urut[Math.floor((urut.length - 1) / 2)]) /
        2
      );
    },
    minimum: (daftar) => Math.min(...daftar),
    maksimum: (daftar) => Math.max(...daftar),
    persen: ([persen, nilai]) => (persen * nilai) / 100,
    diskon: ([harga, potongan]) => harga * (1 - potongan / 100),
    bagi: ([total, orang]) => total / orang,
    celcius: ([suhu]) => ((suhu - 32) * 5) / 9,
    fahrenheit: ([suhu]) => (suhu * 9) / 5 + 32,
    lingkaran: ([jari]) => Math.PI * jari ** 2,
    segitiga: ([alas, tinggi]) => (alas * tinggi) / 2,
  };
  const arti = {
    rata: "Rata-rata",
    persen: "Persentase dari nilai",
    diskon: "Harga setelah diskon persen",
    bagi: "Patungan per orang",
    celcius: "Fahrenheit ke Celsius",
    fahrenheit: "Celsius ke Fahrenheit",
    lingkaran: "Luas dari jari-jari",
    segitiga: "Luas dari alas dan tinggi",
  };
  for (const [nama, fungsi] of Object.entries(rumus))
    alat(
      nama,
      arti[nama] || "Hitung " + nama,
      ({ teks }) => {
        const daftar = pecah(teks),
          hasil = fungsi(daftar);
        return daftar.every(Number.isFinite) && Number.isFinite(hasil)
          ? angka(hasil)
          : "Periksa angkanya. Gunakan titik untuk desimal.";
      },
      {
        diskon: "50000 20",
        persen: "15 200",
        bagi: "120000 4",
        celcius: "86",
        fahrenheit: "30",
        lingkaran: "7",
        segitiga: "8 4",
      }[nama] || "3 7 11",
    );
  const olah = tambah("Teks");
  const aksi = {
    besar: ["Huruf kapital", (isi) => isi.toUpperCase()],
    kecil: ["Huruf kecil", (isi) => isi.toLowerCase()],
    judul: [
      "Kapital di awal kata",
      (isi) =>
        isi.toLowerCase().replace(/\b\w/g, (huruf) => huruf.toUpperCase()),
    ],
    balik: ["Balik karakter", (isi) => [...isi].reverse().join("")],
    rapi: ["Rapikan spasi", (isi) => isi.replace(/\s+/g, " ")],
    kata: [
      "Jumlah kata dan karakter",
      (isi) =>
        isi.split(/\s+/).length + " kata • " + [...isi].length + " karakter",
    ],
    slug: [
      "Buat nama untuk URL",
      (isi) =>
        isi
          .toLowerCase()
          .replace(/[^\p{L}\d]+/gu, "-")
          .replace(/^-|-$/g, ""),
    ],
    unik: [
      "Hapus kata ganda",
      (isi) => [...new Set(isi.split(/\s+/))].join(" "),
    ],
    urut: [
      "Urutkan kata",
      (isi) =>
        isi
          .split(/\s+/)
          .sort((a, b) => a.localeCompare(b, "id"))
          .join(" "),
    ],
    samarkan: [
      "Samarkan surel dan deret angka panjang",
      (isi) => isi.replace(/\S+@\S+|\+?\d[\d -]{5,}\d/g, "[disamarkan]"),
    ],
    base64: ["Ubah ke Base64", (isi) => Buffer.from(isi).toString("base64")],
    baca64: [
      "Baca Base64",
      (isi) => Buffer.from(isi, "base64").toString(),
      "SGFsbw==",
    ],
    url: ["Sandikan komponen URL", encodeURIComponent],
    bacaurl: ["Baca komponen URL", decodeURIComponent, "Halo%20Rocky"],
    json: [
      "Rapikan JSON",
      (isi) => JSON.stringify(JSON.parse(isi), null, 2),
      '{"nilai":10}',
    ],
  };
  for (const [nama, [arti, ubah, contoh]] of Object.entries(aksi))
    olah(
      nama,
      arti,
      ({ teks }) => ubah(teks) || "Tidak ada hasil.",
      contoh || "halo Rocky",
    );
  const lain = tambah("Santai");
  lain("waktu", "Tanggal dan jam bot", () => tanggal(Date.now()));
  lain("uuid", "Buat ID unik", () => identitas());
  lain("dadu", "Lempar dadu", () => "🎲 " + acak(1, 7));
  lain("koin", "Lempar koin", () => (acak(2) ? "Angka" : "Gambar"));
  lain(
    "pilih",
    "Pilih satu opsi",
    ({ teks }) => {
      const opsi = teks.split("|");
      return opsi[acak(opsi.length)].trim();
    },
    "kopi | teh",
  );
  lain(
    "acak",
    "Acak urutan nama",
    ({ teks }) => {
      const daftar = teks.split("|");
      for (let i = daftar.length - 1; i > 0; i--) {
        const j = acak(i + 1);
        [daftar[i], daftar[j]] = [daftar[j], daftar[i]];
      }
      return daftar.join("\n");
    },
    "Ari | Rani | Budi",
  );
  lain(
    "angka",
    "Angka acak dari 1 sampai batas",
    ({ teks }) =>
      /^\d{1,8}$/.test(teks) && +teks > 0
        ? String(acak(1, +teks + 1))
        : "Batas harus 1–99999999.",
    "100",
  );
}
