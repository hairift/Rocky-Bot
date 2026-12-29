import { setTimeout as tunggu } from "node:timers/promises";
export const model = process.env.MODEL_AI || "llama-4-scout-cf:cfworkers";
export const pilihan = [
  ["Llama 4 Scout", "llama-4-scout-cf:cfworkers"],
  ["GPT-6 Luna", "gpt-6-luna:voyageage"],
  ["GPT-6.1 Terra", "gpt-6.1-terra:voyageage"],
  ["SenseNova 6.8 Flash Lite", "sensenova-6.8-flash-lite:sensenova"],
  ["Nemotron 3.5 Super VL", "nemotron-3.5-super-vl:nvidia"],
  ["Agnes 3.0 Flash", "agnes-3.0-flash:agnes"],
  ["Agnes 2.5 Flash", "agnes-2.5-flash:agnes"],
];
export const namaModel = (id) =>
  pilihan.find(([, kode]) => kode === id)?.[0] || id;
export const aktif = (data, kunci) => data.baca(kunci, "model") || model;
const alamat = "https://ptero.pro/wp-json/mlp/v1/";
const ingatan = new Map();

async function minta(jalur, isi, sinyal) {
  const kunci = process.env.KUNCI_PTERO;
  if (!kunci) throw new Error("Kunci belum diatur");
  for (let usaha = 0; usaha < 3; usaha++) {
    const balasan = await fetch(alamat + jalur, {
      method: isi ? "POST" : "GET",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + kunci,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(isi),
      signal: AbortSignal.any([
        AbortSignal.timeout(45000),
        ...(sinyal ? [sinyal] : []),
      ]),
    });
    if (balasan.ok) return balasan.json();
    if (balasan.status !== 429 || usaha === 2)
      throw new Error("Ptero HTTP " + balasan.status);
    await tunggu(1500 * 2 ** usaha, undefined, { signal: sinyal });
  }
}
export async function daftarModel() {
  return (await minta("models")).data.map((item) => item.id);
}
export async function tanya(teks, riwayat = [], sinyal, tujuan = model) {
  const hasil = await minta(
    "chat/completions",
    {
      model: tujuan,
      mode: "fast",
      max_tokens: 900,
      messages: [
        {
          role: "system",
          content:
            "Kamu Rocky, asisten ramah dari Muhammad Arif Triyana. Jawab ringkas dalam bahasa Indonesia kecuali diminta lain. Gunakan paragraf pendek, daftar dengan tanda • dan teks biasa tanpa judul TITLE atau Markdown. Akui ketidakpastian. Kamu tidak dapat melakukan tindakan di akun.",
        },
        ...riwayat,
        { role: "user", content: teks },
      ],
    },
    sinyal,
  );
  const jawaban = hasil.choices?.[0]?.message?.content || hasil.text;
  if (!jawaban?.trim()) throw new Error("Jawaban kosong");
  const bersih = jawaban
    .trim()
    .replace(/^TITLE:[^\n]*\n+\s*/i, "")
    .replace(/^TITLE:\s*/i, "");
  if (!bersih) throw Error("Jawaban kosong");
  return bersih.slice(0, 8000);
}
export function pasangAI(tambah, data) {
  const pasang = tambah("Asisten");
  pasang(
    "model",
    "Lihat model atau pilih dengan .model 1 hingga .model 7",
    async ({ kunci, teks }) => {
      if (teks) {
        const pilih = pilihan.find(
          ([, kode], urutan) => teks === String(urutan + 1) || teks === kode,
        );
        if (!pilih) return "Pilih nomor 1–7. Lihat .model";
        if (!(await daftarModel()).includes(pilih[1]))
          return "Model tidak tersedia dalam katalog Ptero.";
        data.atur(kunci, "model", pilih[1]);
        ingatan.delete(kunci);
        return "Model aktif • " + pilih[0] + "\nKonteks baru dimulai di sini.";
      }
      return [
        "🪨 Pilihan model",
        "Aktif • " + namaModel(aktif(data, kunci)),
        "",
        ...pilihan.map(([nama], urutan) => urutan + 1 + ". " + nama),
        "",
        "Ganti dengan .model 2",
        "Kuota mengikuti akun Ptero.",
      ].join("\n");
    },
  );
  pasang("reset", "Lupakan percakapan AI di ruang ini", ({ kunci }) => {
    ingatan.delete(kunci);
    return "Riwayat sudah dibersihkan.";
  });
  const petunjuk = {
    ai: "",
    ringkas: "Ringkas menjadi poin utama",
    tr: "Terjemahkan ke bahasa tujuan di awal teks",
    koreksi: "Perbaiki ejaan dan tata bahasa",
    parafrase: "Tulis ulang tanpa mengubah arti",
    formal: "Ubah menjadi bahasa formal",
    santai: "Ubah menjadi bahasa santai",
    ide: "Berikan lima ide berbeda",
    jelaskan: "Jelaskan dengan analogi sederhana",
    kuis: "Buat kuis singkat dengan kunci di akhir",
    kartu: "Buat kartu belajar tanya jawab",
    belajar: "Susun jadwal belajar",
    kode: "Tinjau kode dan sarankan perbaikan",
    surat: "Tulis draf surat",
    pantun: "Buat pantun bersajak ABAB",
    cerita: "Tulis cerita pendek",
    caption: "Buat tiga takarir media sosial",
    imgprompt: "Buat deskripsi visual rinci untuk generator gambar",
    rapat: "Susun notulen dan daftar tindakan",
    prokontra: "Bandingkan kelebihan dan kekurangan",
    resep: "Susun resep dari bahan yang tersedia",
    wawancara: "Buat pertanyaan latihan wawancara",
    glosarium: "Susun glosarium istilah penting",
  };
  for (const [nama, arahan] of Object.entries(petunjuk)) {
    pasang(
      nama,
      arahan || "Mengobrol dengan Rocky",
      async ({ teks, kunci, sinyal }) => {
        const lalu = ingatan.get(kunci);
        const riwayat = !arahan && lalu?.hingga > Date.now() ? lalu.pesan : [];
        const hasil = await tanya(
          arahan ? arahan + "\n" + teks : teks,
          riwayat,
          sinyal,
          aktif(data, kunci),
        );
        if (!arahan && !sinyal.aborted) {
          for (const [id, item] of ingatan)
            if (item.hingga < Date.now()) ingatan.delete(id);
          if (ingatan.size >= 300) ingatan.delete(ingatan.keys().next().value);
          ingatan.set(kunci, {
            hingga: Date.now() + 1800000,
            pesan: [
              ...riwayat,
              { role: "user", content: teks },
              { role: "assistant", content: hasil },
            ].slice(-8),
          });
        }
        return hasil;
      },
      nama === "tr"
        ? "Inggris Selamat pagi"
        : nama === "ai"
          ? "Kenapa langit biru?"
          : "energi surya",
    );
  }
}
