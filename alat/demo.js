import { createServer as buatServer } from "node:http";
import { readFileSync as baca } from "node:fs";
import { buatRocky } from "../sumber/rocky.js";
import { buka } from "../sumber/data.js";
const rocky = buatRocky(buka(":memory:"), { PEMILIK: "demo" });
const laman = baca("alat/demo.html"),
  ikon = baca("dok/ikon.png");
const alamat = "127.0.0.1:4173";
buatServer(async (permintaan, respons) => {
  if (permintaan.headers.host !== alamat) {
    respons.writeHead(403).end();
    return;
  }
  const url = new URL(permintaan.url, "http://" + alamat);
  if (url.pathname === "/ikon.png") {
    respons.writeHead(200, { "Content-Type": "image/png" }).end(ikon);
    return;
  }
  if (url.pathname === "/") {
    respons
      .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      .end(laman);
    return;
  }
  const isi = url.searchParams.get("isi") || ".menu";
  const kode = isi.match(/^[.!/](\w+)/)?.[1];
  const item = rocky.daftar.get(rocky.alias.get(kode) || kode);
  if (
    !["Umum", "Hitung", "Teks", "Santai", "Agenda"].includes(item?.kategori)
  ) {
    respons.end("Dalam demo, coba .menu, .info, .help ai atau .calc 8*7.");
    return;
  }
  const hasil = await rocky.proses({
    isi,
    orang: "demo",
    ruang: "demo",
    nama: "Arif",
    kanal: "Demo lokal",
  });
  respons
    .writeHead(200, { "Content-Type": "text/plain; charset=utf-8" })
    .end(hasil);
}).listen(4173, "127.0.0.1", () =>
  console.log("Buka http://" + alamat + " • Ctrl+C untuk berhenti."),
);
