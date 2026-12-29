import { buatRocky } from "./rocky.js";
import { buka, kirimPengingat } from "./data.js";
import { telegram } from "./telegram.js";
import { whatsapp } from "./whatsapp.js";
process.umask(0o077);
const data = buka(),
  rocky = buatRocky(data),
  koneksi = {};
const { TOKEN_TELEGRAM: token, WHATSAPP: aktif } = process.env;
if (!token && aktif !== "ya") {
  console.log(
    "Isi TOKEN_TELEGRAM atau atur WHATSAPP=ya di .env. Coba npm run demo untuk simulasi.",
  );
  process.exitCode = 1;
} else {
  if (token)
    telegram(rocky, data, koneksi).catch(() => {
      delete koneksi.tg;
      console.error("Periksa token dan koneksi Telegram.");
      process.exitCode = 1;
    });
  if (aktif === "ya")
    whatsapp(rocky, data, koneksi).catch(() => {
      console.error("Periksa sesi WhatsApp.");
      process.exitCode = 1;
    });
  async function periksa() {
    try {
      await kirimPengingat(data, koneksi);
    } finally {
      setTimeout(periksa, 5000).unref();
    }
  }
  periksa();
}
