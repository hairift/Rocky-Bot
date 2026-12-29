import { setTimeout as tunggu } from "node:timers/promises";
export const model = process.env.MODEL_AI || "llama-4-scout-cf:cfworkers";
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
export async function tanya(teks, riwayat = [], sinyal) {
  const hasil = await minta(
    "chat/completions",
    {
      model,
      mode: "fast",
      max_tokens: 900,
      messages: [
        {
          role: "system",
          content:
            "Kamu Rocky, asisten ramah dari Muhammad Arif Triyana. Jawab ringkas dalam bahasa Indonesia kecuali diminta lain. Akui ketidakpastian. Kamu tidak dapat melakukan tindakan di akun.",
        },
        ...riwayat,
        { role: "user", content: teks },
      ],
    },
    sinyal,
  );
  const jawaban = hasil.choices?.[0]?.message?.content || hasil.text;
  if (!jawaban?.trim()) throw new Error("Jawaban kosong");
  return jawaban.trim().slice(0, 8000);
}
export function pasangAI(tambah) {
  const pasang = tambah("Asisten");
  pasang(
    "model",
    "Lihat model aktif dan katalog Ptero",
    async () => "Aktif • " + model + "\n\n" + (await daftarModel()).join("\n"),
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
