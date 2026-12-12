// Must stay the first import: it sets the local decoder paths before model-viewer loads.
import { DRACO_DECODER_LOCATION, KTX2_TRANSCODER_LOCATION } from '@/lib/modelViewerConfig';
import { ModelViewerElement } from '@google/model-viewer';
import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, Check, Lightbulb, Monitor, ChevronLeft, ChevronRight, Copy, Expand, Eye, Gauge, HelpCircle, Info, Maximize2, Minus, Move3D, Plus, RotateCcw, RotateCw, Sparkles, X } from 'lucide-react';
import type { ModelId, ScienceModel } from '@/data/lessons';
import CauseEffectLab from '@/components/CauseEffectLab';
import { labFor, predictPrompts } from '@/simulations/causeEffect';
import { spotCamera } from '@/lib/hotspotCamera';
import { sceneFor } from '@/data/scenes';
import { useVisualQuality } from '@/hooks/useVisualQuality';

type LoadState = 'loading' | 'loaded' | 'error';

// Also set on the class for elements created before any constructor re-reads the global config.
ModelViewerElement.dracoDecoderLocation = DRACO_DECODER_LOCATION;
ModelViewerElement.ktx2TranscoderLocation = KTX2_TRANSCODER_LOCATION;

// Quick Look only opens from the top-level page: inside an iframe Safari ignores rel="ar".
const inIframe = typeof window !== 'undefined' && window.self !== window.top;

// iPhone/iPad AR (Quick Look) cannot show page elements, but it can show a small
// custom HTML banner. The banner page only renders the two text values it gets.
function quickLookSrc(model: ScienceModel) {
  const banner = new URL('/ar-banner.html', window.location.origin);
  banner.searchParams.set('t', model.name);
  banner.searchParams.set('s', model.arCaption ?? model.subtitle);
  const params = new URLSearchParams({ custom: banner.toString(), customHeight: 'small' });
  // Absolute URL (HTTPS on the published site): Quick Look resolves the file outside the page.
  return `${new URL(`/models/${model.id}.usdz`, window.location.origin).href}#${params.toString()}`;
}

export default function ScienceViewer({ model, teacher, lessonModels = [], onSelectModel }: { model: ScienceModel; teacher: boolean; lessonModels?: { id: ModelId; name: string }[]; onSelectModel?: (id: ModelId) => void }) {
  const viewer = useRef<ModelViewerElement | null>(null);
  const layout = useRef<HTMLDivElement | null>(null);
  const getViewer = useCallback(() => viewer.current, []);
  const lab = labFor(model.id);
  // «توقّع قبل أن تختبر» (teacher mode): hides the answer and lab results until revealed. Nothing is recorded.
  const [predict, setPredict] = useState(false);
  useEffect(() => { if (!teacher) setPredict(false); }, [teacher]);
  const stage = useRef<HTMLDivElement | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [attempt, setAttempt] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [question, setQuestion] = useState(false);
  const [answer, setAnswer] = useState(false);
  const [showParts, setShowParts] = useState(false);
  const [lizardBackground, setLizardBackground] = useState<'sand' | 'contrast'>('sand');
  const [lighting, setLighting] = useState<'soft' | 'bright'>('bright');
  const [showLeopardCard, setShowLeopardCard] = useState(false);
  const [hasUsdz, setHasUsdz] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [arNotice, setArNotice] = useState(false);
  const { high: highQuality, toggle: toggleQuality } = useVisualQuality();
  const [effectsReady, setEffectsReady] = useState(false);
  const scene = sceneFor(model.id);
  const spots = model.hotspots ?? [];
  const [activeSpot, setActiveSpot] = useState<number | null>(null);
  useEffect(() => { setActiveSpot(null); }, [model.id]);

  // Hotspot tour: model-viewer interpolates camera-orbit/camera-target smoothly to the new goal.
  const focusSpot = (index: number | null) => {
    setActiveSpot(index);
    const element = viewer.current;
    if (!element) return;
    if (index === null) {
      element.cameraTarget = 'auto auto auto';
      element.cameraOrbit = '0deg 75deg 105%';
      return;
    }
    setShowParts(true);
    setRotating(false);
    const goal = spotCamera(spots[index]);
    element.cameraTarget = goal.target;
    element.cameraOrbit = goal.orbit;
  };
  const stepSpot = (delta: number) => {
    if (!spots.length) return;
    focusSpot(activeSpot === null ? (delta > 0 ? 0 : spots.length - 1) : (activeSpot + delta + spots.length) % spots.length);
  };

  // Post-processing is loaded only when «جودة بصرية عالية» is on, so the
  // performance mode never downloads or runs it (bundled locally, no CDN).
  useEffect(() => {
    if (!highQuality || effectsReady) return;
    let alive = true;
    import('@google/model-viewer-effects').then(() => { if (alive) setEffectsReady(true); }).catch(() => setEffectsReady(false));
    return () => { alive = false; };
  }, [highQuality, effectsReady]);

  // Glow for lava/magma: untextured red/orange materials emit light in high quality
  // so the selective bloom can pick them up. Restored in performance mode.
  useEffect(() => {
    const element = viewer.current;
    if (!element || loadState !== 'loaded' || !scene.glow || !element.model) return;
    for (const material of element.model.materials) {
      const pbr = material.pbrMetallicRoughness;
      if (pbr.baseColorTexture?.texture) continue;
      const [r, g, b] = pbr.baseColorFactor;
      const hot = r > 0.55 && g < 0.5 && b < 0.3;
      if (hot) material.setEmissiveFactor(highQuality ? [r, g * 0.35, b * 0.1] : [0, 0, 0]);
    }
  }, [highQuality, loadState, scene.glow, attempt]);

  useEffect(() => {
    if (model.assetType === 'visual') {
      setLoadState('loaded');
      return;
    }
    const element = viewer.current;
    if (!element) return;
    const onLoad = () => setLoadState('loaded');
    const onError = () => setLoadState('error');
    element.addEventListener('load', onLoad);
    element.addEventListener('error', onError);
    return () => { element.removeEventListener('load', onLoad); element.removeEventListener('error', onError); };
  }, [attempt]);

  useEffect(() => {
    if (model.assetType === 'visual') {
      setHasUsdz(false);
      return;
    }
    const controller = new AbortController();
    // A static host may return its HTML fallback for a missing file, so don't
    // treat a successful response alone as evidence that the USDZ exists.
    fetch(`/models/${model.id}.usdz`, { method: 'HEAD', signal: controller.signal })
      .then(response => {
        const type = response.headers.get('content-type') || '';
        const length = Number(response.headers.get('content-length') || 0);
        setHasUsdz(response.ok && !type.includes('text/html') && (!!type || length > 0));
      }).catch(() => setHasUsdz(false));
    return () => controller.abort();
  }, [model.id]);

  // A gentle reminder when AR starts: detailed Arabic labels live in the interactive viewer.
  useEffect(() => {
    const element = viewer.current;
    if (!element) return;
    const onStatus = (event: Event) => {
      if ((event as CustomEvent<{ status: string }>).detail.status === 'session-started') setArNotice(true);
    };
    element.addEventListener('ar-status', onStatus);
    return () => element.removeEventListener('ar-status', onStatus);
  }, [attempt]);
  useEffect(() => {
    if (!arNotice) return;
    const timer = window.setTimeout(() => setArNotice(false), 7000);
    return () => window.clearTimeout(timer);
  }, [arNotice]);

  useEffect(() => {
    if (viewer.current) viewer.current.autoRotate = rotating;
  }, [rotating, attempt]);

  useEffect(() => {
    if (viewer.current) viewer.current.exposure = lighting === 'soft' ? 0.5 : 1.0;
  }, [lighting, attempt]);

  const reset = () => {
    const element = viewer.current;
    if (!element) return;
    element.cameraOrbit = '0deg 75deg 105%';
    element.cameraTarget = 'auto auto auto';
    element.fieldOfView = 'auto';
    element.jumpCameraToGoal();
    setRotating(false);
    setActiveSpot(null);
  };
  const setView = (view: 'top' | 'side') => {
    if (!viewer.current) return;
    viewer.current.cameraOrbit = view === 'top' ? '0deg 5deg 105%' : '90deg 75deg 105%';
  };
  const fullScreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.current?.requestFullscreen();
      setFullscreenError(false);
    } catch { setFullscreenError(true); }
  };
  // Smart-board mode: the whole viewer, info card and lab go fullscreen together.
  const boardScreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await layout.current?.requestFullscreen();
      setFullscreenError(false);
    } catch { setFullscreenError(true); }
  };
  const shareUrl = typeof window === 'undefined' ? '' : `${window.location.origin}${window.location.pathname}?model=${model.id}`;
  const shareIsLocal = typeof window !== 'undefined' && (window.location.protocol !== 'https:' || ['localhost', '127.0.0.1', '0.0.0.0', '[::1]'].includes(window.location.hostname));
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); setCopied(true); }
    catch { setCopied(false); }
  };

  const modelElement = createElement('model-viewer', {
    key: attempt,
    ref: viewer,
    src: `/models/${model.id}.glb`,
    alt: `نموذج ثلاثي الأبعاد: ${model.name}`,
    'camera-controls': true,
    // pan-y keeps vertical page scrolling on phones; horizontal drags rotate the model.
    'touch-action': 'pan-y',
    'interaction-prompt': 'none',
    poster: model.previewSrc ?? `/previews/${model.id}.png`,
    // PBR Neutral tone mapping keeps the textures' true colours (no filmic hue shift).
    'tone-mapping': 'neutral',
    exposure: '1',
    // On a ground-projected skybox the contact shadow renders as a visible square footprint
    // (checked at softness 0–1 and intensity 0.4–1), so outdoor scenes rely on the sky ground instead.
    'shadow-intensity': highQuality && scene.skybox ? '0' : '1',
    'shadow-softness': '0.8',
    // One built-in neutral studio light for every model on the page (no external HDR).
    'environment-image': 'neutral',
    ...(highQuality && scene.skybox ? { 'skybox-image': scene.skybox.src, 'skybox-height': scene.skybox.height } : {}),
    'camera-orbit': '0deg 75deg 105%',
    'ar': true,
    'ar-modes': hasUsdz && !inIframe ? 'webxr scene-viewer quick-look' : 'webxr scene-viewer',
    // fixed = real size for specimens authored in real metres (lizard, leopard, oryx, rocks);
    // auto lets AR shrink large landforms and sections to fit the room.
    'ar-scale': model.arScale ?? 'auto',
    ...(hasUsdz && !inIframe ? { 'ios-src': quickLookSrc(model) } : {}),
    // Labels follow the "show parts" button in the normal view, and are always on in AR.
    className: showParts ? 'labels-on' : undefined,
    // model-viewer places hotspots from the left edge; in an RTL page they drift off-screen.
    dir: 'ltr',
  },
  createElement('button', { slot: 'ar-button', className: 'ar-button', onClick: () => setArNotice(true) }, 'عرض في الواقع المعزز ↗'),
  ...spots.map((spot, index) => createElement('button', {
    key: spot.id, slot: `hotspot-${spot.id}`, type: 'button',
    className: `hotspot${activeSpot === index ? ' active' : ''}`,
    'data-position': spot.position, 'data-normal': spot.normal,
    'aria-pressed': activeSpot === index, 'aria-label': `انتقل إلى: ${spot.label}`,
    onClick: () => focusSpot(activeSpot === index ? null : index),
  }, createElement('span', { className: 'hotspot-dot', 'aria-hidden': true }), createElement('span', { className: 'hotspot-label', dir: 'rtl' }, spot.label))),
  // Shown only during a WebXR AR session (Android), see .ar-info in index.css.
  createElement('div', { className: 'ar-info', key: 'ar-info', dir: 'rtl' }, createElement('strong', null, model.name), createElement('span', null, model.arCaption ?? model.subtitle)),
  highQuality && effectsReady ? createElement('effect-composer', { key: `fx-${scene.glow}`, 'render-mode': 'performance' },
    createElement('ssao-effect', { key: 'ssao', strength: 1.2 }),
    scene.glow ? createElement('selective-bloom-effect', { key: 'bloom', strength: 0.9, threshold: 0.9, radius: 0.45, smoothing: 0.1 }) : null,
    // Meshy models are one mesh, so the outline traces the whole model while a part is selected.
    activeSpot !== null ? createElement('outline-effect', { key: 'outline', color: '#f4b400', strength: 2, smoothing: 1 }) : null,
    createElement('smaa-effect', { key: 'smaa', quality: 'medium' }),
    createElement('color-grade-effect', { key: 'grade', tonemapping: 'NEUTRAL', contrast: 0.05, saturation: 0.05 })) : null,
  arNotice ? createElement('div', { className: 'ar-notice', key: 'ar-notice', dir: 'rtl', role: 'status' }, 'للاستكشاف التفصيلي للملصقات العربية عُد إلى العارض التفاعلي واضغط «إظهار الأجزاء والتسميات».') : null);

  return <div className="viewer-layout" ref={layout}>
    <div className="viewer-main">
      <div className={`viewer-stage ${model.id === 'lizard' && lizardBackground === 'contrast' ? 'stage-contrast' : ''} ${model.id === 'fish' ? 'stage-ocean' : ''}`} ref={stage}>
        <div className="stage-top"><span><span className="live-dot" /> عارض ثلاثي الأبعاد</span><span className="stage-count">{model.number} / {model.total ?? '09'}</span></div>
        <div className={`model-canvas ${model.assetType === 'visual' ? 'visual-canvas' : ''}`}>
          {model.assetType === 'visual' ? <figure className="visual-reference"><img src={model.previewSrc} alt={`مرجع بصري: ${model.name}`} /><figcaption>مرجع بصري ثنائي الأبعاد — ليس نموذجًا ثلاثي الأبعاد</figcaption></figure> : modelElement}
        </div>
        {loadState === 'loading' && <div className="stage-message" role="status"><span className="loading-ring" /><strong>جارٍ تحميل النموذج...</strong><small>قد يستغرق الأمر لحظات.</small></div>}
        {loadState === 'error' && <div className="stage-message stage-error" role="status"><span className="error-icon"><AlertCircle size={26} /></span><strong>تعذّر تحميل هذا النموذج</strong><small>قد لا يكون ملف المجسم متاحًا بعد أو حدث خطأ أثناء تحميله. لا تُعرض معاينة بديلة على أنها مجسم.</small><button onClick={() => { setLoadState('loading'); setAttempt(value => value + 1); }}>إعادة المحاولة <RotateCcw size={14} /></button></div>}
        <div className="stage-bottom"><span><Move3D size={15} /> اسحب للدوران <span className="stage-separator">•</span> مرّر للتكبير</span><button onClick={fullScreen} aria-label="تبديل ملء الشاشة" title="ملء الشاشة"><Maximize2 size={18} /></button></div>
        <div className="fullscreen-tools" aria-label="أدوات العرض في ملء الشاشة">
          <button disabled={loadState !== 'loaded'} onClick={() => setRotating(!rotating)}><RotateCw size={17} /> {rotating ? 'إيقاف الدوران' : 'تدوير'}</button>
          <button disabled={loadState !== 'loaded'} onClick={() => viewer.current?.zoom(1)}><Plus size={17} /> تكبير</button>
          <button disabled={loadState !== 'loaded'} onClick={() => viewer.current?.zoom(-1)}><Minus size={17} /> تصغير</button>
          <button disabled={loadState !== 'loaded'} onClick={reset}><RotateCcw size={17} /> إعادة ضبط</button>
        </div>
      </div>
      {spots.length > 0 && model.assetType !== 'visual' && <div className="spot-tour" aria-label="جولة الأجزاء">
        <button disabled={loadState !== 'loaded'} onClick={() => stepSpot(-1)} aria-label="الجزء السابق"><ChevronRight size={18} /></button>
        <div className="spot-tour-text" aria-live="polite">{activeSpot === null
          ? <span>جولة الأجزاء ({spots.length}): اضغط «التالي» أو اضغط على أي تسمية في النموذج.</span>
          : <><strong>{activeSpot + 1}/{spots.length} · {spots[activeSpot].label}</strong><span>{spots[activeSpot].detail ?? spots[activeSpot].label}</span></>}</div>
        <button disabled={loadState !== 'loaded'} onClick={() => stepSpot(1)} aria-label="الجزء التالي"><ChevronLeft size={18} /></button>
      </div>}
      {fullscreenError && <p className="inline-warning">تعذّر تفعيل ملء الشاشة في هذا المتصفح.</p>}
      {arNotice && <p className="ar-page-notice" role="status"><Info size={15} /> قد لا تظهر الملصقات العربية كلها في الواقع المعزز (خاصة على iPhone)؛ الاستكشاف التفصيلي للملصقات متاح هنا في العارض التفاعلي.</p>}
      {inIframe && model.assetType !== 'visual' && <p className="inline-warning">الواقع المعزز على iPhone يعمل فقط عند فتح الصفحة مباشرة. <a href={`${window.location.pathname}?model=${model.id}`} target="_blank" rel="noreferrer">افتح الصفحة في نافذة مستقلة ↗</a></p>}
      <div className="viewer-toolbar" aria-label="أدوات التحكم بالنموذج">
        <div className="toolbar-label"><span className="toolbar-icon"><Move3D size={19} /></span><span><strong>تحكّم بالمشهد</strong><small>استكشف كما تشاء</small></span></div>
        <div className="toolbar-actions">
          <button disabled={loadState !== 'loaded'} onClick={() => setRotating(!rotating)} aria-pressed={rotating} title="تدوير تلقائي"><RotateCw size={17} /><span>{rotating ? 'إيقاف الدوران' : 'تدوير'}</span></button>
          <button disabled={loadState !== 'loaded'} onClick={() => viewer.current?.zoom(1)} title="تكبير"><Plus size={18} /><span>تكبير</span></button>
          <button disabled={loadState !== 'loaded'} onClick={() => viewer.current?.zoom(-1)} title="تصغير"><Minus size={18} /><span>تصغير</span></button>
          <button disabled={loadState !== 'loaded'} onClick={reset} title="إعادة الضبط"><RotateCcw size={17} /><span>إعادة ضبط</span></button>
          <button onClick={fullScreen} title="ملء الشاشة"><Expand size={17} /><span>ملء الشاشة</span></button>
          <button onClick={toggleQuality} aria-pressed={highQuality} title={highQuality ? 'المؤثرات البصرية مفعّلة' : 'المؤثرات البصرية معطّلة لتوفير الأداء'}><Gauge size={17} /><span>{highQuality ? 'جودة بصرية عالية' : 'وضع توفير الأداء'}</span></button>
        </div>
      </div>
      {teacher && <div className="teacher-tools">
        <button onClick={boardScreen}><Monitor size={16} /> عرض السبورة الذكية (ملء الشاشة)</button>
        <button className={predict ? 'active' : ''} aria-pressed={predict} onClick={() => { setPredict(!predict); setAnswer(false); }}><Lightbulb size={16} /> {predict ? 'كشف النتائج' : 'توقّع قبل أن تختبر'}</button>
      </div>}
      {predict && <div className="predict-card" role="note"><strong><Lightbulb size={17} /> توقّع قبل أن تختبر</strong><p>{lab ? predictPrompts[lab] : model.question}</p><small>الإجابة ونتائج التجربة مخفية الآن. ناقشوا توقعاتكم، ثم اضغط «كشف النتائج».</small></div>}
      {lab && model.assetType !== 'visual' && <CauseEffectLab modelId={model.id} viewer={getViewer} loaded={loadState === 'loaded'} hideResults={predict}
        focusSpot={id => { const index = spots.findIndex(spot => spot.id === id); if (index >= 0) focusSpot(index); }} lessonModels={lessonModels} selectModel={onSelectModel} />}
      {teacher && <div className="viewer-note"><Info size={16} /><span>{model.assetType === 'visual' ? 'هذا الأصل صورة مرجعية تعليمية مرفقة بالحزمة. لا يتوفر له GLB أو USDZ؛ يمكن استخدامه مرجعًا أوليًا للنمذجة لاحقًا.' : 'يظهر زر الواقع المعزز على الأجهزة الداعمة عبر رابط آمن (HTTPS)، ويستخدم iPhone ملف USDZ.'}</span><button onClick={() => setSharing(!sharing)}>{sharing ? 'إخفاء الرابط' : 'رابط النموذج'} <ArrowUpRight size={14} /></button></div>}
      {teacher && sharing && <div className="share-panel"><span>{shareIsLocal ? 'هذا رابط محلي لا يمكن للهاتف الآخر الوصول إليه عادةً. يلزم رابط HTTPS يمكن للجهازين الوصول إليه.' : 'افتح هذا الرابط على جهاز آخر لعرض النموذج نفسه مباشرة.'}</span><a href={shareUrl}>{shareUrl}</a><button onClick={copyLink}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'تم النسخ' : 'نسخ الرابط'}</button></div>}
    </div>

    <div className="model-info">
      <div className="info-overline"><span>بطاقة الاستكشاف</span><span>NO. {model.number}</span></div>
      <h3>{model.name}</h3>
      <button className="leopard-button" aria-expanded={showParts} onClick={() => setShowParts(!showParts)}>{showParts ? 'إخفاء الأجزاء والتسميات' : 'إظهار الأجزاء والتسميات'} <Eye size={16} /></button>
      {showParts && <><p className="model-description">{model.description}</p><div className="label-row">{model.labels.map(label => <span key={label}>{label}</span>)}</div></>}
      {(model.id === 'lizard' || model.id === 'fish' || model.id === 'forest' || model.id === 'leopard') && <div className="special-control"><span className="control-title"><Sparkles size={15} /> جرّب بنفسك</span>
        {model.id === 'lizard' && <><p>قارن ظهور الضب على خلفيتين:</p><div className="choice-row"><button disabled={loadState !== 'loaded'} className={lizardBackground === 'sand' ? 'active' : ''} onClick={() => setLizardBackground('sand')}>رملية</button><button disabled={loadState !== 'loaded'} className={lizardBackground === 'contrast' ? 'active' : ''} onClick={() => setLizardBackground('contrast')}>متباينة</button></div></>}
        {(model.id === 'fish' || model.id === 'forest') && <><p>غيّر إضاءة العارض العامة:</p><div className="choice-row"><button disabled={loadState !== 'loaded'} className={lighting === 'soft' ? 'active' : ''} onClick={() => setLighting('soft')}>إضاءة خافتة</button><button disabled={loadState !== 'loaded'} className={lighting === 'bright' ? 'active' : ''} onClick={() => setLighting('bright')}>إضاءة أوضح</button></div></>}
        {model.id === 'forest' && <div className="choice-row view-choices"><button disabled={loadState !== 'loaded'} onClick={() => setView('top')}>من الأعلى</button><button disabled={loadState !== 'loaded'} onClick={() => setView('side')}>من الجانب</button></div>}
        {model.id === 'leopard' && <><button className="leopard-button" onClick={() => setShowLeopardCard(!showLeopardCard)}>{showLeopardCard ? 'إخفاء البطاقة' : 'بطاقة مهدد بالانقراض'} <Eye size={16} /></button>{showLeopardCard && <div className="leopard-card"><strong>مهدد بالانقراض ≠ منقرض</strong><p>المهدد ما زال موجودًا لكنه معرض للاختفاء؛ المنقرض لم يعد له أفراد أحياء.</p></div>}</>}
      </div>}
      {teacher && <div className="constraint"><Info size={15} /><p><strong>ملاحظة للمعلم:</strong> {model.constraint}</p></div>}
      <div className="question-box"><div className="question-heading"><span><HelpCircle size={18} /> سؤال للتفكير</span><span>؟</span></div><div className="question-buttons"><button onClick={() => setQuestion(!question)}>{question ? 'إخفاء السؤال' : 'إظهار السؤال'}</button><button className="answer-button" disabled={predict} title={predict ? 'مخفية حتى كشف النتائج' : undefined} onClick={() => setAnswer(!answer)}>{answer ? 'إخفاء الإجابة' : 'كشف الإجابة'}</button></div>{question && <p className="revealed-question">{model.question}</p>}{answer && <div className="revealed-answer"><strong><Check size={16} /> الإجابة المتوقعة</strong><p>{model.answer}</p></div>}</div>
      {(question || answer) && <button className="close-reveals" onClick={() => { setQuestion(false); setAnswer(false); }}><X size={13} /> إخفاء الكل</button>}
    </div>
  </div>;
}
