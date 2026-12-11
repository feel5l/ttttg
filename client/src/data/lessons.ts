export type ModelId =
  | 'camel' | 'lizard' | 'fish' | 'beaver' | 'roots' | 'forest' | 'drought' | 'pollution' | 'leopard'
  | 'earthquake' | 'volcano' | 'landslide' | 'magma' | 'lava' | 'earth-changes-summary'
  | 'ice-weathering' | 'root-weathering' | 'rock-fragments' | 'water-erosion' | 'wind-erosion' | 'deposition' | 'weathering-summary'
  | 'soil-layers' | 'humus' | 'sandy-soil' | 'clay-soil' | 'agricultural-soil' | 'soil-summary'
  // ── الصف الخامس ──
  | 'g5-bare-rocks' | 'g5-pioneer-species' | 'g5-grasses-shrubs' | 'g5-climax-community'
  | 'g5-secondary-succession' | 'g5-tree-rings' | 'g5-beaver-dam' | 'g5-arabian-oryx'
  | 'g5-earthquake' | 'g5-volcano' | 'g5-landslide' | 'g5-magma' | 'g5-lava' | 'g5-earth-summary'
  | 'g5-ice-weather' | 'g5-root-weather' | 'g5-rock-frags' | 'g5-water-erosion' | 'g5-wind-erosion' | 'g5-deposition' | 'g5-weather-summary'
  | 'g5-soil-layers' | 'g5-humus' | 'g5-sandy-soil' | 'g5-clay-soil' | 'g5-agri-soil' | 'g5-soil-summary';

export interface ScienceModel {
  id: ModelId;
  number: string;
  name: string;
  subtitle: string;
  description: string;
  question: string;
  answer: string;
  application: string;
  constraint: string;
  labels: string[];
  assetType?: 'model' | 'visual';
  previewSrc?: string;
  total?: string;
  /** One short sentence shown inside AR (Quick Look banner / WebXR panel). Falls back to the subtitle. */
  arCaption?: string;
  /** Arabic labels pinned to visible parts of the model (model-space metres). Add only after checking positions on the model. */
  hotspots?: Hotspot[];
}

export interface Hotspot {
  id: string;
  label: string;
  position: string;
  normal: string;
}

export interface Lesson {
  number: string;
  title: string;
  shortTitle: string;
  description: string;
  models: ScienceModel[];
  visualPackage?: string;
  visuals?: { src: string; title: string; alt: string }[];
  grade?: string;
  simulationUrl?: string;
  simulationPreview?: string;
}

const visualConstraint = 'صورة تعليمية ثنائية الأبعاد مرفقة بالحزمة؛ ليست نموذجًا ثلاثي الأبعاد أو تجربة واقع معزز جاهزة. يمكن استخدامها للشرح أو كمرجع أولي للنمذجة.';
const quality = 'نموذج GLB مرفق وأعيد فتحه في فحص الجودة؛ توجد نسخة USDZ مرفقة للعرض على الأجهزة المتوافقة. النمذجة إجرائية تعليمية مبسطة، ولم يُختبر Quick Look على جهاز Apple فعلي.';

export const lessons: Lesson[] = [
  {
    number: '٦', title: 'التكيّف', shortTitle: 'التكيّف',
    description: 'كيف تساعد صفات المخلوقات الحية على العيش في بيئاتها؟',
    models: [
      { id: 'camel', number: '01', name: 'الجمل وتكيّفاته', subtitle: 'حياة في الصحراء', description: 'للجمل صفات تساعده على العيش في الصحراء؛ منها أخفاف عريضة تساعده على السير فوق الرمال، ورموش طويلة تساعد على حماية عينيه.', question: 'ما الجزء الذي يساعد الجمل على السير فوق الرمال؟', answer: 'أخفافه العريضة؛ فهي تساعد على توزيع وزنه فوق الرمال.', application: 'ما فائدة رموش الجمل الطويلة في الصحراء؟', constraint: 'المجسم مسودة: الخف والرموش لا يظهران بدقة كافية للتعليم التشريحي. الأسماء نصوص فقط وليست نقاطًا محددة على المجسم؛ استخدم مرجعًا مصورًا لتفاصيل الخف.', labels: ['السنام', 'الرموش', 'الخف العريض'], arCaption: 'أخفاف الجمل العريضة تساعده على السير فوق الرمال.',
        hotspots: [{ id: 'hump', label: 'السنام', position: '0.047 0.677 -0.305', normal: '0.841 0.538 -0.057' }, { id: 'foot', label: 'الخف', position: '0.17 -0.715 0.26', normal: '0.858 0.514 0.024' }] },
      { id: 'lizard', number: '02', name: 'الضب والتخفّي', subtitle: 'ألوان من البيئة', description: 'قد يساعد تشابه لون الضب مع الرمل على صعوبة ملاحظته في بيئته الصحراوية. تختلف درجة التخفي باختلاف الخلفية والإضاءة.', question: 'لماذا يصعب رؤية الضب على الرمال؟', answer: 'لأن لونه قد يتشابه مع لون الرمال، فيساعده ذلك على التخفي.', application: 'هل سيبدو الضب أوضح على خلفية مختلفة اللون؟', constraint: 'مسودة محسّنة: يظهر الذيل الشوكي بوضوح أكبر من الجانب، لكن تفاصيل الأصابع والنوع لم تُعتمد علميًا. تبديل الخلفية لا يغير لون الجسم.', labels: ['لون الجسم', 'الرمال', 'التخفّي'], arCaption: 'قد يتشابه لون الضب مع لون الرمال فيصعب رؤيته.',
        hotspots: [{ id: 'body', label: 'لون الجسم', position: '0.14 0.043 0.049', normal: '0.771 0.63 0.095' }, { id: 'tail', label: 'الذيل الشوكي', position: '0.265 -0.076 -0.686', normal: '0.832 0.232 -0.504' }] },
      { id: 'fish', number: '03', name: 'سمكة الأعماق المضيئة', subtitle: 'ضوء في الظلام', description: 'تعيش سمكة الصيّاد في أعماق مظلمة. يساعدها الجزء المضيء أمام رأسها على جذب فرائسها في الظلام.', question: 'كيف يساعد الضوء هذه السمكة في بيئتها؟', answer: 'يساعدها الضوء على جذب الفرائس في مياه الأعماق المظلمة.', application: 'لماذا قد يكون الضوء مفيدًا في أعماق المحيط؟', constraint: 'مسودة محسّنة: تظهر ساق الطُعم فوق الرأس، لكن الجزء الفاتح لا يضيء ضوءًا ذاتيًا مستقلًا. يتغير سطوع العارض العام فقط؛ لم تُعتمد التفاصيل علميًا.', labels: ['الجزء المضيء', 'الأعماق', 'جذب الفرائس'], arCaption: 'يساعد الجزء المضيء السمكة على جذب فرائسها في الظلام.',
        hotspots: [{ id: 'lure', label: 'الجزء المضيء', position: '0.048 0.179 0.89', normal: '0.898 0.432 -0.086' }] },
    ],
  },
  {
    number: '٧', title: 'المخلوقات الحية تغيّر بيئاتها', shortTitle: 'المخلوقات تغيّر بيئاتها',
    description: 'نلاحظ كيف تُحدث الحيوانات والنباتات تغيّرات في الأماكن التي تعيش فيها.',
    models: [
      { id: 'beaver', number: '04', name: 'القندس وبناء السد', subtitle: 'تغيير مجرى الماء', description: 'يجمع القندس الأغصان لبناء سد، وقد يؤدي السد إلى إبطاء الماء وتجمّعه وتغيير البيئة حوله.', question: 'كيف غيّر القندس مجرى الماء؟', answer: 'بنى سدًا من الأغصان فأبطأ جريان الماء، وقد يتجمع الماء خلفه.', application: 'ماذا يمكن أن يحدث للأرض خلف السد عندما يتجمع الماء؟', constraint: 'مجسم Meshy ثابت؛ ذيل القندس والماء خلف السد غير واضحين بما يكفي. المحاكاة التخطيطية المتحركة أسفل العارض مستقلة عنه.', labels: ['القندس', 'الأغصان', 'السد'], arCaption: 'يبني القندس سدًا من الأغصان فيُبطئ جريان الماء.',
        hotspots: [{ id: 'beaver', label: 'القندس', position: '0.458 0.135 0.228', normal: '-0.55 0.234 0.802' }, { id: 'dam', label: 'السد من الأغصان', position: '0.058 0.082 0.618', normal: '-0.37 0.853 0.367' }, { id: 'water', label: 'الماء', position: '0.167 -0.113 0.894', normal: '0.027 0.999 -0.021' }] },
      { id: 'roots', number: '05', name: 'جذور الشجرة والصخرة', subtitle: 'نمو يغيّر الصخور', description: 'يمكن لجذور النباتات أن تنمو داخل شقوق الصخور. ومع نموها قد تضغط على جوانب الشقوق وتساعد على اتساعها ببطء.', question: 'كيف تستطيع جذور النباتات تغيير الصخور؟', answer: 'تنمو الجذور داخل الشقوق وقد تضغط عليها، فتساعد على اتساعها بمرور الوقت.', application: 'ما الذي قد يحدث للشق عندما يزداد حجم الجذر؟', constraint: 'الجذور في مجسم Meshy لا تظهر داخل الشق بوضوح؛ استخدم المحاكاة التخطيطية المستقلة أدناه لتوضيح الفكرة.', labels: ['الجذور', 'التربة', 'شقوق الصخرة'], arCaption: 'قد تضغط الجذور النامية على شقوق الصخور فتتسع ببطء.',
        hotspots: [{ id: 'roots', label: 'الجذور', position: '-0.058 0.207 -0.155', normal: '0.003 0.052 0.999' }, { id: 'soil', label: 'التربة', position: '0.339 -0.027 0.191', normal: '0.114 -0.009 0.993' }, { id: 'rock', label: 'الصخرة', position: '-0.139 -0.358 0.192', normal: '0.126 0.056 0.99' }] },
      { id: 'forest', number: '06', name: 'التنافس على ضوء الشمس', subtitle: 'الحياة تحت الأشجار', description: 'تحتاج النباتات إلى ضوء الشمس. قد تحجب الأشجار الطويلة بعض الضوء عن النباتات القصيرة التي تنمو تحتها.', question: 'لماذا تحصل بعض النباتات على ضوء أقل من غيرها؟', answer: 'لأن النباتات أو الأشجار الأطول قد تحجب عنها جزءًا من ضوء الشمس.', application: 'أين تتوقع أن يصل ضوء أكثر: تحت شجرة كثيفة أم في مكان مكشوف؟', constraint: 'مجسم Meshy ثابت ولا يوضح التنافس جيدًا؛ المحاكاة التخطيطية المستقلة أدناه تتيح إخفاء الأشجار وتمثيل أثر الظل تقريبيًا.', labels: ['الأشجار الطويلة', 'النباتات القصيرة', 'ضوء الشمس'], arCaption: 'قد تحجب الأشجار الطويلة ضوء الشمس عن النباتات القصيرة.',
        hotspots: [{ id: 'tall', label: 'شجرة طويلة', position: '0.116 0.307 -0.138', normal: '-0.66 0.648 0.38' }, { id: 'short', label: 'نبات قصير', position: '0.391 -0.352 0.436', normal: '-0.041 -0.765 0.642' }] },
    ],
  },
  {
    number: '٨', title: 'تغيّرات تؤثر في المخلوقات الحية', shortTitle: 'تغيّرات تؤثر في الحياة',
    simulationUrl: '/simulations/g3-lesson08.html', simulationPreview: '/simulations/g3-lesson08-preview.png',
    description: 'نستكشف أثر تغيّر البيئة، ونتعرف على طرق حماية المخلوقات الحية.',
    models: [
      { id: 'drought', number: '07', name: 'الجفاف وتأثيره في البيئة', subtitle: 'عندما يقلّ الماء', description: 'يحدث الجفاف عندما تقلّ المياه المتاحة مدة طويلة. قد تذبل النباتات وتبحث الحيوانات عن الماء في أماكن أخرى.', question: 'ماذا يحدث للمخلوقات الحية عندما يقل الماء؟', answer: 'قد تذبل بعض النباتات، وقد تنتقل الحيوانات بحثًا عن الماء والغذاء.', application: 'كيف يمكن أن يتغير شكل النبات إذا لم يحصل على ماء كافٍ؟', constraint: 'مجسم Meshy ثابت والنباتات الذابلة غير واضحة؛ تُعرض المقارنة والخط الزمني بصورة تخطيطية مستقلة أدناه.', labels: ['الماء', 'النباتات', 'الجفاف'], arCaption: 'في الجفاف يقل الماء، فقد تذبل النباتات.',
        hotspots: [{ id: 'water', label: 'الماء', position: '-0.356 -0.337 0.102', normal: '0.079 0.918 0.388' }, { id: 'dry', label: 'تربة جافة متشققة', position: '0.603 -0.164 0.069', normal: '-0.014 1 -0.009' }] },
      { id: 'pollution', number: '08', name: 'تلوّث البيئة', subtitle: 'بيئة تحتاج عنايتنا', description: 'قد تضر النفايات والملوثات بالماء والمخلوقات الحية. المحافظة على نظافة البيئة والتخلص السليم من النفايات يساعدان على حمايتها.', question: 'كيف يمكن للإنسان حماية هذه البيئة؟', answer: 'بعدم رمي النفايات في الماء، وتقليل التلوث، والمحافظة على نظافة البيئة.', application: 'ما تصرف بسيط تستطيع القيام به للمحافظة على الماء؟', constraint: 'المجسم الثابت لا يوضح النهر والنفايات بصورة كافية؛ استخدم المحاكاة التخطيطية المستقلة أدناه للمقارنة.', labels: ['الماء', 'الملوّثات', 'حماية البيئة'], arCaption: 'النفايات والملوثات قد تضر الماء والمخلوقات الحية.',
        hotspots: [{ id: 'factory', label: 'المصنع', position: '-0.175 0.057 -0.522', normal: '-0.545 0.075 0.835' }, { id: 'water', label: 'الماء', position: '0.124 -0.299 0.513', normal: '-0.003 0.999 0.042' }] },
      { id: 'leopard', number: '09', name: 'النمر العربي', subtitle: 'حماية الحياة الفطرية', description: 'النمر العربي مخلوق مهدد بالانقراض يعيش في بيئات جبلية. حماية موطنه والمخلوقات التي يتغذى عليها تساعد في المحافظة عليه.', question: 'ما الفرق بين المخلوق المهدد بالانقراض والمخلوق المنقرض؟', answer: 'المهدد بالانقراض ما زال موجودًا لكنه معرض للاختفاء، أما المنقرض فلم يعد له أفراد أحياء.', application: 'كيف يمكن لحماية الموطن الطبيعي أن تساعد النمر العربي؟', constraint: 'مسودة تحتاج مراجعة: بقع الفراء لا تبدو وريدات واضحة تمامًا وبعض الأطراف محجوبة. البطاقة مستقلة ولا تحدد مواضع على المجسم.', labels: ['النمر العربي', 'الموطن', 'الحماية'], arCaption: 'النمر العربي مهدد بالانقراض، وحماية موطنه تساعد على بقائه.',
        hotspots: [{ id: 'body', label: 'النمر العربي', position: '0.162 0.191 0.054', normal: '0.934 0.339 -0.112' }] },
    ],
  },
  {
    number: '٩', title: 'تغيرات الأرض الفجائية', shortTitle: 'تغيرات الأرض الفجائية', visualPackage: 'lesson-09',
    simulationUrl: '/simulations/g3-lesson09.html', simulationPreview: '/simulations/g3-lesson09-preview.png',
    visuals: [
      { src: '/lessons/lesson-09/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن تغيرات الأرض الفجائية' },
      { src: '/lessons/lesson-09/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة للدرس التاسع' },
      { src: '/lessons/lesson-09/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة للدرس التاسع' },
      { src: '/lessons/lesson-09/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس التاسع' },
    ],
    description: 'نتعرف على الزلازل والبراكين والانهيارات الأرضية بوصفها تغيرات سريعة قد تحدث على سطح الأرض.',
    models: [
      { id: 'earthquake', number: '01', total: '06', assetType: 'model', previewSrc: '/previews/earthquake.png', name: 'الزلزال', subtitle: 'اهتزاز مفاجئ في الأرض', description: 'الزلزال اهتزاز مفاجئ لسطح الأرض. يعرض النموذج أثرًا محتملًا للاهتزاز، ولا يمثل جميع أنواع الزلازل.', question: 'ما الذي يحدث لسطح الأرض عند وقوع زلزال؟', answer: 'يهتز سطح الأرض فجأة، وقد تتأثر الأشياء والمباني القريبة.', application: 'ما سلوك السلامة الذي يمكن مناقشته مع المعلم أثناء الزلزال؟', constraint: quality, labels: ['اهتزاز الأرض', 'سطح الأرض', 'تغير مفاجئ'], arCaption: 'الزلزال اهتزاز مفاجئ لسطح الأرض، وقد يؤثر في الطرق والمباني القريبة.',
        hotspots: [{ id: 'ground', label: 'سطح الأرض', position: '-0.129 0.098 0.135', normal: '0 1 0' }, { id: 'road', label: 'طريق انقسم بالاهتزاز', position: '0.134 0.125 -0.023', normal: '0 1 0' }, { id: 'soil', label: 'طبقة التربة', position: '0.119 0.06 0.145', normal: '0 0 1' }] },
      { id: 'volcano', number: '02', total: '06', assetType: 'model', previewSrc: '/previews/volcano.png', name: 'البركان', subtitle: 'فتحة في سطح الأرض', description: 'البركان فتحة أو شق في سطح الأرض قد تخرج منه مواد صخرية منصهرة. النموذج مقطع تعليمي مبسط لمسارها.', question: 'ما الذي قد يخرج من البركان؟', answer: 'قد تخرج مواد ساخنة من باطن الأرض، مثل الصهارة أو اللابة عند وصولها إلى السطح.', application: 'كيف نفرق بين الصهارة واللابة في النموذج؟', constraint: quality, labels: ['فوهة البركان', 'مواد ساخنة', 'سطح الأرض'], arCaption: 'تصعد الصهارة من باطن الأرض، وعندما تخرج من الفوهة تُسمّى لابة.',
        hotspots: [{ id: 'crater', label: 'فوهة البركان', position: '0 0.247 0.004', normal: '-0.087 0.755 0.65' }, { id: 'vent', label: 'مسار الصهارة', position: '0 0.154 0.015', normal: '-0.259 -0.021 0.966' }, { id: 'magma', label: 'صهارة تحت السطح', position: '0.048 0.053 0.009', normal: '0.653 0.565 0.505' }] },
      { id: 'landslide', number: '03', total: '06', assetType: 'model', previewSrc: '/previews/landslide.png', name: 'الانهيار الأرضي', subtitle: 'حركة التربة والصخور', description: 'الانهيار الأرضي حركة سريعة للتربة أو الصخور إلى أسفل المنحدر بفعل الجاذبية.', question: 'في أي اتجاه تتحرك المواد غالبًا في الانهيار الأرضي؟', answer: 'تتحرك التربة أو الصخور إلى أسفل المنحدر بفعل الجاذبية.', application: 'لماذا قد يكون المنحدر عاملًا مهمًا في المشهد؟', constraint: quality, labels: ['منحدر', 'تربة وصخور', 'حركة إلى أسفل'], arCaption: 'تتحرك التربة والصخور بسرعة إلى أسفل المنحدر بفعل الجاذبية.',
        hotspots: [{ id: 'slope', label: 'منحدر', position: '0.155 0.078 0.18', normal: '0 0 1' }, { id: 'rocks', label: 'صخور وتربة تنزلق', position: '-0.182 0.07 -0.023', normal: '0.008 -0.342 0.94' }] },
      { id: 'magma', number: '04', total: '06', assetType: 'model', previewSrc: '/previews/magma.png', name: 'الصهارة', subtitle: 'صخور منصهرة داخل الأرض', description: 'الصهارة مواد صخرية منصهرة توجد تحت سطح الأرض. يعرض النموذج مقطعًا تعليميًا مبسطًا.', question: 'أين توجد الصهارة في النموذج؟', answer: 'توجد الصهارة تحت سطح الأرض، قبل أن تصل إلى الخارج.', application: 'ما الفرق بين الصهارة واللابة؟', constraint: quality, labels: ['باطن الأرض', 'صخور منصهرة', 'تحت السطح'], arCaption: 'الصهارة صخور منصهرة توجد تحت سطح الأرض.',
        hotspots: [{ id: 'magma', label: 'الصهارة', position: '0 0.063 0.173', normal: '0.196 0.603 0.773' }, { id: 'surface', label: 'سطح الأرض', position: '0 0.124 0.023', normal: '0 1 0' }] },
      { id: 'lava', number: '05', total: '06', assetType: 'model', previewSrc: '/previews/lava.png', name: 'اللابة', subtitle: 'صخور منصهرة على السطح', description: 'اللابة هي الصهارة بعد خروجها إلى سطح الأرض. استخدم النموذج للمقارنة مع نموذج الصهارة.', question: 'متى نسمّي الصهارة لابة؟', answer: 'عندما تخرج الصهارة إلى سطح الأرض نسمّيها لابة.', application: 'قارن بين مكان الصهارة ومكان اللابة.', constraint: quality, labels: ['سطح الأرض', 'مادة ساخنة', 'خروج الصهارة'], arCaption: 'اللابة هي الصهارة بعد خروجها إلى سطح الأرض.',
        hotspots: [{ id: 'lava', label: 'لابة على السطح', position: '0 0.061 -0.001', normal: '-0.011 0.586 0.81' }, { id: 'ground', label: 'سطح الأرض', position: '-0.047 0.049 0.18', normal: '0 0 1' }] },
      { id: 'earth-changes-summary', number: '06', total: '06', assetType: 'model', previewSrc: '/previews/earth-changes-summary.png', name: 'خلاصة تغيرات الأرض', subtitle: 'مقارنة النماذج', description: 'مجسم مقارن يجمع أمثلة من تغيرات الأرض الفجائية في قاعدة عرض واحدة.', question: 'ما أوجه التشابه بين هذه التغيرات؟', answer: 'كلها تغيرات سريعة قد تؤثر في سطح الأرض، لكنها تختلف في أسبابها وصورتها.', application: 'رتب النماذج بحسب مكان حدوث التغير: داخل الأرض أو على سطحها.', constraint: quality, labels: ['زلزال', 'بركان', 'انهيار أرضي'], arCaption: 'الزلزال والبركان والانهيار الأرضي تغيرات سريعة في سطح الأرض.',
        hotspots: [{ id: 'quake', label: 'زلزال', position: '-0.548 0.099 0.045', normal: '1 0 0' }, { id: 'volcano', label: 'بركان', position: '0 0.166 0.016', normal: '0.259 -0.021 0.966' }, { id: 'slide', label: 'انهيار أرضي', position: '0.556 0.144 0.155', normal: '-0.557 0.059 0.828' }] },
    ],
  },
  {
    number: '١٠', title: 'التجوية والتعرية', shortTitle: 'التجوية والتعرية', visualPackage: 'lesson-10',
    simulationUrl: '/simulations/g3-lesson10.html', simulationPreview: '/simulations/g3-lesson10-preview.png',
    visuals: [
      { src: '/lessons/lesson-10/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن التجوية والتعرية' },
      { src: '/lessons/lesson-10/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة للدرس العاشر' },
      { src: '/lessons/lesson-10/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة للدرس العاشر' },
      { src: '/lessons/lesson-10/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس العاشر' },
    ],
    description: 'نميز بين التجوية التي تفتت الصخور والتعرية التي تنقل الفتات من مكان إلى آخر ثم الترسيب.',
    models: [
      { id: 'ice-weathering', number: '01', total: '07', assetType: 'model', previewSrc: '/previews/ice-weathering.png', name: 'التجوية بالجليد', subtitle: 'الماء داخل الشقوق', description: 'قد يؤدي تجمد الماء داخل شقوق الصخور إلى الضغط عليها وتوسيع الشقوق تدريجيًا.', question: 'كيف يمكن للجليد أن يسهم في تجوية الصخور؟', answer: 'يتمدد الماء عند تجمده داخل الشق، فيضغط على الصخر ويساعد على اتساع الشق.', application: 'تتبع مراحل الماء والشق في النموذج.', constraint: quality, labels: ['ماء', 'جليد', 'شق الصخر'], arCaption: 'يتمدد الماء عند تجمده داخل الشق، فيضغط على الصخر ويوسّع الشق.',
        hotspots: [{ id: 'ice', label: 'جليد في الشق', position: '0 0.123 0.082', normal: '0 0.121 0.993' }, { id: 'rock', label: 'صخر', position: '-0.105 0.094 0.095', normal: '-0.124 0.222 0.967' }] },
      { id: 'root-weathering', number: '02', total: '07', assetType: 'model', previewSrc: '/previews/root-weathering.png', name: 'التجوية بالجذور', subtitle: 'نمو الجذر في الشق', description: 'قد تنمو جذور النباتات داخل شقوق الصخور، ومع نموها تساعد على اتساع الشق بمرور الوقت.', question: 'كيف تؤثر الجذور في شقوق الصخور؟', answer: 'تنمو الجذور داخل الشق وقد تضغط على الصخر، فتساعد على اتساعه.', application: 'ما التغير الذي تتوقعه إذا ازداد حجم الجذر؟', constraint: quality, labels: ['جذر', 'شق الصخر', 'نمو النبات'], arCaption: 'تنمو الجذور داخل شق الصخر وتضغط عليه، فيتسع الشق بمرور الوقت.',
        hotspots: [{ id: 'plant', label: 'نبات', position: '0 0.252 0.049', normal: '0.1 -0.918 0.383' }, { id: 'root', label: 'جذر داخل الشق', position: '0 0.087 0.018', normal: '-0.79 0.05 0.611' }, { id: 'rock', label: 'صخر', position: '-0.091 0.122 0.09', normal: '-0.124 0.222 0.967' }] },
      { id: 'rock-fragments', number: '03', total: '07', assetType: 'model', previewSrc: '/previews/rock-fragments.png', name: 'فتات الصخور', subtitle: 'ناتج التجوية', description: 'التجوية قد تحول الصخور الكبيرة إلى قطع أصغر تسمى فتات الصخور، من دون اشتراط انتقالها من مكانها.', question: 'ما الذي ينتج عن تفتت الصخور؟', answer: 'ينتج فتات صخري أصغر حجمًا.', application: 'كيف تفرق بين التجوية والتعرية في هذا المشهد؟', constraint: quality, labels: ['صخر كبير', 'قطع صغيرة', 'تفتت'], arCaption: 'التجوية تفتت الصخور الكبيرة إلى قطع أصغر تُسمّى فتات الصخور.',
        hotspots: [{ id: 'big', label: 'صخر كبير', position: '0.128 0.123 0.071', normal: '0.278 0.242 0.93' }, { id: 'small', label: 'قطع صغيرة (فتات)', position: '-0.144 0.047 0.045', normal: '-0.105 0.988 -0.11' }] },
      { id: 'water-erosion', number: '04', total: '07', assetType: 'model', previewSrc: '/previews/water-erosion.png', name: 'التعرية بالماء', subtitle: 'نقل الفتات بالماء', description: 'قد ينقل الماء الجاري فتات الصخور والتربة من مكان إلى آخر. هذه العملية تسمى التعرية بالماء.', question: 'ماذا ينقل الماء الجاري؟', answer: 'قد ينقل فتات الصخور والتربة من مكان إلى آخر.', application: 'حدد في النموذج مكان المصدر ومكان انتقال الفتات.', constraint: quality, labels: ['ماء جارٍ', 'تربة', 'نقل الفتات'], arCaption: 'ينقل الماء الجاري فتات الصخور والتربة من مكان إلى آخر.',
        hotspots: [{ id: 'water', label: 'ماء جارٍ', position: '0 0.043 0.024', normal: '0 1 0' }, { id: 'frag', label: 'فتات ينقله الماء', position: '-0.135 0.055 0.06', normal: '0.548 0.832 0.088' }, { id: 'soil', label: 'تربة', position: '-0.144 0.033 0.156', normal: '0.112 0.994 -0.01' }] },
      { id: 'wind-erosion', number: '05', total: '07', assetType: 'model', previewSrc: '/previews/wind-erosion.png', name: 'التعرية بالرياح', subtitle: 'نقل الفتات بالهواء', description: 'قد تحمل الرياح بعض حبيبات التربة وفتات الصخور وتنقلها إلى أماكن أخرى.', question: 'كيف تسهم الرياح في التعرية؟', answer: 'تنقل الرياح بعض حبيبات التربة وفتات الصخور من مكان إلى آخر.', application: 'ماذا يمكن أن يحدث للفتات عندما تضعف الرياح؟', constraint: quality, labels: ['رياح', 'حبيبات', 'انتقال'], arCaption: 'تحمل الرياح حبيبات التربة الخفيفة وتنقلها إلى أماكن أخرى.',
        hotspots: [{ id: 'dune', label: 'كثيب رملي', position: '-0.139 0.08 0.036', normal: '-0.146 0.935 0.322' }, { id: 'grains', label: 'حبيبات تحملها الرياح', position: '0.112 0.083 -0.023', normal: '-0.294 0.363 0.884' }] },
      { id: 'deposition', number: '06', total: '07', assetType: 'model', previewSrc: '/previews/deposition.png', name: 'الترسيب', subtitle: 'استقرار الفتات', description: 'عندما تتوقف عوامل النقل أو تضعف قد يستقر فتات الصخور والتربة في مكان جديد، وتسمى هذه العملية الترسيب.', question: 'متى يحدث الترسيب؟', answer: 'يحدث عندما يستقر الفتات بعد أن تضعف أو تتوقف وسيلة نقله.', application: 'توقع أين قد يتجمع الفتات في نهاية المسار.', constraint: quality, labels: ['فتات منقول', 'استقرار', 'مكان جديد'], arCaption: 'عندما يضعف الماء أو الرياح يستقر الفتات في مكان جديد، وهذا هو الترسيب.',
        hotspots: [{ id: 'settled', label: 'فتات استقر', position: '0.078 0.053 0.134', normal: '0.366 0.928 0.07' }, { id: 'water', label: 'ماء', position: '-0.161 0.043 0.021', normal: '0 1 0' }, { id: 'sediment', label: 'رواسب', position: '0.131 0.053 -0.004', normal: '-0.538 0.415 0.734' }] },
      { id: 'weathering-summary', number: '07', total: '07', assetType: 'model', previewSrc: '/previews/weathering-summary.png', name: 'خلاصة التجوية والتعرية', subtitle: 'من التفتت إلى الترسيب', description: 'مجسم مقارن يوضح تسلسلًا تعليميًا من تجوية الصخور إلى نقل الفتات ثم ترسيبه.', question: 'ما الفرق بين التجوية والتعرية والترسيب؟', answer: 'التجوية تفتت الصخور، والتعرية تنقل الفتات، والترسيب يجعله يستقر في مكان جديد.', application: 'تتبع مسار قطعة صخرية عبر المراحل الثلاث.', constraint: quality, labels: ['تجوية', 'تعرية', 'ترسيب'], arCaption: 'التجوية تفتت الصخور، والتعرية تنقل الفتات، والترسيب يجعله يستقر.',
        hotspots: [{ id: 'w', label: 'تجوية', position: '-0.567 0.07 0.081', normal: '0.293 0.938 0.186' }, { id: 'e', label: 'تعرية', position: '0 0.043 0.039', normal: '0 1 0' }, { id: 'd', label: 'ترسيب', position: '0.547 0.043 0.039', normal: '0 1 0' }] },
    ],
  },
  {
    number: '١١', title: 'التربة', shortTitle: 'التربة', visualPackage: 'lesson-11',
    simulationUrl: '/simulations/g3-lesson11.html', simulationPreview: '/simulations/g3-lesson11-preview.png',
    visuals: [
      { src: '/lessons/lesson-11/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن التربة' },
      { src: '/lessons/lesson-11/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة للدرس الحادي عشر' },
      { src: '/lessons/lesson-11/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة للدرس الحادي عشر' },
      { src: '/lessons/lesson-11/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس الحادي عشر' },
    ],
    description: 'نستكشف طبقات التربة ومكوناتها وبعض أنواعها ودور الدبال في التربة.',
    models: [
      { id: 'soil-layers', number: '01', total: '06', assetType: 'model', previewSrc: '/previews/soil-layers.png', name: 'طبقات التربة', subtitle: 'من السطح إلى الأسفل', description: 'تتكون التربة من طبقات تختلف في اللون والمكونات. يوضح النموذج ترتيبًا تعليميًا لا سماكات حقيقية.', question: 'هل تبدو طبقات التربة متماثلة؟', answer: 'لا، قد تختلف الطبقات في اللون والمكونات والمواد الموجودة فيها.', application: 'قارن بين الطبقة السطحية والطبقات الأعمق.', constraint: quality, labels: ['طبقة سطحية', 'طبقات أعمق', 'تربة'], arCaption: 'تتكون التربة من طبقات تختلف في اللون والمكونات.',
        hotspots: [{ id: 'top', label: 'طبقة سطحية', position: '-0.167 0.175 0.165', normal: '0 0 1' }, { id: 'sub', label: 'طبقة تحت السطح', position: '-0.169 0.105 0.167', normal: '0.779 -0.46 0.425' }, { id: 'bed', label: 'الصخر الأم', position: '-0.172 0.044 0.165', normal: '0 0 1' }] },
      { id: 'humus', number: '02', total: '06', assetType: 'model', previewSrc: '/previews/humus.png', name: 'الدبال', subtitle: 'مواد عضوية متحللة', description: 'الدبال مادة داكنة تتكون من بقايا نباتات وحيوانات تحللت، وتمثل الأوراق في النموذج مراحل مبكرة من التحلل.', question: 'من أين يتكون الدبال؟', answer: 'يتكون من بقايا مخلوقات حية تحللت في التربة.', application: 'لماذا قد يكون لون الدبال داكنًا؟', constraint: quality, labels: ['بقايا عضوية', 'تحلل', 'مادة داكنة'], arCaption: 'الدبال مادة داكنة تتكون من بقايا نباتات وحيوانات تحللت.',
        hotspots: [{ id: 'leaves', label: 'أوراق تتحلل', position: '-0.109 0.046 0.12', normal: '-0.179 0.974 0.139' }, { id: 'humus', label: 'دبال داكن', position: '0.138 0.034 0.126', normal: '0.062 0.996 0.06' }] },
      { id: 'sandy-soil', number: '03', total: '06', assetType: 'model', previewSrc: '/previews/sandy-soil.png', name: 'التربة الرملية', subtitle: 'حبيبات أكبر نسبيًا', description: 'تظهر في النموذج حبيبات التربة الرملية بصورة تعليمية مبسطة، ويمكن مقارنتها بمواد تربة أخرى.', question: 'كيف تبدو حبيبات التربة الرملية؟', answer: 'تبدو حبيباتها منفصلة وواضحة نسبيًا، وقد تكون أكبر من حبيبات الطين.', application: 'قارن مرور الماء في التربة الرملية بأنواع التربة الأخرى.', constraint: quality, labels: ['رمل', 'حبيبات', 'مسامات'], arCaption: 'حبيبات التربة الرملية أكبر نسبيًا، فيتسرب الماء بينها بسرعة.',
        hotspots: [{ id: 'sand', label: 'حبيبات رملية', position: '0 0.101 0.073', normal: '0 0.633 0.774' }] },
      { id: 'clay-soil', number: '04', total: '06', assetType: 'model', previewSrc: '/previews/clay-soil.png', name: 'التربة الطينية', subtitle: 'حبيبات دقيقة', description: 'يوضح النموذج التربة الطينية بصورة مبسطة؛ حبيباتها دقيقة ويمكن مقارنتها بالتربة الرملية.', question: 'كيف تختلف التربة الطينية عن الرملية؟', answer: 'حبيبات التربة الطينية أدق وأكثر تقاربًا من حبيبات التربة الرملية.', application: 'ما أثر تقارب الحبيبات في حركة الماء؟', constraint: quality, labels: ['طين', 'حبيبات دقيقة', 'تقارب'], arCaption: 'حبيبات التربة الطينية دقيقة ومتقاربة، فتحتفظ بالماء مدة أطول.',
        hotspots: [{ id: 'clay', label: 'تربة طينية', position: '0 0.046 0.128', normal: '0 0.795 0.606' }] },
      { id: 'agricultural-soil', number: '05', total: '06', assetType: 'model', previewSrc: '/previews/agricultural-soil.png', name: 'التربة الزراعية', subtitle: 'تربة مناسبة للنبات', description: 'التربة الزراعية في النموذج تمثيل تعليمي يجمع فكرة التربة والمواد العضوية اللازمة لنمو النبات، وليست تحليلًا مخبريًا لنوع محدد.', question: 'ما الذي يساعد النبات على النمو في التربة؟', answer: 'تحتاج النباتات إلى تربة مناسبة وماء وضوء، وقد تفيد المواد العضوية في التربة.', application: 'ما المكونات التي يمكن ملاحظتها في نموذج التربة الزراعية؟', constraint: quality, labels: ['تربة', 'نبات', 'مواد عضوية'], arCaption: 'التربة الزراعية تحتوي على مواد عضوية تساعد النباتات على النمو.',
        hotspots: [{ id: 'agri', label: 'تربة زراعية', position: '0 0.069 0.1', normal: '0 0.677 0.736' }] },
      { id: 'soil-summary', number: '06', total: '06', assetType: 'model', previewSrc: '/previews/soil-summary.png', name: 'خلاصة أنواع التربة', subtitle: 'مقارنة تعليمية', description: 'مجسم مقارن يجمع طبقات التربة والدبال وأمثلة من أنواع التربة في مشهد واحد.', question: 'ما أوجه الاختلاف بين أنواع التربة؟', answer: 'تختلف في حجم الحبيبات وموادها وقدرتها على الاحتفاظ بالماء.', application: 'اختر نوع التربة الذي تريد مقارنته بالتربة الزراعية واذكر سببًا.', constraint: quality, labels: ['طبقات التربة', 'الدبال', 'أنواع التربة'], arCaption: 'تختلف أنواع التربة في حجم الحبيبات وقدرتها على الاحتفاظ بالماء.',
        hotspots: [{ id: 'sandy', label: 'تربة رملية', position: '-0.536 0.081 0.09', normal: '0 0.677 0.736' }, { id: 'clay', label: 'تربة طينية', position: '0 0.093 0.08', normal: '0 0.643 0.766' }, { id: 'agri', label: 'تربة زراعية', position: '0.538 0.105 0.07', normal: '0 0.633 0.774' }] },
    ],
  },

  // ══════════════════════════════════════════════════
  //  الصف الخامس الابتدائي
  // ══════════════════════════════════════════════════
  {
    number: '٨', title: 'التغيرات في الأنظمة البيئية', shortTitle: 'الأنظمة البيئية', grade: 'خامس',
    simulationUrl: '/simulations/g5-lesson08.html',
    description: 'نستكشف كيف تتغيّر الأنظمة البيئية بالتعاقب الطبيعي والإجراءات البشرية، ونتعرف على حلقات نمو الشجرة والمها العربي.',
    visualPackage: 'lesson-g5-08',
    visuals: [
      { src: '/lessons/lesson-g5-08/infographic.png', title: 'ملخص بصري للدرس', alt: 'ملخص بصري عن التغيرات في الأنظمة البيئية' },
      { src: '/lessons/lesson-g5-08/01_scene.png', title: 'المشهد ١ — اللغز في الوادي', alt: 'مشهد القصة المصورة الأول' },
      { src: '/lessons/lesson-g5-08/02_scene.png', title: 'المشهد ٢ — رسالة من جذع شجرة', alt: 'مشهد القصة المصورة الثاني' },
      { src: '/lessons/lesson-g5-08/03_scene.png', title: 'المشهد ٣ — بداية على صخور جرداء', alt: 'مشهد القصة المصورة الثالث' },
      { src: '/lessons/lesson-g5-08/04_scene.png', title: 'المشهد ٤ — أول الزوار', alt: 'مشهد القصة المصورة الرابع' },
      { src: '/lessons/lesson-g5-08/05_scene.png', title: 'المشهد ٥ — الأرض تتغير', alt: 'مشهد القصة المصورة الخامس' },
      { src: '/lessons/lesson-g5-08/06_scene.png', title: 'المشهد ٦ — غابة ناضجة', alt: 'مشهد القصة المصورة السادس' },
      { src: '/lessons/lesson-g5-08/07_scene.png', title: 'المشهد ٧ — عودة الحياة', alt: 'مشهد القصة المصورة السابع' },
      { src: '/lessons/lesson-g5-08/08_scene.png', title: 'المشهد ٨ — قرار يحمي الحياة', alt: 'مشهد القصة المصورة الثامن' },
    ],
    models: [
      { id: 'g5-bare-rocks', number: '01', total: '08', assetType: 'model', previewSrc: '/previews/g5-bare-rocks.png', name: 'الصخور الجرداء', subtitle: 'بداية التعاقب الطبيعي', description: 'الصخور الجرداء نقطة البداية في التعاقب الأولي؛ لا تربة ولا نبات. ببطء تستوطنها الأنواع الرائدة وتبدأ التربة في التكوّن.', question: 'لماذا لا تنمو النباتات مباشرة على الصخور الجرداء؟', answer: 'لأنه لا توجد تربة كافية أو مواد مغذية تدعم نموها في البداية.', application: 'ما المخلوق الأول الذي تتوقع أن يستوطن هذه الصخور؟', constraint: quality, labels: ['صخور', 'بداية التعاقب', 'لا تربة'], arCaption: 'الصخور الجرداء بداية التعاقب الأولي: لا تربة ولا نباتات بعد.',
        hotspots: [{ id: 'rocks', label: 'صخور جرداء', position: '0 0.049 -0.016', normal: '-0.15 0.423 0.893' }, { id: 'base', label: 'سطح صخري بلا تربة', position: '-0.123 0.026 0.09', normal: '0 1 0' }] },
      { id: 'g5-pioneer-species', number: '02', total: '08', assetType: 'model', previewSrc: '/previews/g5-pioneer-species.png', name: 'الأنواع الرائدة', subtitle: 'أول المستوطنين', description: 'الأنواع الرائدة كالأشنات والطحالب هي أول من يستوطن بيئة جديدة، وتساعد على تكوين طبقة رقيقة من التربة تهيئ المكان لمجيء نباتات أخرى.', question: 'ما دور الأنواع الرائدة في التعاقب الطبيعي؟', answer: 'تساعد على تكوين التربة وتهيئة البيئة لمجيء مخلوقات أكثر تعقيدًا.', application: 'لماذا لا تستطيع النباتات الكبيرة أن تكون الأنواع الرائدة؟', constraint: quality, labels: ['أشنات', 'طحالب', 'تكوين التربة'], arCaption: 'الأشنات والطحالب أول من يستوطن الصخور، وتساعد على تكوين التربة.',
        hotspots: [{ id: 'lichen', label: 'أشنات وطحالب', position: '-0.086 0.037 -0.022', normal: '0 0.816 0.577' }, { id: 'rocks', label: 'صخور', position: '0 0.068 0.081', normal: '-0.167 0.305 0.938' }, { id: 'soil', label: 'تربة تتكوّن', position: '0.132 0.029 0.076', normal: '0 1 0' }] },
      { id: 'g5-grasses-shrubs', number: '03', total: '08', assetType: 'model', previewSrc: '/previews/g5-grasses-shrubs.png', name: 'الأعشاب والشجيرات', subtitle: 'مرحلة وسيطة في التعاقب', description: 'بعد توطّن الأنواع الرائدة وتكوّن التربة، تظهر الأعشاب والشجيرات في مرحلة وسيطة من التعاقب وتوفر غذاءً وموطنًا لحيوانات جديدة.', question: 'ما المرحلة التي تأتي بعد الأنواع الرائدة في التعاقب؟', answer: 'مرحلة الأعشاب والشجيرات ثم الأشجار الصغيرة.', application: 'ما الحيوانات التي قد تعيش في مرحلة الأعشاب والشجيرات؟', constraint: quality, labels: ['أعشاب', 'شجيرات', 'تعاقب وسطي'], arCaption: 'بعد تكوّن التربة تظهر الأعشاب والشجيرات، وتوفر غذاءً ومأوى لحيوانات جديدة.',
        hotspots: [{ id: 'grass', label: 'أعشاب', position: '-0.046 0.056 0.081', normal: '0.552 0.812 -0.188' }, { id: 'shrub', label: 'شجيرة', position: '0.019 0.089 0.091', normal: '-0.121 0.114 0.986' }] },
      { id: 'g5-climax-community', number: '04', total: '08', assetType: 'model', previewSrc: '/previews/g5-climax-community.png', name: 'مجتمع الذروة', subtitle: 'مرحلة الاستقرار', description: 'مجتمع الذروة المرحلة الأخيرة والمستقرة في التعاقب الطبيعي، حيث تعيش الكائنات في توازن نسبي ضمن بيئة ناضجة ومتنوعة.', question: 'ما المقصود بمجتمع الذروة؟', answer: 'مرحلة الاستقرار النسبي في التعاقب، حيث يظل المجتمع البيئي متوازنًا لفترات طويلة.', application: 'ما الذي قد يحدث إذا تعرّض مجتمع الذروة لاضطراب كبير؟', constraint: quality, labels: ['استقرار', 'توازن', 'نظام بيئي ناضج'], arCaption: 'مجتمع الذروة المرحلة الأخيرة المستقرة في التعاقب الطبيعي.',
        hotspots: [{ id: 'trees', label: 'أشجار ناضجة', position: '0.015 0.27 0.035', normal: '-0.075 0.99 -0.119' }, { id: 'ground', label: 'أرض الغابة', position: '0.093 0.061 0.089', normal: '0 1 0' }] },
      { id: 'g5-secondary-succession', number: '05', total: '08', assetType: 'model', previewSrc: '/previews/g5-secondary-succession.png', name: 'التعاقب الثانوي', subtitle: 'عودة الحياة بعد اضطراب', description: 'يحدث التعاقب الثانوي عندما يتعرض نظام بيئي لاضطراب جزئي كحريق أو قطع أشجار، فتعود الحياة أسرع من الأولي لأن التربة موجودة.', question: 'لماذا يكون التعاقب الثانوي أسرع من الأولي؟', answer: 'لأن التربة موجودة بالفعل، مما يساعد الكائنات على العودة بسرعة أكبر.', application: 'ما مثال على حدث يمكن أن يؤدي إلى تعاقب ثانوي؟', constraint: quality, labels: ['اضطراب', 'تربة موجودة', 'عودة أسرع'], arCaption: 'بعد حريق أو قطع أشجار تعود الحياة أسرع، لأن التربة ما زالت موجودة.',
        hotspots: [{ id: 'dead', label: 'أشجار تضررت', position: '-0.078 0.193 -0.049', normal: '0 0.035 0.999' }, { id: 'new', label: 'نباتات جديدة', position: '-0.058 0.11 0.079', normal: '0 0.404 0.915' }, { id: 'soil', label: 'التربة باقية', position: '0 0.042 0.123', normal: '0 0 1' }] },
      { id: 'g5-tree-rings', number: '06', total: '08', assetType: 'model', previewSrc: '/previews/g5-tree-rings.png', name: 'حلقات نمو الشجرة', subtitle: 'سجل الزمن في الخشب', description: 'تتكون حلقة جديدة في جذع الشجرة كل عام في معظم أنواع الأشجار. عدد الحلقات يدل على عمر الشجرة، وسمكها يدل على ظروف النمو.', question: 'كيف يمكن معرفة عمر الشجرة من جذعها؟', answer: 'بعدّ عدد الحلقات الظاهرة في مقطعها؛ كل حلقة تمثل سنة واحدة عادةً.', application: 'ماذا قد تعني حلقة عريضة وأخرى ضيقة في السجل؟', constraint: quality, labels: ['حلقات الخشب', 'عمر الشجرة', 'ظروف النمو'], arCaption: 'تتكون في الجذع حلقة نمو كل عام عادةً، فعدد الحلقات يدل على عمر الشجرة.',
        hotspots: [{ id: 'ring', label: 'حلقة نمو', position: '0.076 0.04 0.057', normal: '0 1 0' }, { id: 'center', label: 'المركز: أقدم جزء', position: '0 0.041 -0.001', normal: '0 1 0' }, { id: 'bark', label: 'اللحاء', position: '0 0.015 0.124', normal: '0 0 1' }] },
      { id: 'g5-beaver-dam', number: '07', total: '08', assetType: 'model', previewSrc: '/previews/g5-beaver-dam.png', name: 'سد القندس', subtitle: 'مهندس البيئة', description: 'يبني القندس سدودًا من الأشجار والأغصان مغيّرًا مجرى الماء وموطنه، وخالقًا بيئة مائية جديدة تعيش فيها مخلوقات أخرى.', question: 'كيف يغير القندس بيئته ببناء السد؟', answer: 'يبطئ جريان الماء ويخلق بركة تصبح موطنًا لمخلوقات مائية متنوعة.', application: 'ما مخلوقات أخرى تستفيد من وجود سد القندس في البيئة؟', constraint: quality, labels: ['أشجار مقطوعة', 'سد', 'بركة ماء'], arCaption: 'يبني القندس سدًا من الأغصان يبطئ جريان الماء ويكوّن بركة لمخلوقات أخرى.',
        hotspots: [{ id: 'dam', label: 'سد من الأغصان', position: '0 0.08 0.037', normal: '0.446 0.601 0.663' }, { id: 'water', label: 'ماء', position: '-0.127 0.049 0.015', normal: '0 1 0' }] },
      { id: 'g5-arabian-oryx', number: '08', total: '08', assetType: 'visual', previewSrc: '/previews/g5-arabian-oryx.png', name: 'المها العربي', subtitle: 'نجاح في إنقاذ نوع مهدد', description: 'المها العربي حيوان كان مهددًا بالانقراض في البرية، لكن برامج الحماية والتكاثر في الأسر أسهمت في إعادة أعداده بنجاح.', question: 'ما الذي يميز المها العربي في قصة حماية الحياة البرية؟', answer: 'انقرض في البرية ثم أُعيد توطينه بنجاح عبر برامج تكاثر منظمة في الأسر.', application: 'ما البرامج والإجراءات التي يمكن أن تساعد الأنواع المهددة؟', constraint: visualConstraint, labels: ['مهدد بالانقراض', 'إعادة توطين', 'حماية الحياة البرية'], arCaption: 'انقرض المها العربي في البرية، ثم أُعيد توطينه عبر برامج الحماية والإكثار.' },
    ],
  },
  {
    number: '٩', title: 'معالم سطح الأرض', shortTitle: 'معالم سطح الأرض', grade: 'خامس',
    simulationUrl: '/simulations/g5-lesson09.html',
    description: 'نستكشف الزلازل والبراكين والانهيارات الأرضية وفهم أسبابها وآثارها على سطح الأرض.',
    visualPackage: 'lesson-g5-09',
    visuals: [
      { src: '/lessons/lesson-g5-09/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن تغيرات الأرض الفجائية للصف الخامس' },
      { src: '/lessons/lesson-g5-09/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة' },
      { src: '/lessons/lesson-g5-09/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة' },
      { src: '/lessons/lesson-g5-09/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس' },
    ],
    models: [
      { id: 'g5-earthquake', number: '01', total: '06', assetType: 'model', previewSrc: '/previews/g5-earthquake.png', name: 'الزلزال', subtitle: 'اهتزاز مفاجئ في القشرة الأرضية', description: 'الزلزال اهتزاز مفاجئ لصفائح القشرة الأرضية؛ تتولّد عنه موجات تنتشر عبر الأرض وقد تُحدث تشققات في السطح.', question: 'ما الذي يسبب حدوث الزلزال؟', answer: 'تحرك وتصادم صفائح القشرة الأرضية يُنتج قوى ضغط وشد تُفرز موجات زلزالية.', application: 'كيف يمكن للتغير المفاجئ في الأرض أن يؤثر في البيئة والمجتمعات؟', constraint: quality, labels: ['صفائح أرضية', 'موجات زلزالية', 'تشققات'], arCaption: 'ينتج الزلزال عن حركة صفائح القشرة الأرضية، وقد يسبب تشققات في السطح.',
        hotspots: [{ id: 'ground', label: 'سطح الأرض', position: '-0.129 0.098 0.135', normal: '0 1 0' }, { id: 'road', label: 'طريق انقسم بالاهتزاز', position: '0.134 0.125 -0.023', normal: '0 1 0' }, { id: 'soil', label: 'طبقة التربة', position: '0.119 0.06 0.145', normal: '0 0 1' }] },
      { id: 'g5-volcano', number: '02', total: '06', assetType: 'model', previewSrc: '/previews/g5-volcano.png', name: 'البركان', subtitle: 'فتحة تُفرز الصهارة', description: 'البركان فتحة أو شق في القشرة الأرضية تخرج منه الصهارة والغازات والرماد. يكشف النموذج المقطعي مسار الصهارة من الداخل.', question: 'ما الفرق بين الصهارة واللابة؟', answer: 'الصهارة صخور منصهرة داخل الأرض، واللابة هي الصهارة ذاتها بعد خروجها إلى السطح.', application: 'ما الآثار البيئية التي قد تخلّفها ثورة بركانية على البيئة المحيطة؟', constraint: quality, labels: ['فوهة البركان', 'صهارة', 'غازات وأبخرة'], arCaption: 'يخرج من البركان الصهارة والغازات والرماد، وتُسمّى الصهارة على السطح لابة.',
        hotspots: [{ id: 'crater', label: 'فوهة البركان', position: '0 0.247 0.004', normal: '-0.087 0.755 0.65' }, { id: 'vent', label: 'مسار الصهارة', position: '0 0.154 0.015', normal: '-0.259 -0.021 0.966' }, { id: 'magma', label: 'صهارة تحت السطح', position: '0.048 0.053 0.009', normal: '0.653 0.565 0.505' }] },
      { id: 'g5-landslide', number: '03', total: '06', assetType: 'model', previewSrc: '/previews/g5-landslide.png', name: 'الانهيار الأرضي', subtitle: 'حركة الكتل نحو الأسفل', description: 'الانهيار الأرضي حركة سريعة للكتل الصخرية والتربة نحو أسفل المنحدر بفعل الجاذبية، وقد يُحفزه المطر أو الزلزال أو ضعف التربة.', question: 'ما العوامل التي قد تزيد من خطر الانهيار الأرضي؟', answer: 'الأمطار الغزيرة وضعف التربة والهزات الزلزالية وقطع الغطاء النباتي.', application: 'كيف يمكن للنباتات أن تقلل من خطر الانهيار الأرضي على المنحدرات؟', constraint: quality, labels: ['منحدر', 'جاذبية', 'كتل صخرية'], arCaption: 'تنحدر الكتل الصخرية والتربة بفعل الجاذبية، وقد يحفزها المطر أو الزلزال.',
        hotspots: [{ id: 'slope', label: 'منحدر', position: '0.155 0.078 0.18', normal: '0 0 1' }, { id: 'rocks', label: 'صخور وتربة تنزلق', position: '-0.182 0.07 -0.023', normal: '0.008 -0.342 0.94' }] },
      { id: 'g5-magma', number: '04', total: '06', assetType: 'model', previewSrc: '/previews/g5-magma.png', name: 'الصهارة', subtitle: 'صخور منصهرة في باطن الأرض', description: 'الصهارة صخور منصهرة ذات حرارة عالية جدًا توجد في الوشاح ومناطق الصهر تحت القشرة. النموذج مقطع تعليمي مبسط.', question: 'أين توجد الصهارة في باطن الأرض؟', answer: 'تتكوّن الصهارة في الوشاح وفي مناطق تقابل الصفائح الأرضية، أسفل القشرة وعلى أعماق متفاوتة.', application: 'ما العلاقة بين الصهارة والنشاط البركاني والزلازل؟', constraint: quality, labels: ['باطن الأرض', 'وشاح', 'حرارة عالية'], arCaption: 'الصهارة صخور منصهرة شديدة الحرارة توجد تحت القشرة الأرضية.',
        hotspots: [{ id: 'magma', label: 'الصهارة', position: '0 0.063 0.173', normal: '0.196 0.603 0.773' }, { id: 'surface', label: 'سطح الأرض', position: '0 0.124 0.023', normal: '0 1 0' }] },
      { id: 'g5-lava', number: '05', total: '06', assetType: 'model', previewSrc: '/previews/g5-lava.png', name: 'اللابة', subtitle: 'صخور منصهرة على السطح', description: 'اللابة هي الصهارة بعد خروجها من فوهة البركان. تنتشر على السطح وتبرد تدريجيًا مكوّنةً صخورًا نارية جديدة.', question: 'ما الصخور التي تتكوّن من تبرد اللابة؟', answer: 'تتكوّن الصخور النارية كالبازلت والخفاف، وتختلف خصائصها بحسب سرعة التبرد.', application: 'قارن بين اللابة المتدفقة والصخور الصلبة التي تتكوّن منها لاحقًا.', constraint: quality, labels: ['سطح الأرض', 'صخور نارية', 'تبرد وتصلب'], arCaption: 'تبرد اللابة على السطح وتتصلب، فتتكون صخور نارية جديدة.',
        hotspots: [{ id: 'lava', label: 'لابة على السطح', position: '0 0.061 -0.001', normal: '-0.011 0.586 0.81' }, { id: 'ground', label: 'سطح الأرض', position: '-0.047 0.049 0.18', normal: '0 0 1' }] },
      { id: 'g5-earth-summary', number: '06', total: '06', assetType: 'model', previewSrc: '/previews/g5-earth-summary.png', name: 'خلاصة تغيرات الأرض', subtitle: 'مقارنة بين الظواهر', description: 'مجسم مقارن يجمع أمثلة من تغيرات الأرض الفجائية في مشهد واحد لتسهيل المقارنة بين الزلزال والبركان والانهيار.', question: 'ما أوجه الاختلاف بين هذه التغيرات الثلاثة؟', answer: 'تختلف في مصدرها وشكلها وسرعتها وأثرها؛ لكنها تشترك في كونها تغيرات مفاجئة في سطح الأرض.', application: 'صنّف النماذج الثلاثة بحسب مصدرها: داخل الأرض أم سطحها.', constraint: quality, labels: ['زلزال', 'بركان', 'انهيار أرضي'], arCaption: 'الزلزال والبركان والانهيار الأرضي تغيرات سريعة في سطح الأرض.',
        hotspots: [{ id: 'quake', label: 'زلزال', position: '-0.548 0.099 0.045', normal: '1 0 0' }, { id: 'volcano', label: 'بركان', position: '0 0.166 0.016', normal: '0.259 -0.021 0.966' }, { id: 'slide', label: 'انهيار أرضي', position: '0.556 0.144 0.155', normal: '-0.557 0.059 0.828' }] },
    ],
  },
  {
    number: '١٠', title: 'العمليات المؤثرة في سطح الأرض', shortTitle: 'العمليات في سطح الأرض', grade: 'خامس',
    simulationUrl: '/simulations/g5-lesson10.html',
    description: 'نفهم كيف تُفتّت قوى الطبيعة الصخور وتنقل موادها، ونميّز بين التجوية والتعرية والترسيب.',
    visualPackage: 'lesson-g5-10',
    visuals: [
      { src: '/lessons/lesson-g5-10/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن التجوية والتعرية للصف الخامس' },
      { src: '/lessons/lesson-g5-10/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة' },
      { src: '/lessons/lesson-g5-10/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة' },
      { src: '/lessons/lesson-g5-10/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس' },
    ],
    models: [
      { id: 'g5-ice-weather', number: '01', total: '07', assetType: 'model', previewSrc: '/previews/g5-ice-weather.png', name: 'التجوية بالجليد', subtitle: 'تمدد الماء يفتت الصخور', description: 'يتمدد الماء عند تجمده داخل شقوق الصخور مولّدًا ضغطًا يُسهم في توسيع الشق وتفتيت الصخر تدريجيًا.', question: 'كيف يُسهم الجليد في تجوية الصخور؟', answer: 'يتمدد الماء بنسبة 9% عند تجمده، فيضغط على جدران الشق ويساعد على توسيعه وكسر الصخر.', application: 'في أي المناطق المناخية يكون هذا النوع من التجوية أكثر شيوعًا؟', constraint: quality, labels: ['ماء', 'جليد', 'ضغط وتمدد'], arCaption: 'يزداد حجم الماء نحو 9% عند تجمده، فيضغط على جدران الشق ويوسّعه.',
        hotspots: [{ id: 'ice', label: 'جليد في الشق', position: '0 0.123 0.082', normal: '0 0.121 0.993' }, { id: 'rock', label: 'صخر', position: '-0.105 0.094 0.095', normal: '-0.124 0.222 0.967' }] },
      { id: 'g5-root-weather', number: '02', total: '07', assetType: 'model', previewSrc: '/previews/g5-root-weather.png', name: 'التجوية بالجذور', subtitle: 'قوة النمو تكسر الصخر', description: 'تنمو جذور النباتات داخل شقوق الصخور، ومع نموها المتواصل تُنتج قوى ضغط جانبية قد تُسهم في توسيع الشق وتفتيت الصخر.', question: 'كيف تُسهم جذور الأشجار في تجوية الصخور؟', answer: 'تنمو الجذور داخل الشقوق وتضغط على جدرانها مع مرور الوقت فتُساعد على توسيعها.', application: 'قارن بين هذا النوع من التجوية والتجوية بالجليد من حيث الآلية.', constraint: quality, labels: ['جذر', 'شق الصخر', 'قوة النمو'], arCaption: 'تنمو الجذور داخل شق الصخر وتضغط عليه، فيتسع الشق بمرور الوقت.',
        hotspots: [{ id: 'plant', label: 'نبات', position: '0 0.252 0.049', normal: '0.1 -0.918 0.383' }, { id: 'root', label: 'جذر داخل الشق', position: '0 0.087 0.018', normal: '-0.79 0.05 0.611' }, { id: 'rock', label: 'صخر', position: '-0.091 0.122 0.09', normal: '-0.124 0.222 0.967' }] },
      { id: 'g5-rock-frags', number: '03', total: '07', assetType: 'model', previewSrc: '/previews/g5-rock-frags.png', name: 'فتات الصخور', subtitle: 'ناتج عمليات التجوية', description: 'تُحوّل التجوية الصخور الكبيرة إلى قطع أصغر تُسمى فتات الصخور؛ وهي مادة أوّلية مهمة في تكوين التربة.', question: 'ما أهمية فتات الصخور في تكوين التربة؟', answer: 'يُمثل فتات الصخور المكوّن المعدني الأساسي في التربة الذي يختلط مع المواد العضوية.', application: 'ما العوامل التي تُسرّع تحوّل الصخور إلى فتات؟', constraint: quality, labels: ['تفتت', 'قطع صغيرة', 'مواد معدنية'], arCaption: 'فتات الصخور ناتج التجوية، وهو مادة أولية مهمة في تكوين التربة.',
        hotspots: [{ id: 'big', label: 'صخر كبير', position: '0.128 0.123 0.071', normal: '0.278 0.242 0.93' }, { id: 'small', label: 'قطع صغيرة (فتات)', position: '-0.144 0.047 0.045', normal: '-0.105 0.988 -0.11' }] },
      { id: 'g5-water-erosion', number: '04', total: '07', assetType: 'model', previewSrc: '/previews/g5-water-erosion.png', name: 'التعرية بالماء', subtitle: 'الماء الجاري ينقل الفتات', description: 'تنقل المياه الجارية فتات الصخور والتربة من مكان إلى آخر مُشكّلةً أوديةً وسهولًا ودلتاوات عند مصبّات الأنهار.', question: 'كيف تُشكّل المياه ملامح سطح الأرض عبر الزمن؟', answer: 'تعري المياه التربة والصخور وتنقل الفتات، فتُشكّل أوديةً وتُرسّب المواد في أماكن أخرى مكوّنةً سهولًا وجزرًا.', application: 'ما الملامح الجغرافية التي تنتج عن التعرية بالماء؟', constraint: quality, labels: ['ماء جارٍ', 'وادٍ', 'نقل التربة'], arCaption: 'ينقل الماء الجاري الفتات فيُشكّل الأودية، ثم يرسّبه في أماكن أخرى.',
        hotspots: [{ id: 'water', label: 'ماء جارٍ', position: '0 0.043 0.024', normal: '0 1 0' }, { id: 'frag', label: 'فتات ينقله الماء', position: '-0.135 0.055 0.06', normal: '0.548 0.832 0.088' }, { id: 'soil', label: 'تربة', position: '-0.144 0.033 0.156', normal: '0.112 0.994 -0.01' }] },
      { id: 'g5-wind-erosion', number: '05', total: '07', assetType: 'model', previewSrc: '/previews/g5-wind-erosion.png', name: 'التعرية بالرياح', subtitle: 'الرياح تنقل الفتات الخفيف', description: 'تحمل الرياح حبيبات التربة الخفيفة وفتات الصخور وتنقلها لمسافات بعيدة، مكوّنةً كثبانًا رملية أو مترسِّبةً في مناطق أخرى.', question: 'ما الظاهرة التي تُنتجها الرياح حين تُرسّب ما تحمله من رمال؟', answer: 'تُكوّن الكثبان الرملية وتُشكّل سطح الصحاري والمناطق الجافة.', application: 'ما العلاقة بين الغطاء النباتي وخطر التعرية بالرياح؟', constraint: quality, labels: ['رياح', 'حبيبات خفيفة', 'كثبان رملية'], arCaption: 'تنقل الرياح الحبيبات الخفيفة لمسافات بعيدة، وقد تكوّن كثبانًا رملية.',
        hotspots: [{ id: 'dune', label: 'كثيب رملي', position: '-0.139 0.08 0.036', normal: '-0.146 0.935 0.322' }, { id: 'grains', label: 'حبيبات تحملها الرياح', position: '0.112 0.083 -0.023', normal: '-0.294 0.363 0.884' }] },
      { id: 'g5-deposition', number: '06', total: '07', assetType: 'model', previewSrc: '/previews/g5-deposition.png', name: 'الترسيب', subtitle: 'استقرار الفتات في مكان جديد', description: 'عندما تضعف قوة النقل ـ ماءً أو هواءً ـ يترسّب الفتات المحمول مُكوّنًا طبقات جديدة قد تُشكّل أرضًا خصبة أو تضاريس جديدة.', question: 'كيف تُسهم عمليات الترسيب في تكوين التربة الخصبة؟', answer: 'تترسّب المواد المعدنية والعضوية في مناطق السهول والمصبّات، فتُكوّن طبقات تربة خصبة صالحة للزراعة.', application: 'أين تتوقع أن يتجمع أكبر قدر من الرسوبيات في مجرى نهر؟', constraint: quality, labels: ['ترسيب', 'فتات منقول', 'تكوين طبقات'], arCaption: 'عندما تضعف قوة النقل يترسب الفتات مكوّنًا طبقات جديدة.',
        hotspots: [{ id: 'settled', label: 'فتات استقر', position: '0.078 0.053 0.134', normal: '0.366 0.928 0.07' }, { id: 'water', label: 'ماء', position: '-0.161 0.043 0.021', normal: '0 1 0' }, { id: 'sediment', label: 'رواسب', position: '0.131 0.053 -0.004', normal: '-0.538 0.415 0.734' }] },
      { id: 'g5-weather-summary', number: '07', total: '07', assetType: 'model', previewSrc: '/previews/g5-weather-summary.png', name: 'خلاصة التجوية والتعرية', subtitle: 'من التفتت إلى الترسيب', description: 'مجسم مقارن يوضح تسلسل التجوية ثم التعرية ثم الترسيب في مشهد تعليمي واحد.', question: 'ما الترتيب المنطقي للعمليات الثلاث: التجوية والتعرية والترسيب؟', answer: 'تبدأ التجوية بتفتيت الصخور، ثم تنقل التعرية الفتات، ثم يستقر الفتات بالترسيب.', application: 'تتبع مسار حبة رمل من جانب جبل حتى استقرارها.', constraint: quality, labels: ['تجوية', 'تعرية', 'ترسيب'], arCaption: 'التجوية تفتت الصخور، والتعرية تنقل الفتات، والترسيب يجعله يستقر.',
        hotspots: [{ id: 'w', label: 'تجوية', position: '-0.567 0.07 0.081', normal: '0.293 0.938 0.186' }, { id: 'e', label: 'تعرية', position: '0 0.043 0.039', normal: '0 1 0' }, { id: 'd', label: 'ترسيب', position: '0.547 0.043 0.039', normal: '0 1 0' }] },
    ],
  },
  {
    number: '١١', title: 'مصادر الطاقة', shortTitle: 'مصادر الطاقة', grade: 'خامس',
    simulationUrl: '/simulations/g5-lesson11.html',
    description: 'نستكشف طبقات التربة ومكوناتها وأنواعها وعلاقتها بالزراعة والحياة.',
    visualPackage: 'lesson-g5-11',
    visuals: [
      { src: '/lessons/lesson-g5-11/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن التربة للصف الخامس' },
      { src: '/lessons/lesson-g5-11/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة' },
      { src: '/lessons/lesson-g5-11/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة' },
      { src: '/lessons/lesson-g5-11/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس' },
    ],
    models: [
      { id: 'g5-soil-layers', number: '01', total: '06', assetType: 'model', previewSrc: '/previews/g5-soil-layers.png', name: 'طبقات التربة', subtitle: 'تركيب التربة عموديًا', description: 'تتدرج طبقات التربة من الأفق العلوي الغني بالمواد العضوية إلى طبقة تحت السطح ثم الصخر الأم. لكل طبقة خصائص مختلفة.', question: 'ما أهمية الأفق العلوي في الزراعة؟', answer: 'يحتوي على أعلى تركيز من المواد العضوية والكائنات الحية، ويوفر المغذيات اللازمة للنبات.', application: 'قارن بين خصائص كل طبقة من حيث اللون والتركيب والمواد.', constraint: quality, labels: ['أفق علوي', 'طبقة تحت السطح', 'صخر أم'], arCaption: 'تتدرج طبقات التربة من طبقة سطحية غنية بالمواد العضوية إلى الصخر الأم.',
        hotspots: [{ id: 'top', label: 'طبقة سطحية', position: '-0.167 0.175 0.165', normal: '0 0 1' }, { id: 'sub', label: 'طبقة تحت السطح', position: '-0.169 0.105 0.167', normal: '0.779 -0.46 0.425' }, { id: 'bed', label: 'الصخر الأم', position: '-0.172 0.044 0.165', normal: '0 0 1' }] },
      { id: 'g5-humus', number: '02', total: '06', assetType: 'model', previewSrc: '/previews/g5-humus.png', name: 'الدبال', subtitle: 'المادة العضوية المتحللة', description: 'الدبال مادة داكنة غنية تتكون من بقايا النباتات والحيوانات المتحللة؛ يُحسّن بنية التربة ويحتفظ بالرطوبة ويوفر مغذيات للنباتات.', question: 'ما الفوائد التي يقدمها الدبال للتربة والنباتات؟', answer: 'يُحسّن بنية التربة ويزيد قدرتها على الاحتفاظ بالماء ويمد النباتات بالمغذيات الأساسية.', application: 'كيف تُسهم إعادة تدوير بقايا النباتات في تعزيز خصوبة التربة؟', constraint: quality, labels: ['مواد عضوية', 'تحلل', 'خصوبة التربة'], arCaption: 'الدبال يحسّن بنية التربة ويحتفظ بالرطوبة ويمد النباتات بالمغذيات.',
        hotspots: [{ id: 'leaves', label: 'أوراق تتحلل', position: '-0.109 0.046 0.12', normal: '-0.179 0.974 0.139' }, { id: 'humus', label: 'دبال داكن', position: '0.138 0.034 0.126', normal: '0.062 0.996 0.06' }] },
      { id: 'g5-sandy-soil', number: '03', total: '06', assetType: 'model', previewSrc: '/previews/g5-sandy-soil.png', name: 'التربة الرملية', subtitle: 'حبيبات خشنة ومسامية', description: 'تتميز التربة الرملية بحبيبات أكبر نسبيًا تترك مسامات واسعة، مما يجعلها تسمح بمرور الماء بسرعة وتحتفظ بكمية أقل من الرطوبة.', question: 'لماذا تجف التربة الرملية سريعًا؟', answer: 'لأن حبيباتها الكبيرة تترك مسافات واسعة بينها تسمح للماء بالتسرب بسرعة.', application: 'ما نوع النباتات الذي يناسب التربة الرملية؟', constraint: quality, labels: ['حبيبات كبيرة', 'مسامية', 'تصريف سريع'], arCaption: 'حبيبات التربة الرملية أكبر نسبيًا، فيتسرب الماء بينها بسرعة.',
        hotspots: [{ id: 'sand', label: 'حبيبات رملية', position: '0 0.101 0.073', normal: '0 0.633 0.774' }] },
      { id: 'g5-clay-soil', number: '04', total: '06', assetType: 'model', previewSrc: '/previews/g5-clay-soil.png', name: 'التربة الطينية', subtitle: 'حبيبات دقيقة تحتجز الماء', description: 'تتميز التربة الطينية بحبيبات دقيقة جدًا تترك مسافات ضيقة بينها، فتحتفظ بالماء مدة أطول وقد تُصبح صلبة عند الجفاف.', question: 'ما التحدي الذي يواجه المزارع عند استخدام التربة الطينية؟', answer: 'تتشقق وتتصلب عند الجفاف وتُصبح طريّة جدًا عند الابتلال، كما قد تُعيق تصريف الماء وتهوية الجذور.', application: 'كيف يمكن تحسين خصائص التربة الطينية للزراعة؟', constraint: quality, labels: ['حبيبات دقيقة', 'احتجاز الماء', 'تشقق عند الجفاف'], arCaption: 'حبيبات التربة الطينية دقيقة ومتقاربة، فتحتفظ بالماء مدة أطول.',
        hotspots: [{ id: 'clay', label: 'تربة طينية', position: '0 0.046 0.128', normal: '0 0.795 0.606' }] },
      { id: 'g5-agri-soil', number: '05', total: '06', assetType: 'model', previewSrc: '/previews/g5-agri-soil.png', name: 'التربة الزراعية', subtitle: 'مزيج مثالي للنبات', description: 'التربة الزراعية الجيدة مزيج متوازن من الرمل والطين والسلت والدبال، توازن بين التصريف والاحتفاظ بالرطوبة وتوفر المغذيات.', question: 'ما المكونات التي تجعل التربة الزراعية مثالية للزراعة؟', answer: 'مزيج متوازن من حبيبات الرمل والطين والمواد العضوية يوفر البنية والرطوبة والمغذيات اللازمة.', application: 'كيف يمكن تحسين تربة حديقة لزيادة إنتاجيتها؟', constraint: quality, labels: ['مزيج متوازن', 'رطوبة', 'مغذيات'], arCaption: 'التربة الزراعية الجيدة مزيج من الرمل والطين والدبال، تحتفظ بالرطوبة وتوفر المغذيات.',
        hotspots: [{ id: 'agri', label: 'تربة زراعية', position: '0 0.069 0.1', normal: '0 0.677 0.736' }] },
      { id: 'g5-soil-summary', number: '06', total: '06', assetType: 'model', previewSrc: '/previews/g5-soil-summary.png', name: 'خلاصة أنواع التربة', subtitle: 'مقارنة شاملة', description: 'مجسم مقارن يجمع طبقات التربة والدبال وأنواع التربة الرئيسية في مشهد تعليمي واحد لتسهيل المقارنة.', question: 'كيف تؤثر خصائص التربة في مدى صلاحيتها للزراعة؟', answer: 'تُحدد الخصائص كحجم الحبيبات ونسبة المواد العضوية والتصريف مدى ملاءمة التربة لأنواع النباتات المختلفة.', application: 'قارن بين نوعين من التربة وحدد أيهما أنسب لزراعة الخضروات.', constraint: quality, labels: ['أنواع التربة', 'مقارنة', 'خصوبة'], arCaption: 'تختلف أنواع التربة في حجم الحبيبات وقدرتها على الاحتفاظ بالماء.',
        hotspots: [{ id: 'sandy', label: 'تربة رملية', position: '-0.536 0.081 0.09', normal: '0 0.677 0.736' }, { id: 'clay', label: 'تربة طينية', position: '0 0.093 0.08', normal: '0 0.643 0.766' }, { id: 'agri', label: 'تربة زراعية', position: '0.538 0.105 0.07', normal: '0 0.633 0.774' }] },
    ],
  },
];
