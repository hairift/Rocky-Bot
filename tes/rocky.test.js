import uji from "node:test";
import cek from "node:assert/strict";
import { buka, kirimPengingat } from "../sumber/data.js";
import { buatRocky } from "../sumber/rocky.js";
import { tanya } from "../sumber/ai.js";
import { tampung, jawab } from "../sumber/kanal.js";
import { PDFDocument as Dokumen } from "pdf-lib";
import { execFileSync as jalankan } from "node:child_process";
import { telegram } from "../sumber/telegram.js";
import { whatsapp } from "../sumber/whatsapp.js";
function siapkan() {
  const data = buka(":memory:");
  const rocky = buatRocky(data, { PEMILIK: "tg:1" });
  const pesan = (isi, tambahan = {}) =>
    rocky.proses({
      isi,
      nama: "Arif",
      ruang: "tg:1",
      orang: "tg:1",
      kanal: "Telegram",
      ...tambahan,
    });
  return { rocky, data, pesan };
}
uji("Kedua konektor dapat dimuat", () => {
  cek.equal(typeof telegram, "function");
  cek.equal(typeof whatsapp, "function");
});
uji("Semua perintah memiliki bantuan dan alias valid", async () => {
  const { pesan, rocky } = siapkan();
  cek.ok(rocky.daftar.size > 81);
  for (const nama of [...rocky.daftar.keys(), ...rocky.alias.keys()])
    cek.ok((await pesan(".help " + nama)).includes(" /  ."), nama);
  cek.match(await pesan("/start"), /Rocky/);
  cek.match(await pesan("!menu media"), /scanqr/);
});
uji("Akses tertutup, pemberian, pencabutan dan pemisahan kanal", async () => {
  const { pesan } = siapkan(),
    lain = { orang: "tg:2", ruang: "tg:2" };
  cek.match(await pesan(".ping", lain), /terbatas/);
  cek.match(await pesan(".id", lain), /tg:2/);
  await pesan(".add tg:2");
  cek.match(await pesan(".ping", lain), /Pong/);
  cek.match(await pesan(".log", lain), /Khusus/);
  cek.match(await pesan(".yt https://youtu.be/a", lain), /Khusus/);
  await pesan(".cabut tg:2");
  cek.match(await pesan(".ping", lain), /terbatas/);
  cek.match(
    await pesan(".ping", { orang: "wa:1@lid", ruang: "wa:1@lid" }),
    /terbatas/,
  );
});
uji("Grup memeriksa admin dan menghapus tautan anggota biasa", async () => {
  const { pesan } = siapkan();
  const grup = { ruang: "tg:-1", grup: true, admin: async () => false };
  cek.match(await pesan(".log", grup), /Khusus/);
  cek.match(await pesan(".tutup", grup), /admin/);
  await pesan(".antilink aktif", { ...grup, admin: async () => true });
  let aksi;
  await pesan("https://contoh.id", {
    ...grup,
    kelola: (nama) => (aksi = nama),
  });
  cek.equal(aksi, "blokir");
});
uji(
  "Agenda terisolasi dan pengingat hanya dihapus sesudah terkirim",
  async () => {
    const { pesan, data } = siapkan();
    await pesan(".catat rahasia");
    cek.doesNotMatch(
      await pesan(".catatan", { ruang: "tg:-9", grup: true }),
      /rahasia/,
    );
    await pesan(".ingat 1m kuliah");
    data.ubah("UPDATE agenda SET waktu=1 WHERE jenis='pengingat'");
    await kirimPengingat(data, {});
    cek.match(await pesan(".pengingat"), /kuliah/);
    const terkirim = [];
    await kirimPengingat(data, {
      tg: async (id, isi) => terkirim.push([id, isi]),
    });
    cek.equal(terkirim[0][0], "1");
    cek.match(await pesan(".pengingat"), /Belum/);
  },
);
uji("Kalkulator, teks dan masukan berbahaya", async () => {
  const { pesan } = siapkan();
  cek.equal(await pesan(".calc 3^2 + 2"), "11");
  cek.match(await pesan(".calc process.exit()"), /Gunakan/);
  cek.equal(await pesan(".median 4 9 8 3"), "6");
  cek.equal(await pesan(".baca64 SGFsbw=="), "Halo");
  cek.match(await pesan(".constructor"), /dikenal/);
});
uji("Semua contoh lokal dapat dijalankan", async () => {
  const { pesan, rocky } = siapkan();
  for (const item of rocky.daftar.values()) {
    if (!["Hitung", "Teks", "Santai", "Agenda"].includes(item.kategori))
      continue;
    const hasil = await pesan("." + item.nama + " " + item.contoh);
    cek.doesNotMatch(hasil, /Gagal memproses/, item.nama);
  }
});
uji("QR, filter gambar dan stiker", async () => {
  const { pesan } = siapkan(),
    kode = await pesan(".qr Halo Arif");
  const ambil = async () => kode.isi;
  cek.equal(await pesan(".scanqr", { ambil }), "Halo Arif");
  for (const nama of [
    "s",
    "ttp Halo",
    "toimg",
    "compress",
    "hd",
    "abu",
    "cermin",
    "negatif",
    "buram",
    "kotak",
    "webp",
    "fotopdf",
  ]) {
    const hasil = await pesan("." + nama, { ambil });
    cek.ok(hasil.isi?.length, nama + " " + hasil);
  }
});
uji("Dua PDF menghasilkan dua halaman", async () => {
  const { pesan } = siapkan(),
    pdf = await pesan(".pdf Satu");
  const hasil = await pesan(".mergepdf", { ambil: async () => pdf.isi });
  cek.equal((await Dokumen.load(hasil.isi)).getPageCount(), 2);
});
uji("Audio lokal dikonversi oleh FFmpeg", async () => {
  const { pesan } = siapkan();
  const senyap = jalankan("ffmpeg", [
    "-loglevel",
    "error",
    "-f",
    "lavfi",
    "-i",
    "anullsrc",
    "-t",
    "0.2",
    "-f",
    "wav",
    "pipe:1",
  ]);
  for (const nama of ["tomp3", "tovn", "towav"])
    cek.ok(
      (await pesan("." + nama, { ambil: async () => senyap })).isi?.length,
      nama,
    );
});
uji("Batas berkas dan pemotongan pesan Unicode", async () => {
  await cek.rejects(tampung([Buffer.alloc(13 * 1024 * 1024)]));
  const bagian = [];
  await jawab("🪨".repeat(2300), (teks) => bagian.push(teks));
  cek.equal(bagian.length, 2);
  cek.equal(bagian.join(""), "🪨".repeat(2300));
});
uji(
  "Ptero menerima token dan mengembalikan dua bentuk jawaban",
  async (konteks) => {
    const lama = process.env.KUNCI_PTERO;
    process.env.KUNCI_PTERO = "contoh";
    try {
      for (const isi of [
        { text: "oke" },
        { choices: [{ message: { content: "oke" } }] },
      ]) {
        konteks.mock.method(globalThis, "fetch", async (alamat, opsi) => {
          cek.equal(opsi.headers.Authorization, "Bearer contoh");
          cek.ok(alamat.startsWith("https://ptero.pro/"));
          return Response.json(isi);
        });
        cek.equal(await tanya("Halo"), "oke");
        konteks.mock.restoreAll();
      }
    } finally {
      if (lama) process.env.KUNCI_PTERO = lama;
      else delete process.env.KUNCI_PTERO;
    }
  },
);
uji(
  "Telegram memproses perintah yang menyebut bot dan mengabaikan bot lain",
  async () => {
    const { Bot } = await import("grammy");
    const { pasangTelegram } = await import("../sumber/telegram.js");
    const { rocky, data } = siapkan();
    const bot = new Bot("123:contoh", {
      botInfo: {
        id: 123,
        username: "rocky_bot",
        is_bot: true,
        first_name: "Rocky",
      },
    });
    const keluar = [];
    bot.api.config.use(async (lanjut, metode, isi) => {
      keluar.push([metode, isi.text]);
      return { ok: true, result: true };
    });
    const tunggu = pasangTelegram(bot, rocky, data, "contoh");
    for (const teks of ["/ping@rocky_bot", "/ping@lain_bot"]) {
      await bot.handleUpdate({
        update_id: 1,
        message: {
          message_id: 1,
          from: { id: 1, first_name: "Arif", is_bot: false },
          chat: { id: 1, type: "private" },
          text: teks,
          date: 123,
        },
      });
      await tunggu();
    }
    cek.equal(keluar.length, 1);
    cek.equal(keluar[0][0], "sendMessage");
    cek.match(keluar[0][1], /Pong/);
  },
);
uji(
  "Pembatalan tidak mengirim jawaban AI yang sudah dibatalkan",
  async (konteks) => {
    const { pesan } = siapkan();
    const lama = process.env.KUNCI_PTERO;
    process.env.KUNCI_PTERO = "contoh";
    try {
      konteks.mock.method(
        globalThis,
        "fetch",
        async (alamat, { signal: sinyal }) =>
          new Promise((selesai, gagal) =>
            sinyal.addEventListener("abort", () => gagal(new Error())),
          ),
      );
      const tugas = pesan(".ai halo");
      cek.match(await pesan(".batal"), /Pembatalan/);
      cek.equal(await tugas, null);
    } finally {
      if (lama) process.env.KUNCI_PTERO = lama;
      else delete process.env.KUNCI_PTERO;
    }
  },
);
