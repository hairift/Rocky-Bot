import {
  makeWASocket as buatSoket,
  useMultiFileAuthState as bacaSesi,
  DisconnectReason as alasan,
  jidNormalizedUser as normal,
  downloadContentFromMessage as unduh,
  getContentType as tipe,
  isJidGroup as cekGrup,
} from "baileys";
import { untukWhatsApp } from "./tampilan.js";
import pino from "pino";
import qr from "qrcode";
import { jawab, sapaan, tampung } from "./kanal.js";
import { batas } from "./media.js";
const lapor = () => console.error("WhatsApp gagal menangani kejadian.");
export async function whatsapp(rocky, data, koneksi, usaha = 0) {
  const { state: sesi, saveCreds: simpan } = await bacaSesi("data/whatsapp");
  const wa = buatSoket({
    auth: sesi,
    logger: pino({ level: "silent" }),
    markOnlineOnConnect: false,
    syncFullHistory: false,
  });
  // Penanda tak terlihat mencegah balasan bot memicu perintah di chat sendiri.
  const kirim = (id, teks) => wa.sendMessage(id, { text: "\u2063" + teks });
  wa.ev.on("creds.update", () => simpan().catch(lapor));
  wa.ev.on(
    "connection.update",
    ({ connection: status, lastDisconnect: putus, qr: kode }) => {
      if (kode)
        qr.toString(kode, { type: "terminal", small: true })
          .then((hasil) =>
            console.log(
              "Pindai lewat Perangkat tertaut. Rahasiakan kode ini.\n" + hasil,
            ),
          )
          .catch(lapor);
      if (status === "open") {
        koneksi.wa = kirim;
        usaha = 0;
        console.log("WhatsApp terhubung.");
      }
      if (status === "close") {
        delete koneksi.wa;
        const sebab = putus?.error?.output?.statusCode;
        if (
          [
            alasan.loggedOut,
            alasan.connectionReplaced,
            alasan.badSession,
          ].includes(sebab)
        )
          return console.error("Periksa sesi WhatsApp dan perangkat tertaut.");
        setTimeout(
          () => whatsapp(rocky, data, koneksi, usaha + 1).catch(lapor),
          Math.min(60000, 1500 * 2 ** usaha),
        );
      }
    },
  );
  pasangWhatsApp(wa, rocky, data, kirim);
}
export function pasangWhatsApp(wa, rocky, data, kirim, unduhMedia = unduh) {
  wa.ev.on(
    "group-participants.update",
    ({ id, action: aksi, participants: anggota }) => {
      const ruang = "wa:" + id;
      if (!["add", "remove"].includes(aksi) || !rocky.boleh(ruang, ruang))
        return;
      const salam = sapaan(
        data,
        ruang,
        aksi === "add",
        anggota.length + " anggota",
      );
      if (salam) kirim(id, salam).catch(lapor);
    },
  );
  wa.ev.on("messages.upsert", ({ type: jenis, messages: pesan }) => {
    if (jenis === "notify")
      for (const item of pesan) tangani(item).catch(lapor);
  });
  return tangani;
  async function tangani({ key: kunci, message: pesan, pushName: nama }) {
    const id = kunci.remoteJid;
    if (!pesan || !id || !/@(lid|s\.whatsapp\.net|g\.us)$/.test(id)) return;
    const grup = !!cekGrup(id),
      ruang = "wa:" + id;
    const sendiri =
      !!kunci.fromMe &&
      !grup &&
      [wa.user?.id, wa.user?.lid]
        .filter(Boolean)
        .map(normal)
        .includes(normal(id));
    if (kunci.fromMe && !sendiri) return;
    const pengirim = normal(grup ? kunci.participant : id);
    if (!pengirim) return;
    const orang = "wa:" + pengirim;
    const isiPesan = pesan.ephemeralMessage?.message || pesan;
    const utama = isiPesan[tipe(isiPesan)];
    const konteks = utama?.contextInfo;
    const isi = isiPesan.conversation || utama?.text || utama?.caption || "";
    if (sendiri && !/^[.!/]/.test(isi)) return;
    const kutipan = konteks?.quotedMessage;
    async function ambil(kedua) {
      const adaMedia = (objek) =>
        [
          "stickerMessage",
          "imageMessage",
          "videoMessage",
          "audioMessage",
          "documentMessage",
        ].includes(tipe(objek || {}));
      if (kedua && !adaMedia(isiPesan)) throw Error();
      const sumber = kedua || !adaMedia(isiPesan) ? kutipan : isiPesan;
      if (!adaMedia(sumber)) throw Error();
      const jenis = tipe(sumber),
        media = sumber[jenis];
      if (media.viewOnce || Number(media.fileLength) > batas) throw Error();
      return tampung(
        await unduhMedia(media, jenis.replace("Message", ""), {
          options: { timeout: 20000 },
        }),
      );
    }
    let info;
    async function peran() {
      info ??= await wa.groupMetadata(id);
      return info.participants.find((anggota) =>
        [anggota.id, anggota.phoneNumber, anggota.lid].includes(pengirim),
      )?.admin;
    }
    async function kelola(aksi) {
      if (aksi === "infogrup")
        return info.subject + " • " + info.participants.length + " anggota";
      if (aksi === "linkgrup" || aksi === "gantilink") {
        const kode =
          aksi === "linkgrup"
            ? await wa.groupInviteCode(id)
            : await wa.groupRevokeInvite(id);
        if (!kode) throw Error();
        return "https://chat.whatsapp.com/" + kode;
      }
      if (aksi === "blokir") return wa.sendMessage(id, { delete: kunci });
      if (["buka", "tutup"].includes(aksi))
        await wa.groupSettingUpdate(
          id,
          aksi === "tutup" ? "announcement" : "not_announcement",
        );
      else {
        if (!konteks?.participant || !konteks.stanzaId)
          return "Balas pesan anggota yang dituju.";
        const target = konteks.participant;
        if (aksi === "hapus")
          await wa.sendMessage(id, {
            delete: {
              remoteJid: id,
              id: konteks.stanzaId,
              fromMe: false,
              participant: target,
            },
          });
        else {
          if (aksi !== "keluarkan" && (await peran()) !== "superadmin")
            return "Hanya pembuat grup yang dapat mengubah admin melalui Rocky.";
          const hasil = await wa.groupParticipantsUpdate(
            id,
            [target],
            { keluarkan: "remove", promosi: "promote", turunkan: "demote" }[
              aksi
            ],
          );
          if (Number(hasil[0]?.status) !== 200) throw Error();
        }
      }
      return "Tindakan grup berhasil.";
    }
    const hasil = await rocky.proses({
      sendiri,
      orang,
      ruang,
      isi,
      nama: nama || "Kawan",
      grup,
      kanal: "WhatsApp",
      admin: async () => !!(await peran()),
      kelola,
      ambil,
    });
    await jawab(
      hasil,
      (teks) => kirim(id, untukWhatsApp(teks, isi)),
      ({ isi, nama, jenis }) => {
        const jenisBerkas = {
          mp3: "audio/mpeg",
          wav: "audio/wav",
          pdf: "application/pdf",
          png: "image/png",
          jpg: "image/jpeg",
          webp: "image/webp",
        };
        const muatan = {
          gambar: { image: isi },
          suara: { audio: isi, mimetype: "audio/ogg; codecs=opus", ptt: true },
          stiker: { sticker: isi },
          video: { video: isi },
        }[jenis] || {
          document: isi,
          fileName: nama,
          mimetype: jenisBerkas[nama.split(".").pop()],
        };
        return wa.sendMessage(id, muatan);
      },
    );
  }
}
