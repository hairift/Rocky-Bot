import uji from "node:test";
import cek from "node:assert/strict";
import { Bot } from "grammy";
import { execFileSync as jalankan } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { join as gabung } from "node:path";
import { tmpdir } from "node:os";
import { buatRocky } from "../sumber/rocky.js";
import { buka } from "../sumber/data.js";
import { pasangWhatsApp } from "../sumber/whatsapp.js";
import { pasangTelegram } from "../sumber/telegram.js";
import { pilihan } from "../sumber/ai.js";
import { untukTelegram, untukWhatsApp } from "../sumber/tampilan.js";

function buatTelegram(rocky, data, keluar) {
  const bot = new Bot("123:contoh", {
    botInfo: {
      id: 123,
      username: "rocky_bot",
      is_bot: true,
      first_name: "Rocky",
    },
  });
  bot.api.config.use(async (lanjut, metode, isi) => {
    const jawaban = {
      getChatMember: { status: "creator" },
      getChatMemberCount: 8,
      getChat: {
        permissions: { can_send_messages: true },
        invite_link: "https://t.me/rocky",
      },
      exportChatInviteLink: "https://t.me/baru",
      getFile: { file_path: "contoh" },
    };
    if (metode.startsWith("send")) keluar.push(isi.text || metode);
    return { ok: true, result: jawaban[metode] ?? true };
  });
  const tunggu = pasangTelegram(bot, rocky, data, "contoh");
  return async (teks, grup) => {
    const dokumen = { file_id: "contoh", file_size: 1024 };
    await bot.handleUpdate({
      update_id: 1,
      message: {
        message_id: 1,
        from: { id: 1, first_name: "Arif", is_bot: false },
        chat: {
          id: grup ? -8 : 1,
          type: grup ? "supergroup" : "private",
          title: "Kelas",
        },
        caption: teks,
        document: dokumen,
        reply_to_message: { message_id: 2, from: { id: 2 }, document: dokumen },
        date: 123,
      },
    });
    await tunggu();
  };
}
function buatWhatsApp(rocky, data, keluar, berkas) {
  const pengirim = "1@s.whatsapp.net";
  const wa = {
    ev: { on: () => {} },
    groupMetadata: async () => ({
      subject: "Kelas",
      participants: [{ id: pengirim, admin: "superadmin" }],
    }),
    groupInviteCode: async () => "contoh",
    groupRevokeInvite: async () => "baru",
    groupSettingUpdate: async () => {},
    groupParticipantsUpdate: async () => [{ status: "200" }],
    sendMessage: async (id, isi) => {
      if (!isi.delete) keluar.push(Object.keys(isi)[0]);
    },
  };
  const kirim = pasangWhatsApp(
    wa,
    rocky,
    data,
    async (id, teks) => keluar.push(teks),
    async () => [berkas()],
  );
  return async (teks, grup) =>
    kirim({
      key: {
        fromMe: false,
        remoteJid: grup ? "8@g.us" : pengirim,
        participant: grup ? pengirim : undefined,
      },
      pushName: "Arif",
      message: {
        documentMessage: {
          caption: teks,
          contextInfo: {
            participant: "2@s.whatsapp.net",
            stanzaId: "2",
            quotedMessage: { documentMessage: {} },
          },
        },
      },
    });
}

for (const kanal of ["WhatsApp", "Telegram"])
  uji(
    kanal + " • jalankan 128 perintah melalui konektor simulasi",
    async (konteks) => {
      const folder = await mkdtemp(gabung(tmpdir(), "rocky-uji-"));
      const data = buka(":memory:");
      konteks.after(async () => {
        data.basis.close();
        await rm(folder, { recursive: true, force: true });
      });
      process.env.KUNCI_PTERO = "simulasi";
      process.env.UNDUHAN = "ya";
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
      const video = jalankan("ffmpeg", [
        "-loglevel",
        "error",
        "-f",
        "lavfi",
        "-i",
        "color=blue:size=64x64",
        "-t",
        "0.2",
        "-c:v",
        "mpeg4",
        "-movflags",
        "frag_keyframe+empty_moov",
        "-f",
        "mp4",
        "pipe:1",
      ]);
      const unduhan = [];
      const rocky = buatRocky(
        data,
        { PEMILIK: "tg:1,wa:1@s.whatsapp.net", FOLDER_CADANGAN: folder },
        async (program, argumen, opsi) => {
          cek.equal(program, "yt-dlp");
          unduhan.push(argumen.at(-1));
          await writeFile(gabung(opsi.cwd, "video.mp4"), video);
        },
      );
      const gambar = (
        await rocky.daftar.get("qr").jalankan({ teks: "Hello Rocky" })
      ).isi;
      const pdf = (await rocky.daftar.get("pdf").jalankan({ teks: "Rocky" }))
        .isi;
      let berkas = gambar;
      const model = [];
      konteks.mock.method(globalThis, "fetch", async (alamat, opsi) => {
        if (alamat.startsWith("https://api.telegram.org/"))
          return new Response(berkas);
        if (alamat.endsWith("/models"))
          return Response.json({ data: pilihan.map(([, id]) => ({ id })) });
        cek.ok(alamat.endsWith("/chat/completions"));
        model.push(JSON.parse(opsi.body).model);
        return Response.json({ text: "TITLE: Uji\nJawaban simulasi" });
      });
      const keluar = [];
      const kirim =
        kanal === "Telegram"
          ? buatTelegram(rocky, data, keluar)
          : buatWhatsApp(rocky, data, keluar, () => berkas);
      const contoh = { selesai: "2", batalingat: "3", caricatatan: "bab" };
      const urutan = [...rocky.daftar.values()];
      // Uji pencarian sebelum penghapusan.
      urutan.splice(
        urutan.findIndex((item) => item.nama === "caricatatan"),
        1,
      );
      urutan.splice(
        urutan.findIndex((item) => item.nama === "hapuscatatan"),
        0,
        rocky.daftar.get("caricatatan"),
      );
      for (const { nama, kategori, contoh: awal } of urutan) {
        berkas =
          nama === "mergepdf"
            ? pdf
            : ["tomp3", "tovn", "towav"].includes(nama)
              ? senyap
              : gambar;
        const teks = (contoh[nama] || awal).replace("…", "video");
        await kirim(("." + nama + " " + teks).trim(), kategori === "Grup");
        cek.equal(keluar.length, 1, nama);
        const hasil = keluar.pop();
        cek.ok(hasil, nama);
        cek.doesNotMatch(
          hasil,
          /Gagal memproses|belum tersedia|tidak ditemukan|Khusus |tidak terbaca|Belum ada izin|dinonaktifkan|Periksa angkanya/i,
          nama + " " + hasil,
        );
        if (nama === "scanqr") cek.equal(hasil, "Hello Rocky");
        if (nama === "ai") cek.equal(hasil, "Jawaban simulasi");
        if (nama === "caricatatan") cek.match(hasil, /Baca bab/);
        if (nama === "menu") cek.match(hasil, /128 perintah/);
      }
      cek.equal(urutan.length, 128);
      cek.equal(model.length, 23);
      cek.equal(unduhan.length, 9);
      cek.equal(data.semua("SELECT * FROM agenda").length, 0);
      cek.equal(data.semua("SELECT * FROM statistik").length, 128);
      for (const [indeks, [nama, id]] of pilihan.entries()) {
        await kirim(".model " + (indeks + 1), false);
        cek.ok(keluar.pop().includes(nama));
        await kirim(".ai uji", false);
        cek.equal(keluar.pop(), "Jawaban simulasi");
        cek.equal(model.at(-1), id);
      }
    },
  );
uji(
  "Huruf tebal dan kode mengikuti indeks UTF-16 Telegram serta tanda WhatsApp",
  () => {
    const teks = "🪨 Rocky\nHalo <Arif>!\n\nMedia  ·  20\n.s — Stiker";
    const bagian = untukTelegram(teks, ".menu media").entities;
    cek.deepEqual(
      bagian.map(({ offset, length }) => teks.slice(offset, offset + length)),
      ["🪨 Rocky", "Media  ·  20", ".s"],
    );
    cek.equal(
      untukWhatsApp(teks, ".menu media"),
      "*🪨 Rocky*\nHalo <Arif>!\n\n*Media  ·  20*\n`.s` — Stiker",
    );
  },
);
uji("QR di galeri terbaca dan tidak mengandung sesi asli", async () => {
  const { readFile: baca } = await import("node:fs/promises");
  const rocky = buatRocky(buka(":memory:"));
  const alamat = "https://github.com/hairift/Rocky-Bot";
  for (const nama of ["wa-qr", "tg-qr", "terminal"]) {
    const hasil = await rocky.daftar
      .get("scanqr")
      .jalankan({ ambil: () => baca("dok/" + nama + ".png") });
    cek.equal(
      hasil,
      nama === "terminal"
        ? "CONTOH ROCKY BOT - BUKAN SESI WHATSAPP - " + alamat
        : alamat,
    );
  }
});
uji("Model dan riwayat terpisah antar pengguna dan ruang", async (konteks) => {
  const data = buka(":memory:");
  const rocky = buatRocky(data, { AKSES: "terbuka" });
  const permintaan = [];
  konteks.mock.method(globalThis, "fetch", async (alamat, opsi) => {
    if (alamat.endsWith("/models"))
      return Response.json({ data: [{ id: pilihan[1][1] }] });
    permintaan.push(JSON.parse(opsi.body));
    return Response.json({ text: "TITLE: 63" });
  });
  const kirim = (isi, orang = "a", ruang = "grup") =>
    rocky.proses({ isi, orang, ruang });
  cek.match(await kirim(".model 7"), /tidak tersedia/);
  cek.equal(await kirim(".ai coba"), "63");
  await kirim(".ai lagi");
  await kirim(".model 2");
  await kirim(".ai halo");
  await kirim(".ai coba", "b");
  await kirim(".ai halo", "a", "pribadi");
  cek.deepEqual(
    permintaan.map((item) => item.messages.length),
    [2, 4, 2, 2, 2],
  );
  cek.equal(permintaan[2].model, pilihan[1][1]);
  for (const indeks of [3, 4])
    cek.equal(permintaan[indeks].model, permintaan[0].model);
});
