import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { lessons } from './lessons';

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
