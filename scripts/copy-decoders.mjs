// ينسخ مفككات Draco و Basis(KTX2) من حزمة three المطابقة لإصدار model-viewer
// إلى client/public/decoders/ ليعمل العارض دون أي طلب إلى CDN خارجي.
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { readFile } from "node:fs/promises";

const threeDir = path.resolve("node_modules/three");
const libs = path.join(threeDir, "examples/jsm/libs");
const { version } = JSON.parse(await readFile(path.join(threeDir, "package.json"), "utf8"));
const out = path.resolve("client/public/decoders");
const files = {
  draco: ["draco_decoder.js", "draco_decoder.wasm", "draco_wasm_wrapper.js"].map(f => [`draco/gltf/${f}`, f]),
  basis: ["basis_transcoder.js", "basis_transcoder.wasm"].map(f => [`basis/${f}`, f]),
};
for (const [dir, list] of Object.entries(files)) {
  await mkdir(path.join(out, dir), { recursive: true });
  for (const [from, to] of list) await copyFile(path.join(libs, from), path.join(out, dir, to));
}
console.log(`نُسخت المفككات إلى ${path.relative(process.cwd(), out)} (three ${version})`);
