import { tanya, model, daftarModel } from "../sumber/ai.js";
try {
  console.log(
    model,
    (await daftarModel()).includes(model) ? "terdaftar" : "tidak terdaftar",
  );
  console.log(await tanya("Jawab hanya dengan dua kata Rocky siap"));
} catch (galat) {
  console.error(galat.message);
  process.exitCode = 1;
}
