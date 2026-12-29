import { untukTelegram } from "./tampilan.js";
import { Bot, InputFile as Lampiran } from "grammy";
import { jawab, tampung, sapaan } from "./kanal.js";
import { batas } from "./media.js";
function media(pesan) {
  return (
    pesan?.photo?.at(-1) ||
    pesan?.document ||
    pesan?.sticker ||
    pesan?.video ||
    pesan?.audio ||
    pesan?.voice
  );
}
export function pasangTelegram(bot, rocky, data, token) {
  const api = bot.api;
  bot.catch(() => console.error("Telegram gagal menangani pesan."));
  // Pemrosesan terpisah memungkinkan .batal tiba saat AI masih menjawab.
  const berjalan = new Set();
  bot.on("message", (konteks) => {
    if (berjalan.size >= 32) return;
    const tugas = tangani(konteks)
      .catch(() => console.error("Telegram gagal memproses kiriman."))
      .finally(() => berjalan.delete(tugas));
    berjalan.add(tugas);
  });
  async function tangani(konteks) {
    const pesan = konteks.message;
    if (!pesan.from || pesan.from.is_bot || pesan.sender_chat) return;
    const id = pesan.chat.id,
      grup = pesan.chat.type !== "private",
      ruang = "tg:" + id,
      orang = "tg:" + pesan.from.id;
    const balasan = pesan.reply_to_message;
    let isi = pesan.text || pesan.caption || "";
    const sebutan = isi.match(/^\/\w+@(\w+)/);
    if (sebutan) {
      if (sebutan[1].toLowerCase() !== konteks.me.username.toLowerCase())
        return;
      isi = isi.replace("@" + sebutan[1], "");
    }
    const kirim = (teks) => konteks.reply(teks, untukTelegram(teks, isi));
    if (grup && rocky.boleh(ruang, ruang)) {
      const nama =
        pesan.new_chat_members
          ?.map((anggota) => anggota.first_name)
          .join(", ") || pesan.left_chat_member?.first_name;
      if (nama) {
        const salam = sapaan(data, ruang, !!pesan.new_chat_members, nama);
        if (salam) await kirim(salam);
      }
    }
    async function ambil(kedua) {
      const sumber = kedua ? media(balasan) : media(pesan) || media(balasan);
      if (!sumber || sumber.file_size > batas || (kedua && !media(pesan)))
        throw Error();
      const berkas = await api.getFile(sumber.file_id);
      const respons = await fetch(
        "https://api.telegram.org/file/bot" + token + "/" + berkas.file_path,
        { signal: AbortSignal.timeout(20000), redirect: "error" },
      );
      if (!respons.ok) throw Error();
      return tampung(respons.body);
    }
    const peran = async () =>
      (await api.getChatMember(id, pesan.from.id)).status;
    async function kelola(nama) {
      if (nama === "infogrup")
        return (
          pesan.chat.title +
          " • " +
          (await api.getChatMemberCount(id)) +
          " anggota"
        );
      if (nama === "linkgrup")
        return (
          (await api.getChat(id)).invite_link ||
          (await api.createChatInviteLink(id)).invite_link
        );
      if (nama === "gantilink") return api.exportChatInviteLink(id);
      if (nama === "blokir") return api.deleteMessage(id, pesan.message_id);
      if (["buka", "tutup"].includes(nama)) {
        const lama = data.baca(ruang, "hak");
        if (nama === "tutup" && !lama)
          data.atur(
            ruang,
            "hak",
            JSON.stringify(
              (await api.getChat(id)).permissions || {
                can_send_messages: true,
              },
            ),
          );
        if (nama === "buka" && !lama)
          return "Belum ada izin sebelumnya untuk dipulihkan.";
        await api.setChatPermissions(
          id,
          nama === "tutup" ? { can_send_messages: false } : JSON.parse(lama),
          { use_independent_chat_permissions: true },
        );
        if (nama === "buka") data.atur(ruang, "hak", "");
        return "Izin diperbarui.";
      }
      if (!balasan?.from) return "Balas pesan anggota yang dituju.";
      const target = balasan.from.id;
      if (nama === "hapus") await api.deleteMessage(id, balasan.message_id);
      else if (nama === "keluarkan") {
        await api.banChatMember(id, target);
        await api.unbanChatMember(id, target, { only_if_banned: true });
      } else {
        if ((await peran()) !== "creator")
          return "Hanya pembuat grup yang dapat mengubah admin melalui Rocky.";
        const aktif = nama === "promosi";
        await api.promoteChatMember(id, target, {
          can_manage_chat: aktif,
          can_delete_messages: aktif,
          can_restrict_members: aktif,
          can_invite_users: aktif,
          can_manage_video_chats: aktif,
          can_change_info: false,
          can_promote_members: false,
          can_pin_messages: aktif,
          can_manage_topics: false,
          is_anonymous: false,
        });
      }
      return "Tindakan grup berhasil.";
    }
    const hasil = await rocky.proses({
      isi,
      orang,
      ruang,
      grup,
      nama: pesan.from.first_name,
      kanal: "Telegram",
      ambil,
      kelola,
      admin: async () => ["creator", "administrator"].includes(await peran()),
    });
    await jawab(hasil, kirim, ({ isi, nama, jenis }) => {
      const unggah =
        {
          gambar: "sendPhoto",
          suara: "sendVoice",
          stiker: "sendSticker",
          video: "sendVideo",
        }[jenis] || "sendDocument";
      return api[unggah](id, new Lampiran(isi, nama));
    });
  }
  return () => Promise.all(berjalan);
}
export async function telegram(rocky, data, koneksi) {
  const token = process.env.TOKEN_TELEGRAM;
  const bot = new Bot(token);
  pasangTelegram(bot, rocky, data, token);
  const api = bot.api;
  await bot.start({
    allowed_updates: ["message"],
    onStart: (akun) => {
      console.log("Telegram terhubung • @" + akun.username);
      koneksi.tg = (id, teks) => api.sendMessage(id, teks);
      api
        .setMyCommands(
          ["menu", "bantuan", "ai", "info", "id", "catatan", "pengingat"].map(
            (nama) => ({
              command: nama,
              description: rocky.daftar.get(nama).arti,
            }),
          ),
        )
        .catch(() => console.error("Menu Telegram tidak dapat didaftarkan."));
    },
  });
}
