import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
export function buka(lokasi = "data/rocky.sqlite") {
  if (lokasi !== ":memory:")
    mkdirSync("data", { recursive: true, mode: 0o700 });
  const basis = new DatabaseSync(lokasi);
  basis.exec(`
 PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS setelan (ruang TEXT,kode TEXT,nilai TEXT, PRIMARY KEY(ruang,kode));
 CREATE TABLE IF NOT EXISTS statistik (orang TEXT,nama TEXT,jumlah INTEGER, PRIMARY KEY(orang,nama));
 CREATE TABLE IF NOT EXISTS agenda (id INTEGER PRIMARY KEY AUTOINCREMENT,kunci TEXT,ruang TEXT,jenis TEXT,isi TEXT,waktu INTEGER);
 CREATE TABLE IF NOT EXISTS kejadian (nomor INTEGER PRIMARY KEY AUTOINCREMENT,waktu INTEGER,nama TEXT,status TEXT);`);
  return {
    basis,
    semua: (sql, ...nilai) => basis.prepare(sql).all(...nilai),
    ubah: (sql, ...nilai) => basis.prepare(sql).run(...nilai),
    baca: (ruang, kode) =>
      basis
        .prepare("SELECT nilai FROM setelan WHERE ruang=? AND kode=?")
        .get(ruang, kode)?.nilai,
    atur: (ruang, kode, nilai) =>
      basis
        .prepare("INSERT OR REPLACE INTO setelan VALUES(?,?,?)")
        .run(ruang, kode, nilai),
  };
}

export function pasangAgenda(tambah, data) {
  const pasang = tambah("Agenda");
  const daftar = (kunci, jenis) =>
    data.semua(
      "SELECT * FROM agenda WHERE kunci=? AND jenis=? ORDER BY id",
      kunci,
      jenis,
    );
  for (const [jenis, buat, lihat, hapus] of [
    ["catatan", "catat", "catatan", "hapuscatatan"],
    ["tugas", "tugas", "daftartugas", "selesai"],
    ["pengingat", "ingat", "pengingat", "batalingat"],
  ]) {
    pasang(
      buat,
      "Simpan " + jenis + " di percakapan ini",
      ({ kunci, ruang, teks }) => {
        if (daftar(kunci, jenis).length >= 30)
          return "Batas 30 entri tercapai.";
        let waktu = 0;
        if (jenis === "pengingat") {
          const cocok = teks.match(/^(\d{1,5})([dmjh])\s+([\s\S]+)/);
          if (!cocok || !Number(cocok[1]))
            return "Contoh • .ingat 10m Cek oven";
          waktu =
            Date.now() +
            Number(cocok[1]) *
              { d: 1000, m: 60000, j: 3600000, h: 86400000 }[cocok[2]];
          teks = cocok[3];
        }
        const id = data.ubah(
          "INSERT INTO agenda(kunci,ruang,jenis,isi,waktu) VALUES(?,?,?,?,?)",
          kunci,
          ruang,
          jenis,
          teks.slice(0, 800),
          waktu,
        ).lastInsertRowid;
        return "Tersimpan • " + jenis + " #" + id + "\nLihat dengan ." + lihat;
      },
      jenis === "pengingat" ? "15m Minum air" : "Baca bab 2",
    );
    pasang(
      lihat,
      "Daftar " + jenis + " milikmu di sini",
      ({ kunci }) =>
        daftar(kunci, jenis)
          .map(
            (item) =>
              "#" +
              item.id +
              " " +
              item.isi +
              (item.waktu ? " • " + tanggal(item.waktu) : ""),
          )
          .join("\n") || "Belum ada " + jenis + ".",
    );
    pasang(
      hapus,
      "Hapus " + jenis + " berdasarkan nomor",
      ({ kunci, teks }) =>
        data.ubah(
          "DELETE FROM agenda WHERE id=? AND kunci=? AND jenis=?",
          teks,
          kunci,
          jenis,
        ).changes
          ? "Berhasil dihapus."
          : "Nomor tidak ditemukan.",
      "1",
    );
  }
  pasang(
    "caricatatan",
    "Cari isi catatan",
    ({ kunci, teks }) =>
      daftar(kunci, "catatan")
        .filter((item) => item.isi.toLowerCase().includes(teks.toLowerCase()))
        .map((item) => "#" + item.id + " " + item.isi)
        .join("\n") || "Tidak ditemukan.",
    "bab",
  );
}
export const tanggal = (waktu) =>
  new Date(waktu).toLocaleString("id-ID", {
    timeZone: process.env.ZONA_WAKTU || "Asia/Jakarta",
    timeZoneName: "short",
  });
export async function kirimPengingat(data, koneksi) {
  for (const item of data.semua(
    "SELECT * FROM agenda WHERE jenis='pengingat' AND waktu<=? ORDER BY waktu LIMIT 100",
    Date.now(),
  )) {
    const [kanal, tujuan] = item.ruang.split(":");
    if (!koneksi[kanal]) continue;
    try {
      await koneksi[kanal](
        tujuan,
        "⏰ Pengingat #" + item.id + "\n" + item.isi,
      );
      data.ubah("DELETE FROM agenda WHERE id=?", item.id);
    } catch {
      data.ubah(
        "UPDATE agenda SET waktu=? WHERE id=?",
        Date.now() + 60000,
        item.id,
      );
    }
  }
}
