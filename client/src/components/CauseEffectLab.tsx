import { useEffect, useRef, useState } from 'react';
import type { ModelViewerElement } from '@google/model-viewer';
import { Droplets, FlaskConical, Pause, Play, RotateCcw } from 'lucide-react';
import type { ModelId } from '@/data/lessons';
import {
  buildUpLabels, buildUpStage, damStates, FOSSIL_MAX, fossilStage, labFor, RELEASE_AT, renewables,
  soilSamples, weatheringStations, wetColor, type DamState,
} from '@/simulations/causeEffect';

interface Props {
  modelId: ModelId;
  viewer: () => ModelViewerElement | null;
  loaded: boolean;
  /** «توقّع قبل أن تختبر»: controls stay usable, results stay hidden until the teacher reveals them. */
  hideResults: boolean;
  focusSpot: (spotId: string) => void;
  lessonModels: { id: ModelId; name: string }[];
  selectModel?: (id: ModelId) => void;
}

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const hidden = <p className="lab-hidden">النتيجة مخفية: سجّلوا توقعكم أولًا ثم اطلبوا من المعلم كشفها.</p>;

/** If a model ever ships an animation, the slider scrubs it through currentTime. */
function scrub(element: ModelViewerElement | null, fraction: number) {
  if (!element || !element.availableAnimations?.length) return;
  if (!element.animationName) element.animationName = element.availableAnimations[0];
  element.pause();
  element.currentTime = fraction * (element.duration || 0);
}

/** Untextured red/orange materials (magma, lava) glow with the given strength. */
function setGlow(element: ModelViewerElement | null, strength: number) {
  for (const material of element?.model?.materials ?? []) {
    const pbr = material.pbrMetallicRoughness;
    if (pbr.baseColorTexture?.texture) continue;
    const [r, g, b] = pbr.baseColorFactor;
    if (r > 0.55 && g < 0.5 && b < 0.3) material.setEmissiveFactor([r * strength, g * 0.35 * strength, b * 0.1 * strength]);
  }
}

/** A short horizontal shake of the camera (skipped when the user prefers reduced motion). */
function shake(element: ModelViewerElement | null) {
  if (!element || reducedMotion()) return;
  const orbit = element.getCameraOrbit();
  const start = performance.now();
  const step = (now: number) => {
    const t = (now - start) / 700;
    const offset = t < 1 ? Math.sin(t * 40) * (1 - t) * 0.05 : 0;
    element.cameraOrbit = `${orbit.theta + offset}rad ${orbit.phi}rad ${orbit.radius}m`;
    element.jumpCameraToGoal();
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function BuildUpLab({ kind, viewer, loaded, hideResults }: { kind: 'quake' | 'volcano' | 'landslide' } & Pick<Props, 'viewer' | 'loaded' | 'hideResults'>) {
  const [value, setValue] = useState(0);
  const [playing, setPlaying] = useState(false);
  const released = useRef(false);
  const labels = buildUpLabels[kind];
  const stage = buildUpStage(kind, value);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setValue(v => { if (v >= 100) { setPlaying(false); return 100; } return v + 2; }), 120);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (!loaded) return;
    const element = viewer();
    scrub(element, value / 100);
    if (kind === 'volcano') setGlow(element, Math.min(1, value / RELEASE_AT));
    const now = value >= RELEASE_AT;
    if (now && !released.current && kind !== 'volcano') shake(element);
    released.current = now;
  }, [value, loaded, kind, viewer]);
  useEffect(() => () => { if (kind === 'volcano') setGlow(viewer(), 0); }, [kind, viewer]);

  const meter = stage.phase === 'released' ? 0.1 : Math.min(1, value / RELEASE_AT);
  return <>
    <label className="lab-slider"><span>{labels.slider}</span>
      <input type="range" min={0} max={100} value={value} disabled={!loaded} onChange={event => { setPlaying(false); setValue(Number(event.target.value)); }} aria-valuetext={`${value}%`} />
    </label>
    <div className="lab-buttons">
      <button disabled={!loaded} onClick={() => { if (value >= 100) setValue(0); setPlaying(!playing); }}>{playing ? <Pause size={15} /> : <Play size={15} />} {playing ? 'إيقاف' : 'تشغيل الزمن'}</button>
      <button disabled={!loaded} onClick={() => { setPlaying(false); setValue(0); }}><RotateCcw size={15} /> من البداية</button>
    </div>
    <div className="lab-meter" aria-label={labels.meter}><span>{labels.meter}</span><div><i style={{ width: `${hideResults && stage.phase === 'released' ? 100 : meter * 100}%` }} className={stage.phase === 'released' && !hideResults ? 'released' : ''} /></div></div>
    {hideResults && stage.phase !== 'calm' ? hidden : <div className={`lab-result phase-${stage.phase}`} role="status"><strong>{stage.title}</strong><p>{stage.text}</p></div>}
  </>;
}

function WeatheringLab({ modelId, lessonModels, selectModel, hideResults }: Pick<Props, 'modelId' | 'lessonModels' | 'selectModel' | 'hideResults'>) {
  const current = weatheringStations.findIndex(station => station.models.includes(modelId));
  const [active, setActive] = useState(Math.max(0, current));
  const station = weatheringStations[active];
  const related = lessonModels.filter(entry => station.models.includes(entry.id) && entry.id !== modelId);
  return <>
    <ol className="lab-stations">
      {weatheringStations.map((item, index) => <li key={item.id}><button className={index === active ? 'active' : ''} aria-pressed={index === active} onClick={() => setActive(index)}><b>{index + 1}</b> {item.title}</button></li>)}
    </ol>
    {hideResults && active !== current ? hidden : <div className="lab-result" role="status"><strong>{station.title}</strong><p>{station.text}</p></div>}
    {selectModel && related.length > 0 && <div className="lab-buttons">{related.map(entry => <button key={entry.id} onClick={() => selectModel(entry.id)}>افتح نموذج «{entry.name}» ↗</button>)}</div>}
  </>;
}

function SoilWaterLab({ modelId, viewer, loaded, hideResults }: Pick<Props, 'modelId' | 'viewer' | 'loaded' | 'hideResults'>) {
  const [poured, setPoured] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const original = useRef<Map<unknown, number[]>>(new Map());

  const applyWet = (wetness: number) => {
    const element = viewer();
    if (!element?.model) return;
    if (element.availableVariants?.includes('wet')) { element.variantName = wetness > 0 ? 'wet' : null; return; }
    for (const material of element.model.materials) {
      const pbr = material.pbrMetallicRoughness;
      if (!original.current.has(material)) original.current.set(material, [...pbr.baseColorFactor]);
      pbr.setBaseColorFactor(wetColor(original.current.get(material)!, wetness));
    }
  };
  useEffect(() => () => applyWet(0), []); // eslint-disable-line react-hooks/exhaustive-deps

  const pour = () => {
    setDone([]);
    setPoured(value => value + 1);
    if (modelId === 'sand-vs-clay-texture' || modelId === 'sandy-soil' || modelId === 'agricultural-soil' || modelId === 'soil-horizons-cube') applyWet(1);
    for (const sample of soilSamples) window.setTimeout(() => setDone(list => [...list, sample.id]), sample.seconds * 1000);
  };
  const reset = () => { setPoured(0); setDone([]); applyWet(0); };

  return <>
    <div className="lab-buttons">
      <button disabled={!loaded} onClick={pour}><Droplets size={15} /> اسكب الماء</button>
      <button disabled={!poured} onClick={reset}><RotateCcw size={15} /> تجفيف وإعادة</button>
    </div>
    <div className="soil-columns">
      {soilSamples.map(sample => <div key={`${sample.id}-${poured}`} className={`soil-column soil-${sample.id}`}>
        <div className="soil-tube"><i className={poured ? 'flowing' : ''} style={{ transitionDuration: `${sample.seconds}s` }} /></div>
        <strong>{sample.name}</strong>
        {poured > 0 && (hideResults ? <small>…</small> : <small>{done.includes(sample.id) ? `✓ ${sample.result}` : 'يتسرب الماء…'}</small>)}
      </div>)}
    </div>
    {hideResults && poured > 0 && hidden}
    <p className="lab-note">التربة المبللة تبدو أغمق من الجافة. الأزمنة هنا تمثيلية للمقارنة فقط.</p>
  </>;
}

function DamDiagram({ state }: { state: DamState }) {
  const up = 90 - state.upstream * 60;
  const down = 90 - state.downstream * 60;
  return <svg className="dam-diagram" viewBox="0 0 300 100" role="img" aria-label={`مخطط ${state.title}`}>
    <rect x="0" y="90" width="300" height="10" fill="#8a6a45" />
    <rect x="0" y={up} width="140" height={90 - up} fill="#4a9bd1" style={{ transition: 'all .8s' }} />
    <rect x="160" y={down} width="140" height={90 - down} fill="#4a9bd1" style={{ transition: 'all .8s' }} />
    {state.id === 'before' && <rect x="140" y={up} width="20" height={90 - up} fill="#4a9bd1" />}
    {state.id === 'after' && <polygon points="140,90 145,30 155,30 160,90" fill="#6b4a2b" />}
    {state.id === 'collapse' && <><polygon points="140,90 143,72 148,78 140,90" fill="#6b4a2b" /><polygon points="160,90 156,70 152,80 160,90" fill="#6b4a2b" /><rect x="140" y={Math.min(up, down)} width="20" height={90 - Math.min(up, down)} fill="#4a9bd1" opacity=".8" /></>}
    <text x="70" y="20" textAnchor="middle" fontSize="11" fill="#1f3a31">قبل السد</text>
    <text x="230" y="20" textAnchor="middle" fontSize="11" fill="#1f3a31">بعد السد</text>
  </svg>;
}

function BeaverDamLab({ focusSpot, hideResults }: Pick<Props, 'focusSpot' | 'hideResults'>) {
  const [index, setIndex] = useState(0);
  const state = damStates[index];
  return <>
    <div className="lab-buttons" role="group" aria-label="حالة السد">
      {damStates.map((item, i) => <button key={item.id} className={i === index ? 'active' : ''} aria-pressed={i === index} onClick={() => { setIndex(i); if (item.spot) focusSpot(item.spot); }}>{item.title}</button>)}
    </div>
    {hideResults && index > 0 ? hidden : <><DamDiagram state={state} /><div className="lab-result" role="status"><strong>{state.title}</strong><p>{state.text}</p></div></>}
  </>;
}

function EnergyTimeLab({ hideResults }: Pick<Props, 'hideResults'>) {
  const [millions, setMillions] = useState(0);
  const stage = fossilStage(millions);
  return <>
    <label className="lab-slider"><span>ملايين السنين</span>
      <input type="range" min={0} max={FOSSIL_MAX} value={millions} onChange={event => setMillions(Number(event.target.value))} aria-valuetext={`${millions} مليون سنة`} />
      <output>{millions === 0 ? 'الآن' : `${millions} مليون سنة`}</output>
    </label>
    {hideResults && millions > 0 ? hidden : <div className="lab-result" role="status"><strong>الوقود الأحفوري: {stage.title}</strong><p>{stage.text}</p></div>}
    {!hideResults && <div className="energy-compare">
      <p><strong>المقارنة:</strong> ما نستهلكه من الوقود الأحفوري في سنوات قليلة احتاج ملايين السنين ليتكوّن، فلا يتجدد في عمر الإنسان؛ لذلك هو مصدر غير متجدد.</p>
      <ul>{renewables.map(item => <li key={item.name}><b>{item.name}</b>: {item.renews}</li>)}</ul>
    </div>}
    <p className="lab-note">المراحل وصفية؛ المدد الحقيقية تختلف كثيرًا من مكان إلى آخر.</p>
  </>;
}

export default function CauseEffectLab(props: Props) {
  const kind = labFor(props.modelId);
  if (!kind) return null;
  const title = {
    quake: 'السبب والنتيجة: من الإجهاد إلى الزلزال', volcano: 'السبب والنتيجة: ضغط الصهارة', landslide: 'السبب والنتيجة: المطر والمنحدر',
    weathering: 'محطات التجوية والتعرية', 'soil-water': 'تجربة: اسكب الماء', 'beaver-dam': 'السبب والنتيجة: سد القندس', 'energy-time': 'الزمن والطاقة',
  }[kind];
  return <section className="cause-lab" aria-label={title}>
    <h4><FlaskConical size={17} /> {title}</h4>
    {(kind === 'quake' || kind === 'volcano' || kind === 'landslide') && <BuildUpLab key={props.modelId} kind={kind} {...props} />}
    {kind === 'weathering' && <WeatheringLab key={props.modelId} {...props} />}
    {kind === 'soil-water' && <SoilWaterLab key={props.modelId} {...props} />}
    {kind === 'beaver-dam' && <BeaverDamLab {...props} />}
    {kind === 'energy-time' && <EnergyTimeLab {...props} />}
  </section>;
}
