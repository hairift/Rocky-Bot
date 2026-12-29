import { pasangAI, aktif as modelAktif, namaModel } from "./ai.js";
import { pasangAgenda, tanggal } from "./data.js";
import { pasangAlat } from "./alat.js";
import { pasangMedia } from "./media.js";
import { backup as cadangkan } from "node:sqlite";
import { platform, cpus, totalmem, freemem } from "node:os";
import paket from "../package.json" with { type: "json" };
export const versi = paket.version;
const alias = new Map(
  Object.entries({
    start: "menu",
    help: "bantuan",
    aimodel: "model",
    mystats: "statistik",
    remind: "ingat",
    health: "kesehatan",
    backup: "cadangan",
    errors: "galat",
    logs: "log",
    wl: "izin",
    add: "izinkan",
    welcome: "sambut",
    goodbye: "pamit",
    groupinfo: "infogrup",
    kick: "keluarkan",
    promote: "promosi",
    demote: "turunkan",
    del: "hapus",
    revokelink: "gantilink",
    redact: "samarkan",
    brat: "ttp",
    stiker: "s",
    celsius: "celcius",
  }),
);
const baris = (daftar) => daftar.join("\n") || "Belum ada data.";
const mib = (nilai) => Math.round(nilai / 1048576) + " MiB";
export function buatRocky(data, aturan = process.env, eksekusiUnduhan) {
  const pemilik = (aturan.PEMILIK || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const daftar = new Map(),
    aktif = new Map(),
    laju = new Map();
  const tambah =
    (kategori) =>
    (nama, arti, jalankan, contoh = "") => {
      if (daftar.has(nama)) throw Error(nama);
      daftar.set(nama, { kategori, arti, jalankan, contoh, nama });
    };
  const kategori = () => [
    ...new Set([...daftar.values()].map((item) => item.kategori)),
  ];
  const boleh = (orang, ruang) =>
    pemilik.includes(orang) ||
    aturan.AKSES === "terbuka" ||
    data.baca("izin", orang) === "ya" ||
    data.baca("izin", ruang) === "ya";
  function menu({ nama, teks }) {
    const bagian = kategori().filter(
      (item) => !teks || item.toLowerCase() === teks.toLowerCase(),
    );
    if (!bagian.length) return "Pilih kategori • " + kategori().join(", ");
    return [
      "🪨 Rocky  ·  v" + versi,
      "Halo, " + nama.replace(/[\r\n*_~`]/g, "").slice(0, 32) + "! 👋",
      teks
        ? "Panduan kategori"
        : daftar.size + " perintah  •  " + kategori().length + " kategori",
      "",
      ...bagian.flatMap((judul, indeks) => {
        const isi = [...daftar.values()].filter(
          (item) => item.kategori === judul,
        );
        return [
          ...(indeks ? [""] : []),
          judul +
            "  ·  " +
            isi.length +
            "\n" +
            isi
              .map((item) => "." + item.nama + (teks ? " — " + item.arti : ""))
              .join(teks ? "\n" : "  "),
        ];
      }),
      "",
      "Coba .menu media   •   .help s",
      "Awalan • .  !  /",
      "© Muhammad Arif Triyana",
    ].join("\n");
  }
  const umum = tambah("Umum");
  umum("menu", "Semua perintah atau satu kategori, misalnya .menu media", menu);
  umum(
    "bantuan",
    "Panduan satu perintah",
    ({ teks }) => {
      const kode = teks.toLowerCase().replace(/^[.!/]/, "");
      const item = daftar.get(alias.get(kode) || kode);
      if (!item) return "Coba .help ai atau .menu";
      const lampiran = item.kategori === "Media" && !item.contoh;
      const syarat = {
        Grup: "Khusus admin grup.",
        Pemilik: "Khusus pemilik di pesan pribadi.",
        Unduhan:
          "Khusus pemilik di pesan pribadi. Memerlukan yt-dlp dan UNDUHAN=ya.",
      };
      return [
        item.kategori + "  /  ." + item.nama,
        item.arti,
        ...(syarat[item.kategori] ? [syarat[item.kategori]] : []),
        "",
        lampiran
          ? item.nama === "mergepdf"
            ? "Balas PDF pertama dengan PDF kedua dan keterangan berikut."
            : "Kirim media dengan keterangan ini atau balas medianya."
          : "Contoh pemakaian",
        ("." + item.nama + " " + item.contoh).trim(),
        ...[...alias]
          .filter(([, tujuan]) => tujuan === item.nama)
          .map(([lain]) => "Alias • ." + lain),
      ].join("\n");
    },
    "qr",
  );
  umum(
    "cari",
    "Cari perintah",
    ({ teks }) =>
      baris(
        [...daftar.values()]
          .filter((item) =>
            (item.nama + " " + item.arti)
              .toLowerCase()
              .includes(teks.toLowerCase()),
          )
          .map((item) => "." + item.nama + " • " + item.arti),
      ),
    "foto",
  );
  umum(
    "ping",
    "Cek respons bot",
    ({ mulai }) => "Pong! • " + (Date.now() - mulai) + " ms pemrosesan lokal",
  );
  umum(
    "id",
    "Lihat ID akun dan ruang",
    ({ orang, ruang }) => "Akun • " + orang + "\nRuang • " + ruang,
  );
  umum("info", "Versi, akses dan performa", ({ kanal, tuan, grup, kunci }) =>
    [
      "🪨 Rocky  ·  v" + versi,
      kanal +
        " • " +
        (grup ? "Grup" : "Pribadi") +
        " • " +
        (tuan ? "Pemilik" : "Pengguna"),
      "",
      "Akses • " + (aturan.AKSES === "terbuka" ? "terbuka" : "terbatas"),
      "Perintah • " + daftar.size,
      "Aktif • " + Math.floor(process.uptime()) + " detik",
      "Memori • " + mib(process.memoryUsage().rss),
      "AI • " + namaModel(modelAktif(data, kunci)),
      "",
      "© Muhammad Arif Triyana",
    ].join("\n"),
  );
  umum("statistik", "Lima perintah favoritmu", ({ orang }) =>
    baris(
      data
        .semua(
          "SELECT * FROM statistik WHERE orang=? ORDER BY jumlah DESC LIMIT 5",
          orang,
        )
        .map((item) => "." + item.nama + " × " + item.jumlah),
    ),
  );
  umum(
    "antrean",
    "Jumlah pekerjaan berjalan",
    () => "Sedang diproses • " + Math.max(0, aktif.size - 1),
  );
  umum("batal", "Batalkan proses milikmu di sini", () => "Tidak ada proses.");
  pasangAI(tambah, data);
  pasangAgenda(tambah, data);
  pasangAlat(tambah);
  pasangMedia(tambah, eksekusiUnduhan);
  const grup = tambah("Grup");
  for (const [nama, arti] of Object.entries({
    sambut: "Sapa anggota baru",
    pamit: "Kabarkan anggota keluar",
    antilink: "Hapus tautan HTTP anggota biasa",
  })) {
    grup(
      nama,
      arti,
      ({ teks, ruang }) => {
        if (!["aktif", "mati"].includes(teks)) return "Pilih aktif atau mati.";
        data.atur(ruang, nama, teks);
        return nama + " • " + teks;
      },
      "aktif",
    );
  }
  for (const [nama, arti] of Object.entries({
    infogrup: "Nama dan jumlah anggota",
    linkgrup: "Buat atau lihat undangan",
    gantilink: "Ganti tautan undangan",
    hapus: "Hapus pesan yang dibalas",
    keluarkan: "Keluarkan pengirim pesan yang dibalas",
    promosi: "Jadikan pengirim yang dibalas admin",
    turunkan: "Cabut admin pengirim yang dibalas",
    tutup: "Batasi percakapan ke admin",
    buka: "Izinkan anggota mengirim pesan",
  })) {
    grup(nama, arti, (konteks) => konteks.kelola(nama));
  }
  const khusus = tambah("Pemilik");
  khusus("kesehatan", "Kondisi mesin", () =>
    [
      platform() + " • " + cpus().length + " inti • Node " + process.version,
      "RAM bebas " + mib(freemem()) + " / " + mib(totalmem()),
      "Heap " + mib(process.memoryUsage().heapUsed),
      "Proses aktif " + aktif.size,
    ].join("\n"),
  );
  khusus("izin", "Daftar akun dan grup yang diizinkan", () =>
    baris(
      data
        .semua("SELECT kode FROM setelan WHERE ruang='izin'")
        .map((item) => item.kode),
    ),
  );
  for (const nama of ["izinkan", "cabut"])
    khusus(
      nama,
      nama === "izinkan" ? "Beri akses" : "Cabut akses",
      ({ teks }) => {
        if (
          !/^(tg:-?\d+|wa:\d+(-\d+)?@(lid|s\.whatsapp\.net|g\.us))$/.test(teks)
        )
          return "Gunakan ID dari .id";
        if (nama === "izinkan") data.atur("izin", teks, "ya");
        else
          data.ubah("DELETE FROM setelan WHERE ruang='izin' AND kode=?", teks);
        return "Daftar akses diperbarui.";
      },
      "tg:123456",
    );
  khusus("cadangan", "Simpan salinan SQLite di server", async () => {
    const lokasi =
      (aturan.FOLDER_CADANGAN || "data") + "/salinan-" + Date.now() + ".sqlite";
    await cadangkan(data.basis, lokasi);
    return "Tersimpan di " + lokasi;
  });
  for (const nama of ["log", "galat"])
    khusus(nama, "Riwayat " + nama, () =>
      baris(
        data
          .semua(
            "SELECT * FROM kejadian " +
              (nama === "galat" ? "WHERE status='gagal'" : "") +
              " ORDER BY nomor DESC LIMIT 12",
          )
          .map(
            (item) =>
              tanggal(item.waktu) + " ." + item.nama + " " + item.status,
          ),
      ),
    );
  khusus("populer", "Perintah terpopuler semua pengguna", () =>
    baris(
      data
        .semua(
          "SELECT nama,sum(jumlah) AS total FROM statistik GROUP BY nama ORDER BY total DESC LIMIT 10",
        )
        .map((item) => "." + item.nama + " × " + item.total),
    ),
  );

  async function proses(pesan) {
    const { orang, ruang, grup, isi } = pesan;
    const tuan = pesan.sendiri === true || pemilik.includes(orang),
      kunci = ruang + "|" + orang;
    let cocok = isi.trim().match(/^[.!/]([a-z0-9]+)(?:\s+([\s\S]*))?$/i);
    const kode = cocok?.[1].toLowerCase();
    if (!tuan && !boleh(orang, ruang) && kode !== "id")
      return cocok && !grup
        ? "Akses terbatas. Kirim .id lalu berikan ID akun ke pemilik."
        : null;
    if (
      grup &&
      data.baca(ruang, "antilink") === "aktif" &&
      /https?:\/\//i.test(isi) &&
      !(await pesan.admin())
    ) {
      await pesan.kelola("blokir");
      return null;
    }
    if (
      !cocok &&
      !grup &&
      aturan.OBROLAN_OTOMATIS === "ya" &&
      isi.trim() &&
      !/^[.!/]/.test(isi.trim())
    )
      cocok = ["", "ai", isi];
    if (!cocok) return null;
    const nama = alias.get(kode) || kode || "ai";
    const item = daftar.get(nama);
    if (!item)
      return grup
        ? null
        : "Perintah belum dikenal. Coba .menu atau .cari foto.";
    if (
      (item.kategori === "Pemilik" || item.kategori === "Unduhan") &&
      (!tuan || grup)
    )
      return "Khusus pemilik melalui pesan pribadi.";
    if (item.kategori === "Grup" && (!grup || !(await pesan.admin())))
      return "Khusus admin grup.";
    const teks = (cocok[2] || "").trim();
    if (teks.length > 3500) return "Batasi masukan sampai 3.500 karakter.";
    if (item.contoh && !teks) return "Contoh • ." + nama + " " + item.contoh;
    if (nama === "batal" && aktif.has(kunci)) {
      aktif.get(kunci).abort();
      return "Pembatalan diminta.";
    }
    if (aktif.has(kunci) || aktif.size >= 6)
      return "Masih sibuk. Tunggu sebentar atau kirim .batal.";
    const mulai = Date.now();
    if (!tuan) {
      const riwayat = (laju.get(orang) || []).filter(
        (waktu) => mulai - waktu < 60000,
      );
      if (riwayat.length >= 15) {
        laju.set(orang, [...riwayat.slice(0, 15), mulai]);
        return riwayat.length === 15 ? "Batas 15 perintah per menit." : null;
      }
      laju.set(orang, [...riwayat, mulai]);
      if (laju.size > 5000) laju.delete(laju.keys().next().value);
    }
    const kendali = new AbortController();
    aktif.set(kunci, kendali);
    let status = "berhasil";
    try {
      const hasil = await item.jalankan({
        ...pesan,
        teks,
        kunci,
        tuan,
        mulai,
        sinyal: kendali.signal,
      });
      if (kendali.signal.aborted) return null;
      data.ubah(
        "INSERT INTO statistik VALUES(?,?,1) ON CONFLICT(orang,nama) DO UPDATE SET jumlah=jumlah+1",
        orang,
        nama,
      );
      return hasil;
    } catch (galat) {
      status = "gagal";
      if (kendali.signal.aborted) return null;
      if (item.kategori === "Asisten")
        return galat.message.includes("429")
          ? "Kuota AI tercapai. Coba lagi nanti."
          : "AI belum tersedia. Pemilik dapat menjalankan npm run periksa.";
      return (
        "Gagal memproses ." +
        nama +
        ". Periksa masukan, izin bot atau berkas (maksimal 12 MiB). Lihat .help " +
        nama
      );
    } finally {
      aktif.delete(kunci);
      data.ubah(
        "INSERT INTO kejadian(waktu,nama,status) VALUES(?,?,?)",
        mulai,
        nama,
        status,
      );
      data.ubah(
        "DELETE FROM kejadian WHERE nomor <= (SELECT max(nomor)-500 FROM kejadian)",
      );
    }
  }
  return { proses, daftar, alias, boleh };
}
