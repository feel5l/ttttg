import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { lessons } from '@/data/lessons';
import {
  buildUpStage, damStates, fossilStage, labFor, labModelIds, predictPrompts, RELEASE_AT, soilSamples, weatheringStations, wetColor,
} from './causeEffect';

const ids = new Set(lessons.flatMap(lesson => lesson.models).map(model => model.id));
const src = (file: string) => readFileSync(path.resolve(import.meta.dirname, '..', file), 'utf8');

describe('cause-and-effect labs', () => {
  it('only reference shown models and cover the requested lessons', () => {
    for (const list of Object.values(labModelIds)) for (const id of list) expect(ids.has(id), id).toBe(true);
    expect(labFor('earthquake')).toBe('quake');
    expect(labFor('g5-volcano')).toBe('volcano');
    expect(labFor('water-erosion')).toBe('weathering');
    expect(labFor('sand-vs-clay-texture')).toBe('soil-water');
    expect(labFor('beaver-dam-across')).toBe('beaver-dam');
    for (const id of ['fossil-fuel-layers', 'solar-wind-power', 'hydroelectric-dam', 'geothermal-plant', 'biomass-energy'] as const) expect(labFor(id)).toBe('energy-time');
    expect(labFor('camel')).toBeNull();
  });

  it('builds stress until a sudden release', () => {
    expect(buildUpStage('quake', 0).phase).toBe('calm');
    expect(buildUpStage('quake', RELEASE_AT - 1).phase).toBe('building');
    expect(buildUpStage('quake', RELEASE_AT).phase).toBe('released');
    expect(buildUpStage('volcano', 100).text).toContain('لابة');
    expect(buildUpStage('landslide', 100).text).toContain('الجاذبية');
  });

  it('orders weathering stations as break → move → deposit', () => {
    expect(weatheringStations.map(s => s.id)).toEqual(['break', 'move', 'drop']);
    for (const station of weatheringStations) for (const id of station.models) expect(ids.has(id), id).toBe(true);
  });

  it('lets water through sand fastest and clay slowest, and darkens wet soil', () => {
    const t = Object.fromEntries(soilSamples.map(s => [s.id, s.seconds]));
    expect(t.sand).toBeLessThan(t.loam);
    expect(t.loam).toBeLessThan(t.clay);
    expect(wetColor([1, 0.5, 0.2, 1], 1)[0]).toBeLessThan(1);
    expect(wetColor([1, 0.5, 0.2, 1], 0)).toEqual([1, 0.5, 0.2, 1]);
  });

  it('raises the pond behind the dam and floods downstream when it collapses', () => {
    const [before, after, collapse] = damStates;
    expect(after.upstream).toBeGreaterThan(before.upstream);
    expect(after.downstream).toBeLessThan(before.downstream);
    expect(collapse.downstream).toBeGreaterThan(after.downstream);
    const spots = lessons.flatMap(l => l.models).find(m => m.id === 'beaver-dam-across')!.hotspots!.map(h => h.id);
    for (const state of damStates) if (state.spot) expect(spots).toContain(state.spot);
  });

  it('forms fossil fuels only after millions of years', () => {
    expect(fossilStage(0).title).toBe('كائنات حية');
    expect(fossilStage(100).text).toContain('فحم');
  });

  it('has an Arabic prediction prompt for every lab', () => {
    for (const prompt of Object.values(predictPrompts)) expect(prompt).toMatch(/[؀-ۿ]+.*؟$/);
  });

  it('wires the lab to currentTime/variantName when a model provides them, and hides results in predict mode', () => {
    const lab = src('components/CauseEffectLab.tsx');
    expect(lab).toContain('element.currentTime =');
    expect(lab).toContain('element.variantName =');
    expect(lab).toContain('hideResults');
    const viewer = src('components/ScienceViewer.tsx');
    expect(viewer).toContain('hideResults={predict}');
    expect(viewer).toContain('disabled={predict}');
    expect(viewer).toContain('layout.current?.requestFullscreen()');
  });
});
