import gambar from "sharp";
import qr from "qrcode";
import pindai from "jsqr";
import Dokumen from "pdfkit";
import { PDFDocument as BerkasPDF } from "pdf-lib";
import { execFile as eksekusi } from "node:child_process";
import { promisify as janjikan } from "node:util";
import {
  mkdtemp,
  readFile,
  writeFile,
  rm,
  stat,
  readdir,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join as gabung } from "node:path";
const jalankan = janjikan(eksekusi);
export const batas = 12 * 1024 * 1024;
export function berkas(isi, nama, jenis = "dokumen") {
  if (isi.length > batas) throw Error("Terlalu besar");
  return { isi: Buffer.from(isi), nama, jenis };
}
async function sementara(proses) {
  const folder = await mkdtemp(gabung(tmpdir(), "rocky-"));
  try {
    return await proses(folder);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
async function baca(lokasi) {
  if ((await stat(lokasi)).size > batas) throw Error("Berkas terlalu besar");
  return readFile(lokasi);
}
const buka = (isi) => gambar(isi, { limitInputPixels: 24000000 }).rotate();
const stiker = async (sumber) =>
  berkas(
    await sumber
      .resize(512, 512, { fit: "contain", background: "#0000" })
      .webp({ quality: 65 })
      .toBuffer(),
    "rocky.webp",
    "stiker",
  );
function cetak(teks) {
  const pdf = new Dokumen({ size: "A4", margin: 55 });
  const bagian = [];
  return new Promise((selesai, gagal) => {
    pdf
      .on("data", (potong) => bagian.push(potong))
      .on("error", gagal)
      .on("end", () => selesai(Buffer.concat(bagian)));
    pdf
      .font("Helvetica-Bold")
      .fontSize(20)
      .fillColor("#203655")
      .text("Rocky")
      .moveDown();
    pdf.font("Helvetica").fontSize(12).text(teks, { lineGap: 5 }).end();
  });
}
export function pasangMedia(tambah, eksekusiUnduhan = jalankan) {
  const pasang = tambah("Media");
  pasang(
    "qr",
    "Buat kode QR",
    async ({ teks }) =>
      berkas(await qr.toBuffer(teks, { width: 720 }), "kode.png", "gambar"),
    "Halo Rocky",
  );
  pasang("scanqr", "Baca kode QR dari gambar", async ({ ambil }) => {
    const { data: isi, info: ukuran } = await buka(await ambil())
      .resize({ width: 1200 })
      .ensureAlpha()
      .toColourspace("srgb")
      .raw()
      .toBuffer({ resolveWithObject: true });
    return (
      pindai(new Uint8ClampedArray(isi), ukuran.width, ukuran.height)?.data ||
      "Kode QR tidak terbaca."
    );
  });
  pasang("s", "Ubah foto menjadi stiker", async ({ ambil }) =>
    stiker(buka(await ambil())),
  );
  pasang(
    "ttp",
    "Stiker tulisan",
    async ({ teks }) => {
      const aman = teks
        .slice(0, 65)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
      const lapisan = await gambar({
        text: {
          text: aman,
          font: "Sans Bold 54",
          width: 455,
          align: "center",
          wrap: "word-char",
          rgba: true,
        },
      })
        .resize(450, 425, { fit: "inside" })
        .png()
        .toBuffer();
      return stiker(
        gambar({
          create: {
            width: 512,
            height: 512,
            channels: 4,
            background: "#ffbf46",
          },
        }).composite([{ input: lapisan }]),
      );
    },
    "Siap, Bos!",
  );
  const efek = {
    toimg: ["Stiker atau foto ke PNG", (foto) => foto.png()],
    compress: [
      "Perkecil menjadi JPEG",
      (foto) =>
        foto
          .resize({ width: 1000, withoutEnlargement: true })
          .jpeg({ quality: 65 }),
    ],
    hd: [
      "Perbesar sampai lebar 1920 dan tajamkan",
      (foto) =>
        foto
          .resize({ width: 1920, height: 2560, fit: "inside" })
          .sharpen()
          .jpeg(),
    ],
    abu: ["Foto hitam putih", (foto) => foto.greyscale().jpeg()],
    cermin: ["Balik mendatar", (foto) => foto.flop().jpeg()],
    negatif: ["Balik warna", (foto) => foto.negate().jpeg()],
    buram: ["Buramkan seluruh gambar", (foto) => foto.blur(20).jpeg()],
    kotak: ["Potong persegi", (foto) => foto.resize(800, 800).jpeg()],
    webp: ["Konversi foto ke WebP", (foto) => foto.webp()],
  };
  for (const [nama, [arti, ubah]] of Object.entries(efek))
    pasang(nama, arti, async ({ ambil }) =>
      berkas(
        await ubah(buka(await ambil())).toBuffer(),
        "rocky." +
          (nama === "toimg" ? "png" : nama === "webp" ? "webp" : "jpg"),
        ["webp", "toimg", "compress", "hd"].includes(nama)
          ? "dokumen"
          : "gambar",
      ),
    );
  pasang("mediainfo", "Dimensi dan format gambar", async ({ ambil }) => {
    const isi = await ambil(),
      info = await buka(isi).metadata();
    return (
      info.format.toUpperCase() +
      " • " +
      info.width +
      " × " +
      info.height +
      " • " +
      Math.ceil(isi.length / 1024) +
      " KiB"
    );
  });
  pasang(
    "pdf",
    "Teks menjadi dokumen PDF",
    async ({ teks }) => berkas(await cetak(teks), "rocky.pdf"),
    "Catatan kuliah",
  );
  pasang("fotopdf", "Gambar ke PDF", async ({ ambil }) => {
    const pdf = await BerkasPDF.create(),
      foto = await pdf.embedJpg(
        await buka(await ambil())
          .resize({ width: 1600 })
          .jpeg()
          .toBuffer(),
      );
    pdf.addPage([foto.width, foto.height]).drawImage(foto, { x: 0, y: 0 });
    return berkas(await pdf.save(), "foto.pdf");
  });
  pasang(
    "mergepdf",
    "Gabungkan PDF kiriman dan PDF yang dibalas",
    async ({ ambil }) => {
      const pdf = await BerkasPDF.create();
      for (const kedua of [false, true]) {
        const asal = await BerkasPDF.load(await ambil(kedua));
        if (asal.getPageCount() > 100) throw Error();
        for (const halaman of await pdf.copyPages(asal, asal.getPageIndices()))
          pdf.addPage(halaman);
      }
      return berkas(await pdf.save(), "gabungan.pdf");
    },
  );
  for (const [nama, format] of [
    ["tomp3", "mp3"],
    ["tovn", "ogg"],
    ["towav", "wav"],
  ]) {
    pasang(
      nama,
      "Konversi audio atau video menjadi " + format.toUpperCase(),
      async ({ ambil, sinyal }) =>
        sementara(async (folder) => {
          const sumber = gabung(folder, "masukan"),
            hasil = gabung(folder, "suara." + format);
          await writeFile(sumber, await ambil());
          await jalankan(
            "ffmpeg",
            [
              "-nostdin",
              "-loglevel",
              "error",
              "-protocol_whitelist",
              "file",
              "-format_whitelist",
              "mov,matroska,webm,ogg,mp3,wav,aac,flac,amr,mov,mp4,m4a,3gp,3g2,mj2",
              "-i",
              sumber,
              "-vn",
              "-t",
              "300",
              "-ac",
              "1",
              "-ar",
              "24000",
              ...(format === "ogg" ? ["-c:a", "libopus"] : []),
              hasil,
            ],
            { timeout: 35000, signal: sinyal, windowsHide: true },
          );
          return berkas(
            await baca(hasil),
            "rocky." + format,
            format === "ogg" ? "suara" : "dokumen",
          );
        }),
    );
  }
  const unduh = tambah("Unduhan");
  const situs = {
    yt: "youtube.com|youtu.be",
    tt: "tiktok.com",
    ig: "instagram.com",
    fb: "facebook.com",
    reddit: "reddit.com",
    x: "x.com|twitter.com",
    pin: "pinterest.com",
    threads: "threads.net|threads.com",
  };
  for (const [nama, domain] of Object.entries({
    ...situs,
    dl: Object.values(situs).join("|"),
  })) {
    unduh(
      nama,
      "Unduh video berizin • " +
        (nama === "dl" ? "semua situs terdaftar" : domain),
      async ({ teks, sinyal }) => {
        if (process.env.UNDUHAN !== "ya")
          return "Unduhan dinonaktifkan. Pemilik dapat mengatur UNDUHAN=ya.";
        const url = new URL(teks);
        if (
          url.protocol !== "https:" ||
          url.port ||
          url.username ||
          url.password ||
          !domain
            .split("|")
            .some(
              (induk) =>
                url.hostname === induk || url.hostname.endsWith("." + induk),
            )
        )
          return "Gunakan tautan HTTPS yang sesuai.";
        return sementara(async (folder) => {
          await eksekusiUnduhan(
            "yt-dlp",
            [
              "--ignore-config",
              "--no-playlist",
              "--playlist-end",
              "1",
              "--no-cache-dir",
              "--max-filesize",
              "12M",
              "--match-filter",
              "!is_live & duration < 600",
              "-f",
              "best[ext=mp4][height<=720]/bestvideo[ext=mp4][height<=720]",
              "-o",
              "video.%(ext)s",
              "--",
              url.href,
            ],
            {
              cwd: folder,
              timeout: 60000,
              signal: sinyal,
              windowsHide: true,
              env: {
                PATH: process.env.PATH,
                SystemRoot: process.env.SystemRoot,
              },
            },
          );
          if (!(await readdir(folder)).includes("video.mp4"))
            return "Video publik MP4 yang sesuai tidak tersedia.";
          return berkas(
            await baca(gabung(folder, "video.mp4")),
            "rocky.mp4",
            "video",
          );
        });
      },
      "https://" + domain.split("|")[0] + "/…",
    );
  }
}
