// أدوات تجهيز نماذج 3D التعليمية قبل إضافتها إلى client/public/models
//
//   pnpm models:check               فحص كل ملفات GLB (صحة الملف + الحجم + أبعاد الخامات)
//   pnpm models:optimize <ملف.glb>  تحسين نموذج جديد ثم حفظه في client/public/models
//
// ملاحظة: لا نستخدم ضغط Draco أو Meshopt عمدًا، لأن model-viewer يحمّل
// فك الضغط من خادم خارجي، والمشروع يعمل دون أي طلبات خارجية.

import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, textureCompress, weld } from "@gltf-transform/functions";
import sharp from "sharp";
import validator from "gltf-validator";

const MODELS_DIR = path.resolve("client/public/models");
const MAX_MB = 3;
const MAX_TEXTURE = 1024;

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

async function validate(file) {
  const report = await validator.validateBytes(new Uint8Array(await readFile(file)), {
    uri: path.basename(file),
    maxIssues: 20,
  });
  return report.issues;
}

async function describe(file) {
  const doc = await io.read(file);
  const textures = doc.getRoot().listTextures().map(t => t.getSize()?.join("×") ?? "?");
  const mb = (await stat(file)).size / 1024 / 1024;
  return { mb, textures };
}

async function check() {
  const files = (await readdir(MODELS_DIR)).filter(f => f.endsWith(".glb")).sort();
  let failed = 0;
  for (const name of files) {
    const file = path.join(MODELS_DIR, name);
    const usdz = files.length && (await stat(file.replace(/\.glb$/, ".usdz")).catch(() => null));
    const issues = await validate(file);
    const { mb, textures } = await describe(file);
    const problems = [];
    if (issues.numErrors) problems.push(`${issues.numErrors} أخطاء glTF`);
    if (mb > MAX_MB) problems.push(`الحجم أكبر من ${MAX_MB} م.ب`);
    if (textures.some(t => t.split("×").some(n => Number(n) > MAX_TEXTURE)))
      problems.push(`خامة أكبر من ${MAX_TEXTURE}px`);
    if (!usdz) problems.push("لا يوجد ملف USDZ (لن يعمل AR على iPhone بنفس الجودة)");
    if (problems.length) failed++;
    console.log(
      `${problems.length ? "✗" : "✓"} ${name.padEnd(16)} ${mb.toFixed(2)} م.ب  خامات: ${textures.join(", ") || "لا يوجد"}` +
        (problems.length ? `\n    ← ${problems.join(" | ")}` : "")
    );
  }
  console.log(`\n${files.length - failed}/${files.length} نماذج سليمة.`);
  if (failed) process.exitCode = 1;
}

async function optimize(input) {
  if (!input) throw new Error("حدّد ملف GLB: pnpm models:optimize path/to/model.glb");
  const out = path.join(MODELS_DIR, path.basename(input).toLowerCase());
  const doc = await io.read(input);
  await doc.transform(
    dedup(),
    weld(),
    prune(),
    textureCompress({ encoder: sharp, resize: [MAX_TEXTURE, MAX_TEXTURE] })
  );
  await io.write(out, doc);
  const before = (await stat(input)).size / 1024 / 1024;
  const { mb, textures } = await describe(out);
  const issues = await validate(out);
  console.log(`${before.toFixed(2)} م.ب ← ${mb.toFixed(2)} م.ب  (${out})`);
  console.log(`خامات: ${textures.join(", ")} | أخطاء glTF: ${issues.numErrors}`);
  if (mb > MAX_MB) console.log(`تنبيه: ما زال أكبر من ${MAX_MB} م.ب، جرّب تقليل عدد المضلعات في Blender.`);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "check") await check();
else if (cmd === "optimize") await optimize(arg);
else console.log("الاستخدام: node scripts/models.mjs check | optimize <ملف.glb>");
