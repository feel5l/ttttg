import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { archivedLessons, lessons } from './lessons';

// Classroom networks are slow: keep every GLB small enough to load quickly.
const MAX_GLB_BYTES = 3 * 1024 * 1024;
const publicDir = path.resolve(import.meta.dirname, '../../public');
const allModels = lessons.flatMap(lesson => lesson.models);
// Visual references are 2D images by design and ship no GLB/USDZ.
const models = allModels.filter(model => model.assetType !== 'visual');

describe.each(models)('$id', model => {
  it('has GLB, USDZ and preview files', () => {
    const preview = (model.previewSrc ?? `/previews/${model.id}.png`).replace(/^\//, '');
    for (const file of [`models/${model.id}.glb`, `models/${model.id}.usdz`, preview]) {
      expect(existsSync(path.join(publicDir, file)), file).toBe(true);
    }
  });
  it('keeps the GLB at or under 3 MB', () => {
    expect(statSync(path.join(publicDir, `models/${model.id}.glb`)).size).toBeLessThanOrEqual(MAX_GLB_BYTES);
  });
  it('has a short Arabic AR caption and Arabic hotspot labels', () => {
    const caption = model.arCaption ?? '';
    expect(caption).toMatch(/[\u0600-\u06FF]/);
    expect(caption.length).toBeLessThanOrEqual(120);
    const spots = model.hotspots ?? [];
    expect(spots.length).toBeGreaterThan(0);
    const ids = new Set<string>();
    for (const spot of spots) {
      expect(spot.label).toMatch(/[\u0600-\u06FF]/);
      expect(spot.position.split(' ').map(Number).every(Number.isFinite)).toBe(true);
      expect(ids.has(spot.id)).toBe(false);
      ids.add(spot.id);
    }
  });
  it('has Arabic name, question and answer', () => {
    for (const text of [model.name, model.question, model.answer]) expect(text).toMatch(/[؀-ۿ]/);
  });
});

it('ships the Quick Look banner page', () => {
  expect(existsSync(path.join(publicDir, 'ar-banner.html'))).toBe(true);
});

describe('curriculum placement (energy, soil, beaver, oryx)', () => {
  const g5 = (number: string) => lessons.find(l => l.grade === 'خامس' && l.number === number)!;
  const g3 = (number: string) => lessons.find(l => l.grade !== 'خامس' && l.number === number)!;
  it('links grade 5 lesson 11 (energy sources) to the five energy models only', () => {
    const lesson = g5('١١');
    expect(lesson.title).toBe('مصادر الطاقة');
    expect(lesson.models.map(m => m.id)).toEqual(['fossil-fuel-layers', 'solar-wind-power', 'hydroelectric-dam', 'geothermal-plant', 'biomass-energy']);
    expect(lesson.visuals ?? []).toHaveLength(0);
  });
  it('uses the new soil and ecosystem models in place of the old ones', () => {
    expect(g3('١١').models.map(m => m.id)).toEqual(expect.arrayContaining(['sand-vs-clay-texture', 'soil-horizons-cube']));
    expect(g5('٨').models.map(m => m.id)).toEqual(expect.arrayContaining(['beaver-dam-across', 'arabian-oryx']));
    const all = lessons.flatMap(l => l.models.map(m => m.id));
    for (const old of ['clay-soil', 'soil-summary', 'g5-beaver-dam', 'g5-arabian-oryx']) expect(all).not.toContain(old);
    expect(new Set(all).size).toBe(all.length);
  });
  it('keeps the archived soil content out of the displayed lessons', () => {
    const shown = new Set(lessons.flatMap(l => l.models.map(m => m.id)));
    for (const model of archivedLessons.flatMap(l => l.models)) expect(shown.has(model.id)).toBe(false);
  });
});

describe('AR configuration', () => {
  it('shows real-scale specimens at fixed scale and landforms at auto', () => {
    const byId = new Map(allModels.map(m => [m.id, m]));
    for (const id of ['lizard', 'leopard', 'arabian-oryx', 'rock-fragments', 'g5-rock-frags']) expect(byId.get(id as never)?.arScale, id).toBe('fixed');
    for (const id of ['volcano', 'g5-volcano', 'hydroelectric-dam', 'beaver-dam-across', 'fossil-fuel-layers']) expect(byId.get(id as never)?.arScale ?? 'auto', id).toBe('auto');
  });
  it('hosts the Draco and Basis (KTX2) decoders locally', () => {
    for (const file of ['draco/draco_decoder.js', 'draco/draco_decoder.wasm', 'draco/draco_wasm_wrapper.js', 'basis/basis_transcoder.js', 'basis/basis_transcoder.wasm'])
      expect(existsSync(path.join(publicDir, 'decoders', file)), file).toBe(true);
    const config = readFileSync(path.resolve(import.meta.dirname, '../lib/modelViewerConfig.ts'), 'utf8');
    expect(config).toContain("DRACO_DECODER_LOCATION = '/decoders/draco/'");
    expect(config).toContain("KTX2_TRANSCODER_LOCATION = '/decoders/basis/'");
    const viewer = readFileSync(path.resolve(import.meta.dirname, '../components/ScienceViewer.tsx'), 'utf8');
    // The config import must come before model-viewer so its constructor reads local paths.
    expect(viewer.indexOf("@/lib/modelViewerConfig")).toBeGreaterThan(-1);
    expect(viewer.indexOf("@/lib/modelViewerConfig")).toBeLessThan(viewer.indexOf("from '@google/model-viewer'"));
    expect(viewer).not.toMatch(/https?:\/\/(www\.gstatic|cdn\.|unpkg|ajax\.googleapis)/);
  });
  it('declares the USDZ MIME type for static hosting', () => {
    expect(readFileSync(path.join(publicDir, '_headers'), 'utf8')).toContain('model/vnd.usdz+zip');
  });
  it('keeps the Quick Look banner within 450pt', () => {
    expect(readFileSync(path.join(publicDir, 'ar-banner.html'), 'utf8')).toContain('max-width:450px');
  });
});

describe('models MANIFEST.json', () => {
  const manifest = JSON.parse(readFileSync(path.join(publicDir, 'models/MANIFEST.json'), 'utf8')) as
    { models: { id: string; glb: string; usdz: string; status: string; lesson?: string }[] };
  const shown = new Set(models.map(model => model.id));

  it('lists only models linked to a lesson, with their files present', () => {
    expect(manifest.models.length).toBeGreaterThan(0);
    for (const entry of manifest.models) {
      expect(entry.status, entry.id).toBe('linked');
      expect(shown.has(entry.id as never), entry.id).toBe(true);
      for (const file of [entry.glb, entry.usdz]) expect(existsSync(path.join(publicDir, file)), file).toBe(true);
    }
  });

  it('keeps the five removed unlinked duplicates out of the package', () => {
    for (const id of ['energy-hydroelectric-dam', 'energy-hydroelectric-dam-variant-2', 'energy-geothermal-plant', 'energy-biomass', 'g5-arabian-oryx-original']) {
      expect(existsSync(path.join(publicDir, `models/${id}.glb`)), id).toBe(false);
      expect(existsSync(path.join(publicDir, `models/${id}.usdz`)), id).toBe(false);
      expect(manifest.models.some(entry => entry.id === id), id).toBe(false);
    }
  });
});

describe('Vercel hosting config', () => {
  it('builds the static site and serves AR files with the right MIME types', () => {
    const config = JSON.parse(readFileSync(path.resolve(publicDir, '../../vercel.json'), 'utf8')) as
      { buildCommand: string; outputDirectory: string; headers: { source: string; headers: { key: string; value: string }[] }[] };
    expect(config.buildCommand).toBe('pnpm build:static');
    expect(config.outputDirectory).toBe('dist/public');
    const typeFor = (ext: string) => config.headers.find(rule => rule.source.endsWith(`\\.${ext}`))?.headers.find(h => h.key === 'Content-Type')?.value;
    expect(typeFor('usdz')).toBe('model/vnd.usdz+zip');
    expect(typeFor('glb')).toBe('model/gltf-binary');
    expect(typeFor('wasm')).toBe('application/wasm');
  });
});
