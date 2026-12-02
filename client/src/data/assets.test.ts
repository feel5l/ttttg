import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { lessons } from './lessons';

// Classroom networks are slow: keep every GLB small enough to load quickly.
const MAX_GLB_BYTES = 3 * 1024 * 1024;
const publicDir = path.resolve(import.meta.dirname, '../../public');
const models = lessons.flatMap(lesson => lesson.models);

describe.each(models)('$id', model => {
  it('has GLB, USDZ and preview files', () => {
    for (const file of [`models/${model.id}.glb`, `models/${model.id}.usdz`, `previews/${model.id}.png`]) {
      expect(existsSync(path.join(publicDir, file)), file).toBe(true);
    }
  });
  it('keeps the GLB at or under 3 MB', () => {
    expect(statSync(path.join(publicDir, `models/${model.id}.glb`)).size).toBeLessThanOrEqual(MAX_GLB_BYTES);
  });
  it('has Arabic name, question and answer', () => {
    for (const text of [model.name, model.question, model.answer]) expect(text).toMatch(/[؀-ۿ]/);
  });
});
