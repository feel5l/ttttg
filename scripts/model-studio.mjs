// أداة تطوير محلية لتجهيز أصول النماذج في متصفح Chromium دون واجهة (Playwright).
// لا تُنشر مع الموقع ولا تطلب أي ملف من الإنترنت.
//
//   node scripts/model-studio.mjs preview <الاسم> ["<camera-orbit>"]
//       صورة معاينة 768×768 في client/public/previews/<الاسم>.png (تُستخدم poster أيضًا)
//   node scripts/model-studio.mjs usdz <الاسم>
//       يصدّر client/public/models/<الاسم>.usdz من .model-cache/<الاسم>.usdz-src.glb (ناتج models:optimize)
//   node scripts/model-studio.mjs shots <الاسم> ["<orbit>" ...]
//       لقطات مع شبكة إحداثيات في .model-cache/shots/ لاختيار مواضع الملصقات بالنظر
//   node scripts/model-studio.mjs verify <الاسم> "<orbit>" <ملف-ملصقات.json>
//       لقطة تعرض الملصقات فوق النموذج للتحقق من مواضعها
//   node scripts/model-studio.mjs pick <الاسم> "<orbit>" x,y [x,y ...]
//       يطبع position و normal لنقاط على سطح النموذج (لإضافة hotspots موثّقة)
//
// يتطلب Playwright مع Chromium. حدّد مساره بـ PLAYWRIGHT_MODULE إن لم يكن ضمن node_modules.

import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(".");
const ALLOWED = ["client/public/", "node_modules/three/", "node_modules/@google/model-viewer/", "scripts/studio/", ".model-cache/"];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".glb": "model/gltf-binary", ".json": "application/json" };
const SIZE = 768;

async function loadPlaywright() {
  try { return await import("playwright"); }
  catch {
    const require = createRequire(import.meta.url);
    return require(process.env.PLAYWRIGHT_MODULE ?? "/opt/node-tools/node_modules/playwright");
  }
}

function serve() {
  const server = createServer(async (req, res) => {
    const rel = decodeURIComponent((req.url ?? "/").split("?")[0]).replace(/^\/+/, "");
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(ROOT + path.sep) || !ALLOWED.some(p => rel.startsWith(p))) { res.writeHead(404).end(); return; }
    try {
      const body = await readFile(file);
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  return new Promise(resolve => server.listen(0, "127.0.0.1", () => resolve(server)));
}

async function withStudio(fn) {
  const server = await serve();
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
    page.on("pageerror", e => console.error("page error:", e.message));
    // Offline guarantee: block anything that is not this local server.
    const origin = `http://127.0.0.1:${server.address().port}`;
    await page.route("**/*", route => (route.request().url().startsWith(origin) ? route.continue() : route.abort()));
    await page.goto(`${origin}/scripts/studio/index.html`);
    await page.waitForFunction(() => window.studioReady === true, null, { timeout: 60_000 });
    return await fn(page);
  } finally {
    await browser.close();
    server.close();
  }
}

const shot = async page => page.locator("#mv").screenshot({ omitBackground: false });

function gridSvg() {
  const lines = [];
  for (let v = 64; v < SIZE; v += 64) {
    const strong = v % 128 === 0;
    lines.push(`<line x1="${v}" y1="0" x2="${v}" y2="${SIZE}" stroke="${strong ? "#d00" : "#f99"}" stroke-width="1"/>`);
    lines.push(`<line x1="0" y1="${v}" x2="${SIZE}" y2="${v}" stroke="${strong ? "#d00" : "#f99"}" stroke-width="1"/>`);
    if (strong) lines.push(`<text x="${v + 2}" y="12" font-size="11" fill="#d00">${v}</text><text x="2" y="${v - 2}" font-size="11" fill="#d00">${v}</text>`);
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}">${lines.join("")}</svg>`);
}

const [cmd, name, ...rest] = process.argv.slice(2);
if (!cmd || !name || !/^[a-z0-9-]+$/.test(name)) {
  console.log("الاستخدام: node scripts/model-studio.mjs preview|usdz|shots|pick <الاسم> [...]");
  process.exit(1);
}
const glb = `/client/public/models/${name}.glb`;

if (cmd === "preview") {
  await withStudio(async page => {
    await page.evaluate(([src, orbit]) => window.studio.load(src, orbit), [glb, rest[0] ?? "-30deg 70deg 105%"]);
    const png = await sharp(await shot(page)).png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer();
    const out = path.join("client/public/previews", `${name}.png`);
    await writeFile(out, png);
    console.log(`${out}  ${(png.length / 1024).toFixed(0)} ك.ب`);
  });
} else if (cmd === "usdz") {
  await withStudio(async page => {
    const b64 = await page.evaluate(src => window.studio.usdz(src), `/.model-cache/${name}.usdz-src.glb`);
    const out = path.join("client/public/models", `${name}.usdz`);
    const bytes = Buffer.from(b64, "base64");
    await writeFile(out, bytes);
    console.log(`${out}  ${(bytes.length / 1024 / 1024).toFixed(2)} م.ب`);
  });
} else if (cmd === "shots") {
  const orbits = rest.length ? rest : ["0deg 75deg 105%", "90deg 75deg 105%", "180deg 75deg 105%", "-90deg 75deg 105%", "0deg 20deg 105%"];
  await mkdir(".model-cache/shots", { recursive: true });
  await withStudio(async page => {
    const info = await page.evaluate(src => window.studio.load(src), glb);
    console.log(`الأبعاد (م): ${info.size.map(n => n.toFixed(3)).join(" × ")}  المركز: ${info.center.map(n => n.toFixed(3)).join(" ")}`);
    for (const [i, orbit] of orbits.entries()) {
      await page.evaluate(o => window.studio.orbit(o), orbit);
      const out = `.model-cache/shots/${name}-${i}.png`;
      await sharp(await shot(page)).composite([{ input: gridSvg() }]).png().toFile(out);
      console.log(`${out}  orbit="${orbit}"`);
    }
  });
} else if (cmd === "verify") {
  // يعرض الملصقات المسجلة في lessons.ts (عبر ملف JSON مؤقت) فوق النموذج للتحقق البصري.
  const [orbit, json] = rest;
  const spots = JSON.parse(await readFile(json, "utf8"));
  await mkdir(".model-cache/shots", { recursive: true });
  await withStudio(async page => {
    await page.evaluate(([src, o]) => window.studio.load(src, o), [glb, orbit]);
    await page.evaluate(list => window.studio.hotspots(list), spots);
    await page.waitForTimeout(400);
    const out = `.model-cache/shots/${name}-verify.png`;
    await writeFile(out, await shot(page));
    console.log(out);
  });
} else if (cmd === "pick") {
  const [orbit, ...pts] = rest;
  const points = pts.map(p => p.split(",").map(Number));
  await withStudio(async page => {
    await page.evaluate(([src, o]) => window.studio.load(src, o), [glb, orbit]);
    const hits = await page.evaluate(p => window.studio.pick(p), points);
    for (const [i, hit] of hits.entries()) console.log(`${pts[i]} → ${hit ? JSON.stringify(hit) : "لا يوجد سطح"}`);
  });
} else {
  console.log(`أمر غير معروف: ${cmd}`);
  process.exitCode = 1;
}
