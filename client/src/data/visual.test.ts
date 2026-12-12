import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { lessons } from './lessons';
import { SKYBOX_MAX, sceneFor, sceneModelIds } from './scenes';

// Phase 3: lighting, sky, posters and the optional post-processing chain.
const root = path.resolve(import.meta.dirname, '../..');
const publicDir = path.join(root, 'public');
const viewerSource = readFileSync(path.join(root, 'src/components/ScienceViewer.tsx'), 'utf8');
const models = lessons.flatMap(lesson => lesson.models).filter(model => model.assetType !== 'visual');
const allIds = new Set(lessons.flatMap(lesson => lesson.models).map(model => model.id));

describe('scene settings', () => {
  it('only points at models that exist', () => {
    for (const id of [...sceneModelIds.outdoorDesert, ...sceneModelIds.glowing]) expect(allIds.has(id), id).toBe(true);
  });

  it('keeps every skybox local and within 1024×512', async () => {
    for (const id of sceneModelIds.outdoorDesert) {
      const sky = sceneFor(id).skybox;
      expect(sky?.src).toMatch(/^\/environments\//);
      const file = path.join(publicDir, sky!.src);
      expect(existsSync(file)).toBe(true);
      const meta = await sharp(file).metadata();
      expect(meta.width).toBeLessThanOrEqual(SKYBOX_MAX.width);
      expect(meta.height).toBeLessThanOrEqual(SKYBOX_MAX.height);
    }
  });

  it('does not put a sky around cut-away sections and cubes', () => {
    for (const id of ['soil-horizons-cube', 'sand-vs-clay-texture', 'fossil-fuel-layers', 'magma'] as const) {
      expect(sceneFor(id).skybox).toBeUndefined();
    }
  });
});

describe('viewer visuals', () => {
  it('gives every 3D model a local poster image', () => {
    expect(viewerSource).toMatch(/poster: model\.previewSrc \?\? `\/previews\/\$\{model\.id\}\.png`/);
    for (const model of models) {
      const poster = (model.previewSrc ?? `/previews/${model.id}.png`).replace(/^\//, '');
      expect(existsSync(path.join(publicDir, poster)), poster).toBe(true);
    }
  });

  it('uses PBR Neutral tone mapping, exposure 1 and one neutral environment for the page', () => {
    expect(viewerSource).toContain("'tone-mapping': 'neutral'");
    expect(viewerSource).toContain("exposure: '1'");
    expect(viewerSource).toContain("'environment-image': 'neutral'");
    expect(viewerSource).not.toMatch(/environment-image':\s*'https?:/);
  });

  it('loads model-viewer-effects lazily, only for the high quality mode', () => {
    expect(viewerSource).not.toMatch(/^import .*model-viewer-effects/m);
    expect(viewerSource).toContain("import('@google/model-viewer-effects')");
    expect(viewerSource).toMatch(/highQuality && effectsReady \? createElement\('effect-composer'/);
  });

  it('keeps SMAA and color grading at the end of the effect chain', () => {
    const order = ['ssao-effect', 'selective-bloom-effect', 'outline-effect', 'smaa-effect', 'color-grade-effect']
      .map(name => viewerSource.indexOf(`'${name}'`));
    expect(order.every(index => index > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});

describe('hotspot tour', () => {
  it('aims the camera at the hotspot from the side its surface faces', async () => {
    const { spotCamera } = await import('../lib/hotspotCamera');
    const front = spotCamera({ id: 'a', label: 'أ', position: '0.1 0.2 0.3', normal: '0 0 1' });
    expect(front.target).toBe('0.1m 0.2m 0.3m');
    expect(front.orbit).toBe('0.0deg 90.0deg 70%');
    // A normal pointing straight up or down is clamped so the camera never goes under the ground.
    expect(spotCamera({ id: 'b', label: 'ب', position: '0 0 0', normal: '0 1 0' }).orbit).toMatch(/ 25\.0deg /);
    expect(spotCamera({ id: 'c', label: 'ج', position: '0 0 0', normal: '0 -1 0' }).orbit).toMatch(/ 100\.0deg /);
  });

  it('has an Arabic teaching sentence for every hotspot of the new models', () => {
    const ids = ['fossil-fuel-layers', 'solar-wind-power', 'hydroelectric-dam', 'geothermal-plant', 'biomass-energy',
      'sand-vs-clay-texture', 'soil-horizons-cube', 'beaver-dam-across', 'arabian-oryx'];
    for (const model of models.filter(m => ids.includes(m.id))) {
      for (const spot of model.hotspots ?? []) expect(spot.detail, `${model.id}/${spot.id}`).toMatch(/[؀-ۿ]{3}/);
    }
  });

  it('makes hotspots clickable buttons with prev/next controls', () => {
    expect(viewerSource).toContain("createElement('button', {\n    key: spot.id, slot: `hotspot-${spot.id}`");
    expect(viewerSource).toContain('aria-label="الجزء التالي"');
    expect(viewerSource).toContain('aria-label="الجزء السابق"');
  });
});
