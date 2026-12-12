import type { ModelId } from '@/data/lessons';

// مختبرات «السبب والنتيجة» (المرحلة الرابعة).
// النماذج الحالية لا تحتوي حركات (animations) ولا متغيرات مواد (KHR_materials_variants)،
// لذلك يربط المختبر المؤشر بـ currentTime / variantName إن وُجدت في النموذج مستقبلًا،
// وإلا يكتفي بتغيير المواد والكاميرا وبمخطط ثنائي الأبعاد مبسّط. الأزمنة والنسب تمثيلية
// للمقارنة فقط وليست قياسات حقيقية.

export type LabKind = 'quake' | 'volcano' | 'landslide' | 'weathering' | 'soil-water' | 'beaver-dam' | 'energy-time';

const labs: Record<LabKind, ModelId[]> = {
  quake: ['earthquake', 'earth-changes-summary', 'g5-earth-summary'],
  volcano: ['volcano', 'magma', 'lava', 'g5-volcano', 'g5-magma', 'g5-lava'],
  landslide: ['landslide', 'g5-landslide'],
  weathering: ['ice-weathering', 'root-weathering', 'water-erosion', 'wind-erosion', 'deposition', 'weathering-summary',
    'g5-ice-weather', 'g5-root-weather', 'g5-water-erosion', 'g5-wind-erosion', 'g5-deposition', 'g5-weather-summary'],
  'soil-water': ['sand-vs-clay-texture', 'sandy-soil', 'agricultural-soil', 'soil-horizons-cube'],
  'beaver-dam': ['beaver-dam-across'],
  'energy-time': ['fossil-fuel-layers', 'solar-wind-power', 'hydroelectric-dam', 'geothermal-plant', 'biomass-energy'],
};

export function labFor(id: ModelId): LabKind | null {
  for (const [kind, ids] of Object.entries(labs) as [LabKind, ModelId[]][]) if (ids.includes(id)) return kind;
  return null;
}
export const labModelIds = labs;

/** Prediction question shown in teacher mode before students try the lab. */
export const predictPrompts: Record<LabKind, string> = {
  quake: 'ماذا سيحدث للصخور إذا استمر الضغط عليها حتى تعجز عن التحمّل؟',
  volcano: 'ماذا تتوقعون أن يحدث عندما يزداد ضغط الصهارة تحت سطح الأرض؟',
  landslide: 'هل يزيد المطر الغزير خطر الانهيار الأرضي على المنحدر أم يقلله؟ لماذا؟',
  weathering: 'رتّبوا: ماذا يحدث أولًا للصخرة، وإلى أين تذهب قطعها الصغيرة؟',
  'soil-water': 'إذا سكبنا الكمية نفسها من الماء على الرمل والطين والطفلية، في أيّها يتسرب الماء أسرع؟',
  'beaver-dam': 'ماذا يحدث لمنسوب الماء قبل السد وبعده؟ وماذا يحدث إذا انهار السد؟',
  'energy-time': 'لماذا نسمّي النفط والفحم مصادر غير متجددة، مع أنها تكوّنت بطريقة طبيعية؟',
};

// ---------- التغيرات الفجائية: مؤشر زمني يراكم الإجهاد حتى الانزلاق أو الثوران ----------

export const RELEASE_AT = 80;

export interface BuildUpStage { phase: 'calm' | 'building' | 'released'; title: string; text: string; }

export function buildUpStage(kind: 'quake' | 'volcano' | 'landslide', value: number): BuildUpStage {
  const released = value >= RELEASE_AT;
  if (kind === 'quake') {
    if (released) return { phase: 'released', title: 'انزلاق مفاجئ: زلزال', text: 'لم تعد الصخور تتحمل الإجهاد، فانزلقت فجأة على طول الصدع، وانطلقت الطاقة المخزنة على شكل اهتزاز.' };
    if (value > 20) return { phase: 'building', title: 'تراكم الإجهاد', text: 'تتحرك الصفائح ببطء، لكن الصخور على جانبي الصدع عالقة، فيتراكم الإجهاد فيها دون أن نلاحظ شيئًا.' };
    return { phase: 'calm', title: 'هدوء ظاهري', text: 'سطح الأرض هادئ، والصفائح تتحرك ببطء شديد لا نشعر به.' };
  }
  if (kind === 'volcano') {
    if (released) return { phase: 'released', title: 'ثوران', text: 'تغلب ضغط الصهارة والغازات على الصخور فوقها، فخرجت من الفوهة؛ وبعد خروجها إلى السطح نسمّيها لابة.' };
    if (value > 20) return { phase: 'building', title: 'ارتفاع ضغط الصهارة', text: 'تتجمع الصهارة والغازات تحت السطح، فيزداد الضغط على الصخور فوقها.' };
    return { phase: 'calm', title: 'صهارة تحت السطح', text: 'الصهارة صخور منصهرة تحت سطح الأرض، ولم تخرج بعد.' };
  }
  if (released) return { phase: 'released', title: 'انهيار أرضي', text: 'صارت التربة المشبعة بالماء أثقل وأقل تماسكًا، فتحركت مع الصخور بسرعة إلى أسفل المنحدر بفعل الجاذبية.' };
  if (value > 20) return { phase: 'building', title: 'تشبّع التربة بالماء', text: 'يتسرب ماء المطر إلى التربة، فيزداد وزنها ويقل تماسك حبيباتها.' };
  return { phase: 'calm', title: 'منحدر مستقر', text: 'التربة جافة نسبيًا ومتماسكة على المنحدر.' };
}

export const buildUpLabels: Record<'quake' | 'volcano' | 'landslide', { slider: string; meter: string }> = {
  quake: { slider: 'مرور الزمن', meter: 'الإجهاد في الصخور' },
  volcano: { slider: 'مرور الزمن', meter: 'ضغط الصهارة' },
  landslide: { slider: 'كمية المطر', meter: 'تشبّع التربة بالماء' },
};

// ---------- التجوية والتعرية: ثلاث محطات ----------

export interface Station { id: 'break' | 'move' | 'drop'; title: string; text: string; models: ModelId[]; }

export const weatheringStations: Station[] = [
  { id: 'break', title: 'تفتت (تجوية)', text: 'تتفتت الصخور إلى قطع أصغر، مثلًا بتجمد الماء في شقوقها أو بنمو جذور النباتات فيها.',
    models: ['ice-weathering', 'root-weathering', 'g5-ice-weather', 'g5-root-weather'] },
  { id: 'move', title: 'نقل (تعرية)', text: 'تنقل المياه الجارية والرياح القطع الصغيرة من مكانها إلى مكان آخر.',
    models: ['water-erosion', 'wind-erosion', 'g5-water-erosion', 'g5-wind-erosion'] },
  { id: 'drop', title: 'ترسيب', text: 'عندما تبطؤ المياه أو الرياح تُلقي ما تحمله من قطع، فتتراكم في مكان جديد.',
    models: ['deposition', 'g5-deposition'] },
];

// ---------- قوام التربة والماء ----------

export interface SoilSample { id: 'sand' | 'loam' | 'clay'; name: string; seconds: number; result: string; }

/** Relative infiltration demo: sand fastest, loam in between, clay slowest (illustrative durations). */
export const soilSamples: SoilSample[] = [
  { id: 'sand', name: 'رمل', seconds: 2, result: 'يتسرب الماء بسرعة؛ الفراغات بين الحبيبات الكبيرة واسعة.' },
  { id: 'loam', name: 'طفلية', seconds: 5, result: 'سرعة متوسطة؛ خليط من حبيبات مختلفة الحجم يحتفظ بجزء من الماء.' },
  { id: 'clay', name: 'طين', seconds: 10, result: 'يتسرب الماء ببطء، وقد يتجمع فوق السطح؛ الحبيبات الدقيقة متلاصقة.' },
];

/** Wet soil looks darker: multiply the base colour while the sample is wet. */
export function wetColor(rgba: readonly number[], wetness: number): [number, number, number, number] {
  const k = 1 - 0.4 * Math.max(0, Math.min(1, wetness));
  return [rgba[0] * k, rgba[1] * k, rgba[2] * k, rgba[3] ?? 1];
}

// ---------- سد القندس ----------

export interface DamState { id: 'before' | 'after' | 'collapse'; title: string; text: string; upstream: number; downstream: number; spot?: string; }

/** Water levels are relative (0–1) for the diagram only. */
export const damStates: DamState[] = [
  { id: 'before', title: 'قبل السد', text: 'يجري الماء في الجدول بمنسوب متقارب قبل المكان وبعده.', upstream: 0.35, downstream: 0.35, spot: 'stream' },
  { id: 'after', title: 'بعد السد', text: 'يحجز السد الماء فترتفع بركة خلفه، ويصبح المجرى بعده ضحلًا. تتغير البيئة: تغمر البركة الأرض المجاورة وتظهر فيها كائنات تحب الماء الهادئ.', upstream: 0.8, downstream: 0.15, spot: 'pond' },
  { id: 'collapse', title: 'انهيار السد', text: 'ينطلق الماء المحجوز دفعة واحدة، فيفيض المجرى بعد السد وقد يغمر ما حوله، ثم ينخفض منسوب البركة.', upstream: 0.25, downstream: 0.9, spot: 'dam' },
];

// ---------- الطاقة: ملايين السنين ----------

export interface FossilStage { at: number; title: string; text: string; }

/** Slider in millions of years. Stages are qualitative; real durations vary widely. */
export const fossilStages: FossilStage[] = [
  { at: 0, title: 'كائنات حية', text: 'نباتات المستنقعات وكائنات بحرية دقيقة تعيش وتموت.' },
  { at: 1, title: 'دفن تحت الرواسب', text: 'تُدفن البقايا تحت طبقات من الطين والرمل قبل أن تتحلل تمامًا.' },
  { at: 10, title: 'ضغط وحرارة', text: 'تتراكم طبقات فوقها، فيزداد الضغط والحرارة وتتغير البقايا ببطء.' },
  { at: 50, title: 'تكوّن الوقود الأحفوري', text: 'بعد ملايين السنين تتحول بقايا النباتات إلى فحم، وبقايا الكائنات البحرية إلى نفط وغاز.' },
];
export const FOSSIL_MAX = 100;

export function fossilStage(millions: number): FossilStage {
  return [...fossilStages].reverse().find(stage => millions >= stage.at) ?? fossilStages[0];
}

export const renewables: { name: string; renews: string }[] = [
  { name: 'الشمس', renews: 'تشرق كل يوم' },
  { name: 'الرياح', renews: 'تهب باستمرار تقريبًا' },
  { name: 'الماء الجاري', renews: 'تجدده دورة الماء خلال أيام إلى أشهر' },
  { name: 'حرارة باطن الأرض', renews: 'مستمرة' },
  { name: 'الكتلة الحيوية', renews: 'تنمو النباتات من جديد خلال أشهر إلى سنوات' },
];
