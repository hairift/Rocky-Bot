import { buatRocky, versi } from "../sumber/rocky.js";
import { buka } from "../sumber/data.js";
import { writeFileSync as tulis } from "node:fs";
const { daftar, alias } = buatRocky(buka(":memory:"));
const baris = [
  "# Katalog Rocky v" + versi,
  "",
  daftar.size +
    " perintah utama. Alias tidak dihitung. Awali dengan titik, tanda seru atau garis miring. Untuk melihat panduan, ketik `.help nama`.",
  "",
  "Perintah Grup memerlukan admin. Promosi dan penurunan admin hanya untuk pembuat grup. Unduhan dan Pemilik hanya tersedia lewat pesan pribadi pemilik. Media tanpa contoh teks memerlukan lampiran.",
];
let kategori;
for (const item of daftar.values()) {
  if (kategori !== item.kategori) {
    kategori = item.kategori;
    baris.push(
      "",
      "## " + kategori,
      "",
      "Perintah | Fungsi | Contoh | Alias",
      "---|---|---|---",
    );
  }
  const lain = [...alias]
    .filter(([, tujuan]) => tujuan === item.nama)
    .map(([nama]) => "." + nama)
    .join(", ");
  baris.push(
    [
      "`." + item.nama + "`",
      item.arti,
      "`." + item.nama + (item.contoh ? " " + item.contoh : "") + "`",
      lain || "—",
    ]
      .map((teks) => teks.replaceAll("|", "\\|"))
      .join(" | "),
  );
}
tulis("dok/PERINTAH.md", baris.join("\n") + "\n");
