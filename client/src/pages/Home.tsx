import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowLeft, BookOpen, Presentation, Box, ChevronLeft, Compass, GraduationCap, Leaf, Lightbulb, Rotate3D, Sparkles, X } from 'lucide-react';
import { Fragment } from 'react';
import { lessons, type ModelId, type ScienceModel } from '@/data/lessons';
import ModelViewer from '@/components/ScienceViewer';
import EnvironmentSimulation from '@/components/EnvironmentSimulation';
import SimulationLauncher from '@/components/SimulationLauncher';
import type { SimulationId } from '@/simulations/common';
import { useTeacherMode } from '@/hooks/useTeacherMode';

const simulationIds: ModelId[] = ['beaver', 'roots', 'forest', 'drought', 'pollution'];
type LessonVisual = NonNullable<(typeof lessons)[number]['visuals']>[number];

const modelSymbols: Record<ModelId, string> = {
  camel: '01', lizard: '02', fish: '03', beaver: '04', roots: '05', forest: '06', drought: '07', pollution: '08', leopard: '09',
  earthquake: '01', volcano: '02', landslide: '03', magma: '04', lava: '05',
  'ice-weathering': '01', 'root-weathering': '02', 'rock-fragments': '03', 'water-erosion': '04', 'wind-erosion': '05', deposition: '06',
  'soil-layers': '01', humus: '02', 'sandy-soil': '03', 'clay-soil': '04', 'agricultural-soil': '05', 'earth-changes-summary': '06', 'weathering-summary': '07', 'soil-summary': '06',
  // ── الصف الخامس ──
  'g5-bare-rocks': '01', 'g5-pioneer-species': '02', 'g5-grasses-shrubs': '03', 'g5-climax-community': '04',
  'g5-secondary-succession': '05', 'g5-tree-rings': '06', 'g5-beaver-dam': '07', 'g5-arabian-oryx': '08',
  'g5-earthquake': '01', 'g5-volcano': '02', 'g5-landslide': '03', 'g5-magma': '04', 'g5-lava': '05', 'g5-earth-summary': '06',
  'g5-ice-weather': '01', 'g5-root-weather': '02', 'g5-rock-frags': '03', 'g5-water-erosion': '04', 'g5-wind-erosion': '05', 'g5-deposition': '06', 'g5-weather-summary': '07',
  'g5-soil-layers': '01', 'g5-humus': '02', 'g5-sandy-soil': '03', 'g5-clay-soil': '04', 'g5-agri-soil': '05', 'g5-soil-summary': '06',
};

function Preview({ model }: { model: ScienceModel }) {
  const [failed, setFailed] = useState(false);
  return <div className={`preview preview-${model.id}`}>
    <span className="preview-orbit orbit-one" /><span className="preview-orbit orbit-two" />
    {failed ? <div className="preview-placeholder" aria-label="المعاينة غير متاحة"><Box size={38} strokeWidth={1.2} /><span>المعاينة غير متاحة</span></div> : <img src={model.previewSrc || `/previews/${model.id}.png`} alt={`معاينة ${model.name}`} onError={() => setFailed(true)} />}
    <span className="preview-index">{modelSymbols[model.id]} / {model.total || '09'}</span>
    <span className="preview-corner"><Rotate3D size={16} /> {model.assetType === 'visual' ? 'مرجع' : '3D'}</span>
    <span className="preview-labels" aria-label={`تسميات توضيحية لصورة ${model.name}`}>
      {model.labels.map(label => <span key={label}>{label}</span>)}
    </span>
  </div>;
}

export default function Home() {
  const { teacher, toggle: toggleTeacher } = useTeacherMode();
  const requestedId = new URLSearchParams(window.location.search).get('model');
  const initialLesson = Math.max(0, lessons.findIndex(item => item.models.some(entry => entry.id === requestedId)));
  const initialModel = Math.max(0, lessons[initialLesson].models.findIndex(entry => entry.id === requestedId));
  const [lessonIndex, setLessonIndex] = useState(initialLesson);
  const [modelIndex, setModelIndex] = useState(initialModel);
  const [activeVisual, setActiveVisual] = useState<LessonVisual | null>(null);
  const [activeGrade, setActiveGrade] = useState<'ثالث' | 'خامس'>(() =>
    lessons[initialLesson]?.grade === 'خامس' ? 'خامس' : 'ثالث'
  );
  const lesson = lessons[lessonIndex];
  const model = lesson.models[modelIndex];

  // الدروس المصفّاة حسب الصف النشط مع الحفاظ على الفهرس الأصلي
  const gradeLessons = lessons
    .map((l, i) => ({ lesson: l, fullIdx: i }))
    .filter(({ lesson: l }) => activeGrade === 'خامس' ? l.grade === 'خامس' : l.grade !== 'خامس');

  const updateModelUrl = (id: ModelId) => {
    if (id === model.id) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get('model') === id) return;
    url.searchParams.set('model', id);
    window.history.pushState(null, '', url);
  };
  useEffect(() => {
    const syncFromUrl = () => {
      const id = new URLSearchParams(window.location.search).get('model');
      const nextLesson = lessons.findIndex(item => item.models.some(entry => entry.id === id));
      if (nextLesson < 0) { setLessonIndex(0); setModelIndex(0); return; }
      const nextModel = lessons[nextLesson].models.findIndex(entry => entry.id === id);
      setLessonIndex(nextLesson);
      setModelIndex(nextModel);
    };
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);
  const chooseLesson = (index: number) => { setLessonIndex(index); setModelIndex(0); updateModelUrl(lessons[index].models[0].id); };
  const switchGrade = (g: 'ثالث' | 'خامس') => {
    if (g === activeGrade) return;
    setActiveGrade(g);
    const firstIdx = lessons.findIndex(l => g === 'خامس' ? l.grade === 'خامس' : l.grade !== 'خامس');
    if (firstIdx >= 0) { setLessonIndex(firstIdx); setModelIndex(0); updateModelUrl(lessons[firstIdx].models[0].id); }
  };
  const chooseModel = (index: number) => {
    setModelIndex(index);
    updateModelUrl(lesson.models[index].id);
    window.setTimeout(() => document.getElementById('viewer')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  return <div className="app-shell" dir="rtl">
    <header className="site-header">
      <a className="brand" href="#top" aria-label="مختبر العلوم ثلاثي الأبعاد، الصفحة الرئيسية">
        <span className="brand-mark"><span /><span /><span /><i /></span>
        <span><strong>مختبر العلوم</strong><small>ثلاثي الأبعاد</small></span>
      </a>
      <div className="header-note"><span className="header-dot" /> مساحة للتعلّم بالاكتشاف <span className="header-divider" /> الصف الثالث الابتدائي</div>
      <div className="header-tools">
        {teacher && <a className="header-guide" href="#teacher-guide"><BookOpen size={17} /> دليل المعلم <ArrowDownLeft size={15} /></a>}
        <button type="button" className={`teacher-toggle ${teacher ? 'active' : ''}`} aria-pressed={teacher} onClick={toggleTeacher}><Presentation size={17} /> {teacher ? 'وضع المعلم مفعّل' : 'وضع المعلم'}</button>
      </div>
    </header>

    <div className="layout" id="top">
      <aside className="sidebar" aria-label="الدروس">
        <div className="sidebar-heading"><span>مكتبة الدروس</span><span>٠٢</span></div>
        {/* ── تبويبا الصفوف ── */}
        <div className="grade-tabs" role="tablist" aria-label="اختيار الصف الدراسي">
          <button role="tab" aria-selected={activeGrade === 'ثالث'} className={`grade-tab ${activeGrade === 'ثالث' ? 'active' : ''}`} onClick={() => switchGrade('ثالث')}>
            <span className="grade-tab-num">٣</span>الصف الثالث
          </button>
          <button role="tab" aria-selected={activeGrade === 'خامس'} className={`grade-tab ${activeGrade === 'خامس' ? 'active' : ''}`} onClick={() => switchGrade('خامس')}>
            <span className="grade-tab-num">٥</span>الصف الخامس
          </button>
        </div>
        <p className="sidebar-intro">اختر درسًا لتبدأ رحلة الاستكشاف.</p>
        <nav className="lesson-nav" role="tabpanel">
          {gradeLessons.map(({ lesson: item, fullIdx }) => (
            <button key={`${item.grade ?? 'g3'}-${item.number}`} className={`lesson-link ${fullIdx === lessonIndex ? 'active' : ''}`} onClick={() => chooseLesson(fullIdx)} aria-current={fullIdx === lessonIndex ? 'page' : undefined}>
              <span className="lesson-number">{item.number}</span>
              <span className="lesson-label"><small>الدرس {item.number}</small><strong>{item.shortTitle}</strong></span>
              <ChevronLeft className="lesson-chevron" size={17} />
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><div className="sidebar-illustration"><Compass size={30} strokeWidth={1.1} /><span>✳</span></div><strong>نتعلّم بالملاحظة</strong><p>انظر عن قرب، اسأل، ثم اكتشف الإجابة.</p><span className="side-caption">مغامرة علمية صغيرة كل يوم</span></div>
      </aside>

      <main className="main-content">
        <section className="intro">
          <div className="intro-copy"><div className="eyebrow"><span /> مُختبر صغير، اكتشافات كبيرة</div><h1>الطبيعة أقرب<br /><em>مما تتخيّل.</em></h1><p>استكشف عالم المخلوقات الحية والبيئات من حولنا، بنماذج ثلاثية الأبعاد وأسئلة تفتح باب الفضول.</p><a href="#models" className="intro-link">ابدأ الاستكشاف <ArrowLeft size={17} /></a></div>
          <div className="intro-art" aria-hidden="true"><div className="art-ring ring-a" /><div className="art-ring ring-b" /><div className="art-ring ring-c" /><div className="art-center"><Leaf size={65} strokeWidth={0.8} /></div><span className="art-label label-top">OBSERVE / 01</span><span className="art-label label-bottom">NATURE IN 3D</span><span className="art-cross">✳</span></div>
          <div className="intro-number" aria-hidden="true">SCIENCE<br />LAB — 03</div>
        </section>

        <section className="collection" id="models">
          <div className="section-topline"><div><span className="section-kicker">المجموعة التعليمية <span>/</span> الدرس {lesson.number}</span><h2>{lesson.title}</h2><p>{lesson.description}</p></div><div className="collection-count"><span>{lesson.visualPackage ? 'أصول بصرية' : 'نماذج الدرس'}</span><strong>{String(lesson.models.length).padStart(2, '٠')} <small>/ {String(lesson.models.length).padStart(2, '٠')}</small></strong></div></div>
          {/* ── تبويبا الصفوف (موبايل) ── */}
          <div className="mobile-grade-tabs" role="tablist" aria-label="اختيار الصف">
            <button role="tab" aria-selected={activeGrade === 'ثالث'} className={`mobile-grade-tab ${activeGrade === 'ثالث' ? 'active' : ''}`} onClick={() => switchGrade('ثالث')}><span>٣</span> الصف الثالث</button>
            <button role="tab" aria-selected={activeGrade === 'خامس'} className={`mobile-grade-tab ${activeGrade === 'خامس' ? 'active' : ''}`} onClick={() => switchGrade('خامس')}><span>٥</span> الصف الخامس</button>
          </div>
          <div className="mobile-lesson-nav" aria-label="اختيار الدرس">
            {gradeLessons.map(({ lesson: item, fullIdx }) => (
              <button key={`${item.grade ?? 'g3'}-${item.number}`} className={fullIdx === lessonIndex ? 'active' : ''} onClick={() => chooseLesson(fullIdx)}>الدرس {item.number}</button>
            ))}
          </div>
          <div className="model-grid">
            {lesson.models.map((item, index) => <button key={item.id} className={`model-card ${index === modelIndex ? 'selected' : ''}`} onClick={() => chooseModel(index)} aria-pressed={index === modelIndex}>
              <Preview model={item} />
              <span className="model-card-body"><span className="model-overline">النموذج {item.number} <span>•</span> {item.subtitle}</span><span className="model-card-title">{item.name}<span className="card-arrow"><ArrowLeft size={17} /></span></span><span className="model-card-action">استكشف النموذج <ArrowLeft size={14} /></span></span>
            </button>)}
          </div>
          {lesson.visuals && <section className="lesson-gallery" aria-label={`الصور التعليمية للدرس ${lesson.number}`}>
            <div className="gallery-heading"><div><span className="section-kicker">مواد العرض <span>/</span> صور الدرس</span><h3>صور ورسوم مساندة</h3></div><span>للعرض على الداتا شو</span></div>
            <div className="gallery-grid">{lesson.visuals.map(visual => <figure key={visual.src}>
              <button className="gallery-image-button" type="button" onClick={() => setActiveVisual(visual)} aria-label={`فتح ${visual.title} بالحجم المكبر`}>
                <img src={visual.src} alt={visual.alt} />
              </button>
              <figcaption>{visual.title}<a href={visual.src} target="_blank" rel="noreferrer">فتح الصورة ↗</a></figcaption>
            </figure>)}</div>
          </section>}
        </section>

        {activeVisual && <div className="image-lightbox" role="dialog" aria-modal="true" aria-label={activeVisual.title} onClick={() => setActiveVisual(null)}>
          <div className="image-lightbox-panel" onClick={event => event.stopPropagation()}>
            <button className="image-lightbox-close" type="button" onClick={() => setActiveVisual(null)} aria-label="إغلاق الصورة"><X size={20} /></button>
            <img src={activeVisual.src} alt={activeVisual.alt} />
            <div className="image-lightbox-caption"><strong>{activeVisual.title}</strong><a href={activeVisual.src} target="_blank" rel="noreferrer">فتح الصورة في علامة جديدة ↗</a></div>
          </div>
        </div>}

        <section className="explore-section" id="viewer">
          <div className="explore-heading"><div><span className="section-kicker">مساحة الاستكشاف <span>/</span> النموذج {model.number}</span><h2>لنلقِ نظرة عن قرب.</h2></div><p><Rotate3D size={18} /> اسحب المجسم لتدويره واستكشفه من كل الجهات</p></div>
          <ModelViewer key={`viewer-${model.id}`} model={model} teacher={teacher} />
          {simulationIds.includes(model.id) && <EnvironmentSimulation key={`simulation-${model.id}`} id={model.id as SimulationId} teacher={teacher} />}
          {lesson.simulationUrl && (
            <SimulationLauncher
              url={lesson.simulationUrl}
              previewSrc={lesson.simulationPreview}
              lessonTitle={lesson.title}
              grade={lesson.grade}
            />
          )}
        </section>

        {teacher && <section className="teacher-section" id="teacher-guide">
          <div className="teacher-heading"><div><span className="section-kicker">ملاحظات للمعلم <span>/</span> ٣ دقائق لكل نموذج</span><h2>رحلة قصيرة، تعلّم أعمق.</h2><p>تسلسل مرن لإشراك الطلاب في استكشاف «{model.name}».</p></div><span className="teacher-icon"><GraduationCap size={29} strokeWidth={1.4} /></span></div>
          <div className="timeline">
            <div className="timeline-step"><div><span>01</span><strong>التنبؤ</strong><em>٣٠ ثانية</em></div><p>اعرض النموذج دون تسميات واطرح سؤالًا.</p></div>
            <div className="timeline-step"><div><span>02</span><strong>الاستكشاف</strong><em>٦٠ ثانية</em></div><p>دوّر النموذج أو استخدم التفاعل المتاح.</p></div>
            <div className="timeline-step"><div><span>03</span><strong>المناقشة</strong><em>٦٠ ثانية</em></div><p>دع الطلاب يشاركون ملاحظاتهم وتفسيراتهم.</p></div>
            <div className="timeline-step"><div><span>04</span><strong>التحقّق</strong><em>٣٠ ثانية</em></div><p>اكشف الإجابة، ثم اسأل: {model.application}</p></div>
          </div>
          <p className="teacher-footnote"><Lightbulb size={16} /> نحو ٩ دقائق للنماذج الثلاثة في كل درس، ويمكن تعديل الزمن حسب الحصة.</p>
        </section>}
        <footer className="site-footer"><div><Sparkles size={16} /> صُمّم لفضول أكبر في كل حصة.</div>{teacher && <p>محتوى إثرائي مبسّط؛ لم تُرفق الدروس للتحقق من مطابقته للمنهج الرسمي.</p>}</footer>
      </main>
    </div>
  </div>;
}
