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
  const huruf = Array.from(hasil);
  for (let awal = 0; awal < huruf.length; awal += 2000)
    await kirim(huruf.slice(awal, awal + 2000).join(""));
}
export function sapaan(data, ruang, masuk, nama) {
  if (data.baca(ruang, masuk ? "sambut" : "pamit") === "aktif")
    return masuk
      ? "🌱 Selamat datang, " + nama + "! Ketik .menu untuk berkenalan."
      : "Sampai jumpa, " + nama + "!";
}
