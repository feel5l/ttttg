import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Info, Maximize, Minus, Pause, Play, Plus, RotateCcw, Rotate3D } from 'lucide-react';
import { createBeaver } from '@/simulations/beaver';
import { createRoots } from '@/simulations/roots';
import { createForest } from '@/simulations/forest';
import { createDrought } from '@/simulations/drought';
import { createPollution } from '@/simulations/pollution';
import type { Highlight, SimulationId, SimulationState } from '@/simulations/common';
import './EnvironmentSimulation.css';

const builders = { beaver: createBeaver, roots: createRoots, forest: createForest, drought: createDrought, pollution: createPollution };
const initialState: SimulationState = {
  progress: 0, soilVisible: true, treesVisible: true, shadow: 70,
  factoryVisible: true, waterVisible: true, smokeVisible: false, wasteVisible: false, highlight: 'none',
};
const sceneNames: Record<SimulationId, string> = {
  beaver: 'القندس والسد', roots: 'الجذور والصخرة', forest: 'الغابة وضوء الشمس', drought: 'الجفاف', pollution: 'التلوث',
};
const sceneDescriptions: Record<SimulationId, string> = {
  beaver: 'الأغصان تظهر تدريجيًا، ويرتفع الماء خلف السد تمثيليًا. تتباطأ النقاط رمزيًا عند اكتمال السد؛ ليست محاكاة لحركة الموائع. القندس هنا شكل تخطيطي بسيط.',
  roots: 'أخفِ التربة ثم حرّك مؤشر النمو لترى جذورًا تخطيطية وشقًّا يتسع بين جزأَي الصخرة. المؤشر لا يمثل زمنًا حقيقيًا.',
  forest: 'أخفِ الأشجار الطويلة وقارن الضوء على النباتات القصيرة. الإضاءة والظلال تقريبية وليست قياسًا لكمية الضوء.',
  drought: 'قارن المشهد الأول الثابت بالحالة المتغيّرة. حرّك المؤشر لتلاحظ انخفاض الماء وتغيّر التربة والنباتات؛ المدة غير حقيقية.',
  pollution: 'هذا مثال افتراضي: أظهر الدخان والنفايات أو أخفهما وقارن الماء. ليس كل مصنع يلوّث المياه، والألوان ليست قياسًا للتلوث.',
};

type View = 'reset' | 'top' | 'side' | 'roots' | 'in' | 'out';
type CanvasHandle = { view: (view: View) => void };
interface CanvasProps { id: SimulationId; state: SimulationState; label: string; animate?: boolean; }

const SimulationCanvas = forwardRef<CanvasHandle, CanvasProps>(function SimulationCanvas({ id, state, label, animate: motionEnabled = true }, ref) {
  const container = useRef<HTMLDivElement>(null);
  const latestState = useRef(state);
  latestState.current = state;
  const motion = useRef(motionEnabled);
  motion.current = motionEnabled;
  const viewAction = useRef<(view: View) => void>(() => {});
  const [error, setError] = useState(false);
  useImperativeHandle(ref, () => ({ view: (view) => viewAction.current(view) }), []);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setError(true); return; }
    setError(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    element.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eef4ea');
    const camera = new THREE.PerspectiveCamera(43, 1, .1, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 3;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * .68;
    const defaultTarget = new THREE.Vector3(0, id === 'roots' ? -.1 : .6, 0);
    const setView = (view: View) => {
      if (view === 'in' || view === 'out') {
        const offset = camera.position.clone().sub(controls.target).multiplyScalar(view === 'in' ? .8 : 1.25);
        offset.clampLength(controls.minDistance, controls.maxDistance);
        camera.position.copy(controls.target).add(offset);
      } else {
        controls.target.copy(defaultTarget);
        if (view === 'top') camera.position.set(.01, 16, .1);
        else if (view === 'side') camera.position.set(14, 3.5, .01);
        else if (view === 'roots') { controls.target.set(0, -1, .5); camera.position.set(3, 1, 5); }
        else camera.position.set(9, 7, 12);
      }
      camera.lookAt(controls.target);
      controls.update();
    };
    viewAction.current = setView;
    setView('reset');
    scene.add(new THREE.HemisphereLight('#ffffff', '#7a8d6c', 2));
    const sun = new THREE.DirectionalLight('#fff6de', 2.2);
    sun.position.set(-5, 10, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -8; sun.shadow.camera.right = 8;
    sun.shadow.camera.top = 8; sun.shadow.camera.bottom = -8;
    sun.shadow.bias = -.0003;
    scene.add(sun);
    const contents = builders[id](scene);
    const resize = () => {
      const width = Math.max(1, element.clientWidth);
      const height = Math.max(1, element.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    let frame = 0;
    let previousTime = performance.now();
    let elapsed = 0;
    const animate = (time: number) => {
      if (motion.current) elapsed += Math.min(.1, (time - previousTime) / 1000);
      previousTime = time;
      contents.update(latestState.current, elapsed);
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      viewAction.current = () => {};
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry);
          const list = Array.isArray(object.material) ? object.material : [object.material];
          list.forEach(item => materials.add(item));
        }
      });
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(item => item.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [id]);

  return <div className="simulation-canvas" ref={container} role="img" aria-label={label}>
    {error && <p className="simulation-error" role="status">تعذّر تشغيل المشهد ثلاثي الأبعاد. قد لا يدعم المتصفح WebGL.</p>}
  </div>;
});

export default function EnvironmentSimulation({ id, teacher }: { id: SimulationId; teacher: boolean }) {
  const [state, setState] = useState<SimulationState>({ ...initialState });
  const [playing, setPlaying] = useState(false);
  const [waterMoving, setWaterMoving] = useState(true);
  const canvas = useRef<CanvasHandle>(null);
  const beforeCanvas = useRef<CanvasHandle>(null);
  const set = (patch: Partial<SimulationState>) => setState(current => ({ ...current, ...patch }));
  const setProgress = (value: number) => { set({ progress: value }); };
  const changeView = (view: View) => { canvas.current?.view(view); beforeCanvas.current?.view(view); };

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setState(current => ({ ...current, progress: Math.min(100, current.progress + 1) })), 100);
    return () => window.clearInterval(timer);
  }, [playing]);
  useEffect(() => { if (state.progress >= 100) setPlaying(false); }, [state.progress]);
  const start = () => { if (state.progress >= 100) setProgress(0); setWaterMoving(true); setPlaying(true); };
  const resetProgress = () => { setPlaying(false); setWaterMoving(true); setProgress(0); };
  const setPreset = (polluted: boolean) => set({ factoryVisible: true, waterVisible: true, smokeVisible: polluted, wasteVisible: polluted, highlight: 'none' });
  const highlight = (target: Exclude<Highlight, 'none'>) => set({ highlight: state.highlight === target ? 'none' : target, ...(target === 'factory' ? { factoryVisible: true } : { wasteVisible: true }) });
  const beforeState = { ...state, progress: 0 };
  const hasProgress = id === 'beaver' || id === 'roots' || id === 'drought';

  return <section className="environment-simulation" dir="rtl" aria-label="مشهد تفاعلي لتوضيح الفكرة">
    <div className="simulation-heading">
      <div><span className="simulation-kicker">استكشف الفكرة بالحركة</span><h3>جرّب الفكرة بنفسك</h3></div>
      <span className="simulation-tag"><Rotate3D size={15} /> مشهد تفاعلي</span>
    </div>
    {teacher && <p className="simulation-disclaimer"><Info size={18} /> <span><strong>ملاحظة للمعلم:</strong> هذه أشكال مبسّطة منفصلة عن المجسم أعلاه، وليست قياسًا علميًا أو تمثيلًا لمدة زمنية حقيقية.</span></p>}
    <p className="simulation-description">{sceneDescriptions[id]}</p>
    {id === 'drought' ? <div className="simulation-comparison">
      <div><strong>قبل الجفاف · ثابت</strong><SimulationCanvas ref={beforeCanvas} id={id} state={beforeState} label="مشهد ثابت قبل الجفاف" /></div>
      <div><strong>الحالة المتغيّرة · {Math.round(state.progress)}٪</strong><SimulationCanvas ref={canvas} id={id} state={state} label="مشهد الجفاف حسب المؤشر" /></div>
    </div> : <SimulationCanvas ref={canvas} id={id} state={state} animate={id !== 'beaver' || waterMoving} label={`مشهد تخطيطي تفاعلي: ${sceneNames[id]}`} />}
    <div className="simulation-hint">اسحب للدوران، ومرّر عجلة الفأرة أو باعد بين إصبعيك للتكبير.</div>
    <div className="simulation-camera" aria-label="أدوات تحريك مشهد المحاكاة">
      <button type="button" onClick={() => changeView('in')}><Plus size={17} /> تكبير</button>
      <button type="button" onClick={() => changeView('out')}><Minus size={17} /> تصغير</button>
      <button type="button" onClick={() => changeView('reset')}><Maximize size={16} /> إعادة المنظور</button>
      {id === 'forest' && <><button type="button" onClick={() => changeView('top')}>من الأعلى</button><button type="button" onClick={() => changeView('side')}>من الجانب</button></>}
      {id === 'roots' && <button type="button" onClick={() => changeView('roots')}>تكبير منطقة الجذور</button>}
    </div>
    <div className="simulation-controls">
      {hasProgress && <div className="simulation-slider">
        <label htmlFor={`simulation-progress-${id}`}>{id === 'beaver' ? 'تقدّم بناء السد' : id === 'roots' ? 'مؤشر نمو الجذور' : 'مؤشر تغير الجفاف'} <strong>{Math.round(state.progress)}٪</strong></label>
        <input id={`simulation-progress-${id}`} dir="ltr" type="range" min="0" max="100" step="1" value={state.progress} onChange={event => { setPlaying(false); setProgress(Number(event.target.value)); }} />
        <div className="simulation-range-labels"><span>البداية · ٠٪</span><span>النهاية · ١٠٠٪</span></div>
      </div>}
      {(id === 'beaver' || id === 'drought') && <div className="simulation-actions">
        <button type="button" className="simulation-primary" onClick={playing ? () => { setPlaying(false); setWaterMoving(false); } : start}>{playing ? <Pause size={18} /> : <Play size={18} />} {playing ? 'إيقاف مؤقت' : 'تشغيل'}</button>
        <button type="button" onClick={resetProgress}><RotateCcw size={17} /> إعادة البداية</button>
        <button type="button" onClick={() => { setPlaying(false); setWaterMoving(true); setProgress(0); }}>قبل</button>
        <button type="button" onClick={() => { setPlaying(false); setWaterMoving(true); setProgress(100); }}>بعد</button>
        {id === 'beaver' && <button type="button" aria-pressed={waterMoving} onClick={() => setWaterMoving(!waterMoving)}>{waterMoving ? 'إيقاف حركة الماء' : 'تشغيل حركة الماء'}</button>}
      </div>}
      {id === 'roots' && <div className="simulation-actions">
        <button type="button" className="simulation-primary" aria-pressed={!state.soilVisible} onClick={() => set({ soilVisible: !state.soilVisible })}>{state.soilVisible ? 'إخفاء التربة' : 'إظهار التربة'}</button>
        <button type="button" onClick={() => setProgress(0)}>قبل نمو الجذور</button><button type="button" onClick={() => setProgress(100)}>بعد نمو الجذور</button>
      </div>}
      {id === 'forest' && <>
        <div className="simulation-actions"><button type="button" className="simulation-primary" aria-pressed={state.treesVisible} onClick={() => set({ treesVisible: !state.treesVisible })}>{state.treesVisible ? 'إخفاء الأشجار الطويلة' : 'إظهار الأشجار الطويلة'}</button><span className="simulation-status">{state.treesVisible ? 'ظل توضيحي تحت الأشجار' : 'ضوء توضيحي أكثر على النباتات'}</span></div>
        <div className="simulation-slider"><label htmlFor="simulation-shadow">كثافة الظل التقريبية <strong>{state.shadow}٪</strong></label><input id="simulation-shadow" dir="ltr" type="range" min="0" max="100" value={state.shadow} onChange={event => set({ shadow: Number(event.target.value) })} /><small>يظهر أثر هذا المؤشر عندما تكون الأشجار ظاهرة.</small></div>
      </>}
      {id === 'pollution' && <>
        <div className="simulation-actions"><button type="button" className="simulation-primary" onClick={() => setPreset(false)}>بيئة نظيفة</button><button type="button" onClick={() => setPreset(true)}>بيئة ملوّثة</button><button type="button" onClick={() => set({ ...initialState })}><RotateCcw size={17} /> إعادة الضبط</button></div>
        <div className="simulation-toggles" aria-label="إظهار عناصر المشهد أو إخفاؤها">
          {([['factoryVisible', 'المصنع'], ['waterVisible', 'الماء'], ['smokeVisible', 'الدخان'], ['wasteVisible', 'النفايات']] as const).map(([key, text]) => <button type="button" key={key} className={state[key] ? 'active' : ''} aria-pressed={state[key]} onClick={() => set({ [key]: !state[key], ...(key === 'factoryVisible' && state[key] && state.highlight === 'factory' ? { highlight: 'none' as Highlight } : {}), ...(key === 'wasteVisible' && state[key] && state.highlight === 'waste' ? { highlight: 'none' as Highlight } : {}) })}>{state[key] ? 'إخفاء' : 'إظهار'} {text}</button>)}
        </div>
        <div className="simulation-actions simulation-highlight"><span>إبراز عنصر:</span><button type="button" aria-pressed={state.highlight === 'factory'} onClick={() => highlight('factory')}>المصنع</button><button type="button" aria-pressed={state.highlight === 'waste'} onClick={() => highlight('waste')}>النفايات</button></div>
      </>}
    </div>
  </section>;
}
