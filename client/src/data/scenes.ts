import type { ModelId } from './lessons';

// إعدادات المشهد البصري لكل نموذج (المرحلة الثالثة).
// - الإضاءة موحدة في الصفحة: environment-image="neutral" المدمجة في model-viewer
//   (لا ملف خارجي، ولا اختلاف في الإضاءة بين نموذج وآخر).
// - السماء المسقطة (skybox) للمشاهد الخارجية المفتوحة فقط؛ لا تناسب المقاطع
//   والمجسمات المقطوعة. الصورة محلية 1024×512 (ضمن حد environment-image).
// - التوهج (selective bloom) لنماذج الصهارة والطاقة الحرارية.

export interface SceneSettings {
  skybox?: { src: string; height: string };
  glow: boolean;
}

export const SKYBOX_MAX = { width: 1024, height: 512 };

const desert = { src: '/environments/desert-sky.jpg', height: '1.5m' };

const outdoorDesert: ModelId[] = ['camel', 'lizard', 'leopard', 'arabian-oryx'];
const glowing: ModelId[] = ['volcano', 'lava', 'magma', 'g5-volcano', 'g5-lava', 'g5-magma', 'geothermal-plant'];

export function sceneFor(id: ModelId): SceneSettings {
  return {
    ...(outdoorDesert.includes(id) ? { skybox: desert } : {}),
    glow: glowing.includes(id),
  };
}

export const sceneModelIds = { outdoorDesert, glowing };
