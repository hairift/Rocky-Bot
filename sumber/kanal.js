import { batas } from "./media.js";
export async function tampung(aliran) {
  const bagian = [];
  let ukuran = 0;
  for await (const potong of aliran) {
    ukuran += potong.length;
    if (ukuran > batas) throw Error("Berkas melebihi batas.");
    bagian.push(potong);
  }
  return Buffer.concat(bagian);
}
export async function jawab(hasil, kirim, unggah) {
  if (!hasil) return;
  if (typeof hasil !== "string") return unggah(hasil);
  // Utamakan batas baris agar contoh dan judul tetap utuh.
  const huruf = Array.from(hasil);
  let awal = 0;
  while (awal < huruf.length) {
    let akhir = Math.min(awal + 2000, huruf.length);
    if (akhir < huruf.length) {
      const batasBaris = huruf.lastIndexOf("\n", akhir - 1);
      if (batasBaris > awal + 1000) akhir = batasBaris + 1;
    }
    await kirim(huruf.slice(awal, akhir).join(""));
    awal = akhir;
  }
}
export function sapaan(data, ruang, masuk, nama) {
  if (data.baca(ruang, masuk ? "sambut" : "pamit") === "aktif")
    return masuk
      ? "🌱 Selamat datang, " + nama + "! Ketik .menu untuk berkenalan."
      : "Sampai jumpa, " + nama + "!";
}
