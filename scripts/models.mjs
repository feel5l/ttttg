// أدوات تجهيز نماذج 3D التعليمية قبل إضافتها إلى client/public/models
//
//   pnpm models:check
//       فحص كل ملفات GLB (صحة الملف + الحجم ≤ 3 م.ب + أبعاد الخامات + وجود USDZ)
//
//   pnpm models:rescale <الاسم> <أطول-بعد-بالمتر>
//       يضبط نموذجًا موجودًا على مقياسه الحقيقي (لـ ar-scale="fixed") ثم يُعاد توليد USDZ منه
//
//   pnpm models:optimize <ملف.glb> [--name الاسم] [--tris 150000] [--texture 1024] [--error 0.01] [--real-size 1.7]
//       تبسيط الهندسة ثم ضغطها بـ Draco، وضغط الخامات بـ KTX2 متمايز:
//         - ETC1S للون الأساسي والإشعاع (خامات لونية تتحمل الضغط العالي)
//         - UASTC لخرائط Normal و Metallic/Roughness و Occlusion (بيانات دقيقة)
//       يحفظ الناتج في client/public/models/<الاسم>.glb
//       ويحفظ نسخة أخف غير مضغوطة في .model-cache/<الاسم>.usdz-src.glb (≈60 ألف مثلث، خامات 768)
//       يُولَّد منها USDZ بأمر: node scripts/model-studio.mjs usdz <الاسم>
//
// يتطلب ضغط KTX2 أداة toktx (أداة ktx من KTX-Software ≥ 4.4). إن لم تتوفر يتوقف السكربت
// ولا يخرج نموذجًا بخامات غير مضغوطة دون علم.
//
// فك الضغط في المتصفح يتم محليًا: مفككات Draco و Basis منسوخة إلى
// client/public/decoders/ (انظر pnpm decoders:copy) ولا يُستدعى أي CDN.

import { mkdir, readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  cloneDocument,
  compactPrimitive,
  dedup,
  dequantize,
  getBounds,
  draco,
  prune,
  simplify,
  textureCompress,
  weld,
} from "@gltf-transform/functions";
import { Mode, toktx } from "@gltf-transform/cli";
import { MeshoptSimplifier } from "meshoptimizer";
import draco3d from "draco3dgltf";
import sharp from "sharp";
import validator from "gltf-validator";

const MODELS_DIR = path.resolve("client/public/models");
const CACHE_DIR = path.resolve(".model-cache");
const MAX_MB = 3;
const MAX_TEXTURE = 1024;
const USDZ_TEXTURE = 768;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    "draco3d.decoder": await draco3d.createDecoderModule(),
    "draco3d.encoder": await draco3d.createEncoderModule(),
  });

async function validate(file) {
  const report = await validator.validateBytes(new Uint8Array(await readFile(file)), {
    uri: path.basename(file),
    maxIssues: 20,
  });
  return report.issues;
}

function countTriangles(doc) {
  let tris = 0;
  for (const mesh of doc.getRoot().listMeshes())
    for (const prim of mesh.listPrimitives())
      tris += (prim.getIndices()?.getCount() ?? prim.getAttribute("POSITION").getCount()) / 3;
  return Math.round(tris);
}

// تبسيط تقريبي يتجاهل الحواف المقفلة (درزات UV) لنسخة USDZ فقط، حين يتوقف
// التبسيط الدقيق قبل بلوغ الهدف. لا يُستخدم للنموذج الأساسي المعروض في العارض.
function sloppySimplify(doc, targetTris) {
  for (const mesh of doc.getRoot().listMeshes())
    for (const prim of mesh.listPrimitives()) {
      const indices = prim.getIndices();
      const pos = prim.getAttribute("POSITION");
      if (!indices) continue;
      const count = pos.getCount();
      const positions = new Float32Array(count * 3);
      const el = [];
      for (let i = 0; i < count; i++) positions.set(pos.getElement(i, el), i * 3);
      const share = targetTris / Math.max(1, countTriangles(doc));
      const target = Math.max(3, Math.floor((indices.getCount() * share) / 3) * 3);
      const [next] = MeshoptSimplifier.simplifySloppy(Uint32Array.from(indices.getArray()), positions, 3, null, target, 1);
      indices.setArray(next);
      compactPrimitive(prim);
    }
}

// يضبط أطول بُعد للنموذج إلى قياس حقيقي بالمتر، ليُعرض بمقياسه الواقعي في AR
// عند ar-scale="fixed". يُطبَّق على عُقد الجذر (لا يعيد ضغط الهندسة يدويًا).
function rescaleToLongest(doc, longest) {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  const { min, max } = getBounds(scene);
  const current = Math.max(...max.map((v, i) => v - min[i]));
  const k = longest / current;
  for (const node of scene.listChildren()) {
    node.setScale(node.getScale().map(v => v * k));
    node.setTranslation(node.getTranslation().map(v => v * k));
  }
  return { current, k };
}

async function describe(file) {
  const doc = await io.read(file);
  const textures = doc.getRoot().listTextures().map(t => t.getSize()?.join("×") ?? "?");
  const mb = (await stat(file)).size / 1024 / 1024;
  return { mb, textures, tris: countTriangles(doc) };
}

async function check() {
  const files = (await readdir(MODELS_DIR)).filter(f => f.endsWith(".glb")).sort();
  let failed = 0;
  for (const name of files) {
    const file = path.join(MODELS_DIR, name);
    const usdz = await stat(file.replace(/\.glb$/, ".usdz")).catch(() => null);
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
      `${problems.length ? "✗" : "✓"} ${name.padEnd(28)} ${mb.toFixed(2)} م.ب  خامات: ${textures.join(", ") || "لا يوجد"}` +
        (problems.length ? `\n    ← ${problems.join(" | ")}` : "")
    );
  }
  console.log(`\n${files.length - failed}/${files.length} نماذج سليمة.`);
  if (failed) process.exitCode = 1;
}

function parseArgs(args) {
  const opts = { input: undefined, name: undefined, tris: 150_000, texture: MAX_TEXTURE, error: 0.01, usdzTris: 60_000, realSize: undefined };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--name") opts.name = args[++i];
    else if (a === "--tris") opts.tris = Number(args[++i]);
    else if (a === "--texture") opts.texture = Number(args[++i]);
    else if (a === "--real-size") opts.realSize = Number(args[++i]);
    else if (a === "--usdz-tris") opts.usdzTris = Number(args[++i]);
    else if (a === "--error") opts.error = Number(args[++i]);
    else opts.input = a;
  }
  return opts;
}

async function optimize(args) {
  const opts = parseArgs(args);
  if (!opts.input) throw new Error("حدّد ملف GLB: pnpm models:optimize path/to/model.glb [--name الاسم]");
  const name = (opts.name ?? path.basename(opts.input, ".glb")).toLowerCase();
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`اسم غير صالح: ${name}`);
  const out = path.join(MODELS_DIR, `${name}.glb`);
  await mkdir(CACHE_DIR, { recursive: true });

  const doc = await io.read(opts.input);
  const trisBefore = countTriangles(doc);
  if (opts.realSize) {
    const { current } = rescaleToLongest(doc, opts.realSize);
    console.log(`  مقياس حقيقي: أطول بُعد ${current.toFixed(2)} م ← ${opts.realSize} م`);
  }

  // 1) تنظيف ثم تبسيط الهندسة إلى عدد المثلثات المستهدف.
  await MeshoptSimplifier.ready;
  await doc.transform(dedup(), weld(), prune());
  const ratio = Math.min(1, opts.tris / Math.max(1, countTriangles(doc)));
  if (ratio < 1) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: opts.error }), weld(), prune());

  // 2) خامات بحد أقصى للأبعاد. ثم نسخة أخف لـ USDZ (لا يدعم iOS ضغط Draco/KTX2،
  //    فتُخزن الهندسة نصيًا والخامات PNG؛ لذا تُبسط أكثر ليبقى الملف معقول الحجم).
  await doc.transform(textureCompress({ encoder: sharp, resize: [opts.texture, opts.texture] }));
  const usdzSource = cloneDocument(doc);
  const usdzRatio = Math.min(1, opts.usdzTris / Math.max(1, countTriangles(usdzSource)));
  if (usdzRatio < 1) await usdzSource.transform(simplify({ simplifier: MeshoptSimplifier, ratio: usdzRatio, error: 0.05 }), weld(), prune());
  if (countTriangles(usdzSource) > opts.usdzTris * 1.25) {
    await usdzSource.transform(dequantize());
    sloppySimplify(usdzSource, opts.usdzTris);
    await usdzSource.transform(prune());
  }
  await usdzSource.transform(textureCompress({ encoder: sharp, resize: [USDZ_TEXTURE, USDZ_TEXTURE] }));
  await io.write(path.join(CACHE_DIR, `${name}.usdz-src.glb`), usdzSource);

  // 3) KTX2 متمايز ثم Draco للهندسة.
  await doc.transform(
    toktx({ encoder: sharp, mode: Mode.UASTC, slots: /^(normalTexture|metallicRoughnessTexture|occlusionTexture)$/, level: 2, rdo: true, rdoLambda: 4, zstd: 18 }),
    toktx({ encoder: sharp, mode: Mode.ETC1S, slots: /^(baseColorTexture|emissiveTexture)$/, quality: 160, compression: 2 }),
    draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 })
  );
  const notKtx = doc.getRoot().listTextures().filter(t => t.getMimeType() !== "image/ktx2");
  if (notKtx.length)
    throw new Error(`فشل ضغط KTX2 لـ ${notKtx.length} خامة (تأكد من توفر KTX-Software ≥ 4.4 في PATH). لم يُكتب ${out}.`);
  await io.write(out, doc);

  const before = (await stat(opts.input)).size / 1024 / 1024;
  const { mb, textures, tris } = await describe(out);
  const issues = await validate(out);
  console.log(`${path.basename(opts.input)}: ${before.toFixed(2)} م.ب ← ${mb.toFixed(2)} م.ب  (${path.relative(process.cwd(), out)})`);
  console.log(`  مثلثات: ${trisBefore.toLocaleString("en")} ← ${tris.toLocaleString("en")} | خامات: ${textures.join(", ") || "لا يوجد"} | أخطاء glTF: ${issues.numErrors}`);
  if (mb > MAX_MB) {
    console.log(`  تنبيه: ما زال أكبر من ${MAX_MB} م.ب؛ أعد التشغيل بقيمة أقل لـ --tris أو --texture، أو اسمح بخطأ تبسيط أكبر بـ --error 0.02.`);
    process.exitCode = 1;
  }
  return { name, mb, tris, trisBefore, before };
}

// pnpm models:rescale <الاسم> <أطول-بعد-بالمتر>
// لنموذج موجود في client/public/models: يضبط المقياس ويكتب نسخة لتوليد USDZ.
async function rescale([name, size]) {
  const longest = Number(size);
  if (!name || !(longest > 0)) throw new Error("الاستخدام: pnpm models:rescale <الاسم> <أطول-بعد-بالمتر>");
  const file = path.join(MODELS_DIR, `${name}.glb`);
  const doc = await io.read(file);
  const { current, k } = rescaleToLongest(doc, longest);
  await io.write(file, doc);
  await mkdir(CACHE_DIR, { recursive: true });
  await io.write(path.join(CACHE_DIR, `${name}.usdz-src.glb`), doc);
  const issues = await validate(file);
  console.log(`${name}: أطول بُعد ${current.toFixed(2)} م ← ${longest} م (×${k.toFixed(3)}) | أخطاء glTF: ${issues.numErrors}`);
  console.log(`  ثم: node scripts/model-studio.mjs usdz ${name}`);
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "check") await check();
else if (cmd === "optimize") await optimize(rest);
else if (cmd === "rescale") await rescale(rest);
else console.log("الاستخدام: node scripts/models.mjs check | optimize <ملف.glb> [--name الاسم] [--tris N] [--texture px] [--error 0.01]");
