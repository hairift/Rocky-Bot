// Telegram menghitung posisi dalam unit UTF-16, sama dengan indeks string JavaScript.
export function tata(teks, perintah) {
  const kode = perintah
    .trim()
    .match(/^[.!/]([a-z0-9]+)/i)?.[1]
    .toLowerCase();
  const entitas = [];
  function tandai(jenis, awal, isi) {
    if (isi) entitas.push({ type: jenis, offset: awal, length: isi.length });
  }
  let awal = 0;
  const menu = [
    "menu",
    "start",
    "help",
    "bantuan",
    "info",
    "model",
    "aimodel",
    "cari",
    "id",
    "statistik",
    "mystats",
    "populer",
    "kesehatan",
    "health",
  ].includes(kode);
  if (menu) {
    for (const baris of teks.split("\n")) {
      const label = baris.match(
        /^(Akses|Perintah|Aktif|Memori|AI|Akun|Ruang|Alias|Model aktif|Awalan|RAM bebas|Heap|Proses aktif)(?= • | )/,
      );
      if (
        /^🪨 |^[A-Za-z]+  ·  \d+$|^[A-Za-z]+  \/  \.\w+$|^Contoh pemakaian$/.test(
          baris,
        )
      ) {
        tandai("bold", awal, baris);
      } else if (label) tandai("bold", awal, label[1]);
      else if (/^\.[a-z0-9]+( — | • | × )/.test(baris)) {
        tandai("code", awal, baris.split(" ")[0]);
      } else if (/^\.\w+/.test(baris) && ["help", "bantuan"].includes(kode)) {
        tandai("code", awal, baris);
      } else if (
        baris.startsWith("Coba ") ||
        baris.startsWith("Ganti dengan ")
      ) {
        for (const cocok of baris.matchAll(/\.\w+ \w+/g))
          tandai("code", awal + cocok.index, cocok[0]);
      }
      awal += baris.length + 1;
    }
  }
  return entitas;
}
export function untukWhatsApp(teks, perintah) {
  for (const bagian of tata(teks, perintah).reverse()) {
    const tanda = bagian.type === "bold" ? "*" : "`";
    const akhir = bagian.offset + bagian.length;
    teks =
      teks.slice(0, bagian.offset) +
      tanda +
      teks.slice(bagian.offset, akhir) +
      tanda +
      teks.slice(akhir);
  }
  return teks;
}
export function untukTelegram(teks, perintah) {
  return {
    entities: tata(teks, perintah).slice(0, 100),
    link_preview_options: { is_disabled: true },
  };
}
