export type ModelId =
  | 'camel' | 'lizard' | 'fish' | 'beaver' | 'roots' | 'forest' | 'drought' | 'pollution' | 'leopard'
  | 'earthquake' | 'volcano' | 'landslide' | 'magma' | 'lava'
  | 'ice-weathering' | 'root-weathering' | 'rock-fragments' | 'water-erosion' | 'wind-erosion' | 'deposition'
  | 'soil-layers' | 'humus' | 'sandy-soil' | 'clay-soil' | 'agricultural-soil';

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
}

export interface Lesson {
  number: string;
  title: string;
  shortTitle: string;
  description: string;
  models: ScienceModel[];
  visualPackage?: string;
  visuals?: { src: string; title: string; alt: string }[];
}

const visualConstraint = 'صورة تعليمية ثنائية الأبعاد مرفقة بالحزمة؛ ليست نموذجًا ثلاثي الأبعاد أو تجربة واقع معزز جاهزة. يمكن استخدامها للشرح أو كمرجع أولي للنمذجة.';

export const lessons: Lesson[] = [
  {
    number: '٦', title: 'التكيّف', shortTitle: 'التكيّف',
    description: 'كيف تساعد صفات المخلوقات الحية على العيش في بيئاتها؟',
    models: [
      { id: 'camel', number: '01', name: 'الجمل وتكيّفاته', subtitle: 'حياة في الصحراء', description: 'للجمل صفات تساعده على العيش في الصحراء؛ منها أخفاف عريضة تساعده على السير فوق الرمال، ورموش طويلة تساعد على حماية عينيه.', question: 'ما الجزء الذي يساعد الجمل على السير فوق الرمال؟', answer: 'أخفافه العريضة؛ فهي تساعد على توزيع وزنه فوق الرمال.', application: 'ما فائدة رموش الجمل الطويلة في الصحراء؟', constraint: 'المجسم مسودة: الخف والرموش لا يظهران بدقة كافية للتعليم التشريحي. الأسماء نصوص فقط وليست نقاطًا محددة على المجسم؛ استخدم مرجعًا مصورًا لتفاصيل الخف.', labels: ['السنام', 'الرموش', 'الخف العريض'] },
      { id: 'lizard', number: '02', name: 'الضب والتخفّي', subtitle: 'ألوان من البيئة', description: 'قد يساعد تشابه لون الضب مع الرمل على صعوبة ملاحظته في بيئته الصحراوية. تختلف درجة التخفي باختلاف الخلفية والإضاءة.', question: 'لماذا يصعب رؤية الضب على الرمال؟', answer: 'لأن لونه قد يتشابه مع لون الرمال، فيساعده ذلك على التخفي.', application: 'هل سيبدو الضب أوضح على خلفية مختلفة اللون؟', constraint: 'مسودة محسّنة: يظهر الذيل الشوكي بوضوح أكبر من الجانب، لكن تفاصيل الأصابع والنوع لم تُعتمد علميًا. تبديل الخلفية لا يغير لون الجسم.', labels: ['لون الجسم', 'الرمال', 'التخفّي'] },
      { id: 'fish', number: '03', name: 'سمكة الأعماق المضيئة', subtitle: 'ضوء في الظلام', description: 'تعيش سمكة الصيّاد في أعماق مظلمة. يساعدها الجزء المضيء أمام رأسها على جذب فرائسها في الظلام.', question: 'كيف يساعد الضوء هذه السمكة في بيئتها؟', answer: 'يساعدها الضوء على جذب الفرائس في مياه الأعماق المظلمة.', application: 'لماذا قد يكون الضوء مفيدًا في أعماق المحيط؟', constraint: 'مسودة محسّنة: تظهر ساق الطُعم فوق الرأس، لكن الجزء الفاتح لا يضيء ضوءًا ذاتيًا مستقلًا. يتغير سطوع العارض العام فقط؛ لم تُعتمد التفاصيل علميًا.', labels: ['الجزء المضيء', 'الأعماق', 'جذب الفرائس'] },
    ],
  },
  {
    number: '٧', title: 'المخلوقات الحية تغيّر بيئاتها', shortTitle: 'المخلوقات تغيّر بيئاتها',
    description: 'نلاحظ كيف تُحدث الحيوانات والنباتات تغيّرات في الأماكن التي تعيش فيها.',
    models: [
      { id: 'beaver', number: '04', name: 'القندس وبناء السد', subtitle: 'تغيير مجرى الماء', description: 'يجمع القندس الأغصان لبناء سد، وقد يؤدي السد إلى إبطاء الماء وتجمّعه وتغيير البيئة حوله.', question: 'كيف غيّر القندس مجرى الماء؟', answer: 'بنى سدًا من الأغصان فأبطأ جريان الماء، وقد يتجمع الماء خلفه.', application: 'ماذا يمكن أن يحدث للأرض خلف السد عندما يتجمع الماء؟', constraint: 'مجسم Meshy ثابت؛ ذيل القندس والماء خلف السد غير واضحين بما يكفي. المحاكاة التخطيطية المتحركة أسفل العارض مستقلة عنه.', labels: ['القندس', 'الأغصان', 'السد'] },
      { id: 'roots', number: '05', name: 'جذور الشجرة والصخرة', subtitle: 'نمو يغيّر الصخور', description: 'يمكن لجذور النباتات أن تنمو داخل شقوق الصخور. ومع نموها قد تضغط على جوانب الشقوق وتساعد على اتساعها ببطء.', question: 'كيف تستطيع جذور النباتات تغيير الصخور؟', answer: 'تنمو الجذور داخل الشقوق وقد تضغط عليها، فتساعد على اتساعها بمرور الوقت.', application: 'ما الذي قد يحدث للشق عندما يزداد حجم الجذر؟', constraint: 'الجذور في مجسم Meshy لا تظهر داخل الشق بوضوح؛ استخدم المحاكاة التخطيطية المستقلة أدناه لتوضيح الفكرة.', labels: ['الجذور', 'التربة', 'شقوق الصخرة'] },
      { id: 'forest', number: '06', name: 'التنافس على ضوء الشمس', subtitle: 'الحياة تحت الأشجار', description: 'تحتاج النباتات إلى ضوء الشمس. قد تحجب الأشجار الطويلة بعض الضوء عن النباتات القصيرة التي تنمو تحتها.', question: 'لماذا تحصل بعض النباتات على ضوء أقل من غيرها؟', answer: 'لأن النباتات أو الأشجار الأطول قد تحجب عنها جزءًا من ضوء الشمس.', application: 'أين تتوقع أن يصل ضوء أكثر: تحت شجرة كثيفة أم في مكان مكشوف؟', constraint: 'مجسم Meshy ثابت ولا يوضح التنافس جيدًا؛ المحاكاة التخطيطية المستقلة أدناه تتيح إخفاء الأشجار وتمثيل أثر الظل تقريبيًا.', labels: ['الأشجار الطويلة', 'النباتات القصيرة', 'ضوء الشمس'] },
    ],
  },
  {
    number: '٨', title: 'تغيّرات تؤثر في المخلوقات الحية', shortTitle: 'تغيّرات تؤثر في الحياة',
    description: 'نستكشف أثر تغيّر البيئة، ونتعرف على طرق حماية المخلوقات الحية.',
    models: [
      { id: 'drought', number: '07', name: 'الجفاف وتأثيره في البيئة', subtitle: 'عندما يقلّ الماء', description: 'يحدث الجفاف عندما تقلّ المياه المتاحة مدة طويلة. قد تذبل النباتات وتبحث الحيوانات عن الماء في أماكن أخرى.', question: 'ماذا يحدث للمخلوقات الحية عندما يقل الماء؟', answer: 'قد تذبل بعض النباتات، وقد تنتقل الحيوانات بحثًا عن الماء والغذاء.', application: 'كيف يمكن أن يتغير شكل النبات إذا لم يحصل على ماء كافٍ؟', constraint: 'مجسم Meshy ثابت والنباتات الذابلة غير واضحة؛ تُعرض المقارنة والخط الزمني بصورة تخطيطية مستقلة أدناه.', labels: ['الماء', 'النباتات', 'الجفاف'] },
      { id: 'pollution', number: '08', name: 'تلوّث البيئة', subtitle: 'بيئة تحتاج عنايتنا', description: 'قد تضر النفايات والملوثات بالماء والمخلوقات الحية. المحافظة على نظافة البيئة والتخلص السليم من النفايات يساعدان على حمايتها.', question: 'كيف يمكن للإنسان حماية هذه البيئة؟', answer: 'بعدم رمي النفايات في الماء، وتقليل التلوث، والمحافظة على نظافة البيئة.', application: 'ما تصرف بسيط تستطيع القيام به للمحافظة على الماء؟', constraint: 'المجسم الثابت لا يوضح النهر والنفايات بصورة كافية؛ استخدم المحاكاة التخطيطية المستقلة أدناه للمقارنة.', labels: ['الماء', 'الملوّثات', 'حماية البيئة'] },
      { id: 'leopard', number: '09', name: 'النمر العربي', subtitle: 'حماية الحياة الفطرية', description: 'النمر العربي مخلوق مهدد بالانقراض يعيش في بيئات جبلية. حماية موطنه والمخلوقات التي يتغذى عليها تساعد في المحافظة عليه.', question: 'ما الفرق بين المخلوق المهدد بالانقراض والمخلوق المنقرض؟', answer: 'المهدد بالانقراض ما زال موجودًا لكنه معرض للاختفاء، أما المنقرض فلم يعد له أفراد أحياء.', application: 'كيف يمكن لحماية الموطن الطبيعي أن تساعد النمر العربي؟', constraint: 'مسودة تحتاج مراجعة: بقع الفراء لا تبدو وريدات واضحة تمامًا وبعض الأطراف محجوبة. البطاقة مستقلة ولا تحدد مواضع على المجسم.', labels: ['النمر العربي', 'الموطن', 'الحماية'] },
    ],
  },
  {
    number: '٩', title: 'تغيرات الأرض الفجائية', shortTitle: 'تغيرات الأرض الفجائية', visualPackage: 'lesson-09',
    visuals: [
      { src: '/lessons/lesson-09/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن تغيرات الأرض الفجائية' },
      { src: '/lessons/lesson-09/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة للدرس التاسع' },
      { src: '/lessons/lesson-09/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة للدرس التاسع' },
      { src: '/lessons/lesson-09/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس التاسع' },
    ],
    description: 'نتعرف على الزلازل والبراكين والانهيارات الأرضية بوصفها تغيرات سريعة قد تحدث على سطح الأرض.',
    models: [
      { id: 'earthquake', number: '01', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-09/AR_reference_images/01.png', name: 'الزلزال', subtitle: 'اهتزاز سطح الأرض', description: 'الزلزال اهتزاز مفاجئ لسطح الأرض. تساعد الصورة المرفقة على مناقشة آثار الاهتزاز بطريقة تخطيطية مناسبة للعرض.', question: 'ما الذي يحدث لسطح الأرض عند وقوع زلزال؟', answer: 'يهتز سطح الأرض فجأة، وقد تتأثر الأشياء والمباني القريبة.', application: 'ما سلوك السلامة الذي يمكن مناقشته مع المعلم أثناء الزلزال؟', constraint: visualConstraint, labels: ['اهتزاز الأرض', 'السطح', 'تغير مفاجئ'] },
      { id: 'volcano', number: '02', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-09/AR_reference_images/02.png', name: 'البركان', subtitle: 'فتحة في سطح الأرض', description: 'البركان فتحة أو شق في سطح الأرض قد تخرج منه مواد ساخنة. الصورة مرجع بصري مبسط وليست مقطعًا جيولوجيًا دقيقًا.', question: 'ما الذي قد يخرج من البركان؟', answer: 'قد تخرج مواد ساخنة من باطن الأرض، مثل الصهارة أو اللابة عند وصولها إلى السطح.', application: 'كيف نفرّق بين الصهارة واللابة في الرسم؟', constraint: visualConstraint, labels: ['فوهة البركان', 'مواد ساخنة', 'سطح الأرض'] },
      { id: 'landslide', number: '03', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-09/AR_reference_images/03.png', name: 'الانهيار الأرضي', subtitle: 'حركة التربة والصخور', description: 'الانهيار الأرضي حركة سريعة للتربة أو الصخور إلى أسفل المنحدر. تعرض الصورة الفكرة بصورة تعليمية مختصرة.', question: 'في أي اتجاه تتحرك المواد غالبًا في الانهيار الأرضي؟', answer: 'تتحرك التربة أو الصخور إلى أسفل المنحدر بفعل الجاذبية.', application: 'لماذا قد يكون المنحدر عاملًا مهمًا في المشهد؟', constraint: visualConstraint, labels: ['منحدر', 'تربة وصخور', 'حركة إلى أسفل'] },
      { id: 'magma', number: '04', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-09/AR_reference_images/04.png', name: 'الصهارة', subtitle: 'في باطن الأرض', description: 'الصهارة مواد صخرية منصهرة توجد تحت سطح الأرض. يستخدم الرسم لتوضيح الفرق بين المادة الموجودة في الداخل وما يصل إلى السطح.', question: 'أين توجد الصهارة في الرسم؟', answer: 'توجد الصهارة تحت سطح الأرض، قبل أن تصل إلى الخارج.', application: 'ما الفرق بين الصهارة واللابة؟', constraint: visualConstraint, labels: ['باطن الأرض', 'صخور منصهرة', 'تحت السطح'] },
      { id: 'lava', number: '05', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-09/AR_reference_images/05.png', name: 'اللابة', subtitle: 'على سطح الأرض', description: 'اللابة هي الصهارة بعد خروجها إلى سطح الأرض. الصورة مرجع تعليمي مستقل يمكن عرضه بجانب صورة الصهارة للمقارنة.', question: 'متى نسمّي الصهارة لابة؟', answer: 'عندما تخرج الصهارة إلى سطح الأرض نسمّيها لابة.', application: 'قارن بين مكان الصهارة ومكان اللابة في الصورتين.', constraint: visualConstraint, labels: ['سطح الأرض', 'مادة ساخنة', 'خروج الصهارة'] },
    ],
  },
  {
    number: '١٠', title: 'التجوية والتعرية', shortTitle: 'التجوية والتعرية', visualPackage: 'lesson-10',
    visuals: [
      { src: '/lessons/lesson-10/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن التجوية والتعرية' },
      { src: '/lessons/lesson-10/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة للدرس العاشر' },
      { src: '/lessons/lesson-10/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة للدرس العاشر' },
      { src: '/lessons/lesson-10/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس العاشر' },
    ],
    description: 'نميز بين التجوية التي تفتت الصخور والتعرية التي تنقل الفتات من مكان إلى آخر ثم الترسيب.',
    models: [
      { id: 'ice-weathering', number: '01', total: '06', assetType: 'visual', previewSrc: '/lessons/lesson-10/AR_reference_images/01.png', name: 'التجوية بالجليد', subtitle: 'الماء داخل الشقوق', description: 'قد يؤدي تجمد الماء داخل شقوق الصخور إلى الضغط عليها وتوسيع الشقوق تدريجيًا.', question: 'كيف يمكن للجليد أن يساهم في تجوية الصخور؟', answer: 'يتمدد الماء عند تجمده داخل الشق، فيضغط على الصخر ويساعد على اتساع الشق.', application: 'تتبع مراحل الماء والشق في الصورة.', constraint: visualConstraint, labels: ['ماء', 'جليد', 'شق الصخر'] },
      { id: 'root-weathering', number: '02', total: '06', assetType: 'visual', previewSrc: '/lessons/lesson-10/AR_reference_images/02.png', name: 'التجوية بالجذور', subtitle: 'نمو الجذر في الشق', description: 'قد تنمو جذور النباتات داخل شقوق الصخور، ومع نموها تساعد على اتساع الشق بمرور الوقت.', question: 'كيف تؤثر الجذور في شقوق الصخور؟', answer: 'تنمو الجذور داخل الشق وقد تضغط على الصخر، فتساعد على اتساعه.', application: 'ما التغير الذي تتوقعه إذا ازداد حجم الجذر؟', constraint: visualConstraint, labels: ['جذر', 'شق الصخر', 'نمو النبات'] },
      { id: 'rock-fragments', number: '03', total: '06', assetType: 'visual', previewSrc: '/lessons/lesson-10/AR_reference_images/03.png', name: 'فتات الصخور', subtitle: 'ناتج التجوية', description: 'التجوية قد تحول الصخور الكبيرة إلى قطع أصغر تسمى فتات الصخور. لا يعني ذلك أن الفتات انتقل بالضرورة من مكانه.', question: 'ما الذي ينتج عن تفتت الصخور؟', answer: 'ينتج فتات صخري أصغر حجمًا.', application: 'كيف تفرق بين التجوية والتعرية في هذا المشهد؟', constraint: visualConstraint, labels: ['صخر كبير', 'قطع صغيرة', 'تفتت'] },
      { id: 'water-erosion', number: '04', total: '06', assetType: 'visual', previewSrc: '/lessons/lesson-10/AR_reference_images/04.png', name: 'التعرية بالماء', subtitle: 'نقل الفتات بالماء', description: 'قد ينقل الماء الجاري فتات الصخور والتربة من مكان إلى آخر. هذه العملية تسمى التعرية بالماء.', question: 'ماذا ينقل الماء الجاري؟', answer: 'قد ينقل فتات الصخور والتربة من مكان إلى آخر.', application: 'حدد في الصورة مكان المصدر ومكان انتقال الفتات.', constraint: visualConstraint, labels: ['ماء جارٍ', 'تربة', 'نقل الفتات'] },
      { id: 'wind-erosion', number: '05', total: '06', assetType: 'visual', previewSrc: '/lessons/lesson-10/AR_reference_images/05.png', name: 'التعرية بالرياح', subtitle: 'نقل الفتات بالهواء', description: 'قد تحمل الرياح بعض حبيبات التربة وفتات الصخور وتنقلها إلى أماكن أخرى.', question: 'كيف تسهم الرياح في التعرية؟', answer: 'تنقل الرياح بعض حبيبات التربة وفتات الصخور من مكان إلى آخر.', application: 'ماذا يمكن أن يحدث للفتات عندما تضعف الرياح؟', constraint: visualConstraint, labels: ['رياح', 'حبيبات', 'انتقال'] },
      { id: 'deposition', number: '06', total: '06', assetType: 'visual', previewSrc: '/lessons/lesson-10/AR_reference_images/06.png', name: 'الترسيب', subtitle: 'استقرار الفتات', description: 'عندما تتوقف عوامل النقل أو تضعف قد يستقر فتات الصخور والتربة في مكان جديد، وتسمى هذه العملية الترسيب.', question: 'متى يحدث الترسيب؟', answer: 'يحدث عندما يستقر الفتات بعد أن تضعف أو تتوقف وسيلة نقله.', application: 'توقع أين قد يتجمع الفتات في نهاية المسار.', constraint: visualConstraint, labels: ['فتات منقول', 'استقرار', 'مكان جديد'] },
    ],
  },
  {
    number: '١١', title: 'التربة', shortTitle: 'التربة', visualPackage: 'lesson-11',
    visuals: [
      { src: '/lessons/lesson-11/01_infographic.png', title: 'إنفوجرافيك الدرس', alt: 'إنفوجرافيك تعليمي عن التربة' },
      { src: '/lessons/lesson-11/02_comic_page_1.png', title: 'القصة المصورة ١', alt: 'الصفحة الأولى من القصة المصورة للدرس الحادي عشر' },
      { src: '/lessons/lesson-11/02_comic_page_2.png', title: 'القصة المصورة ٢', alt: 'الصفحة الثانية من القصة المصورة للدرس الحادي عشر' },
      { src: '/lessons/lesson-11/03_science_visuals.png', title: 'الرسوم العلمية', alt: 'رسوم علمية للدرس الحادي عشر' },
    ],
    description: 'نستكشف طبقات التربة ومكوناتها وبعض أنواعها ودور الدبال في التربة.',
    models: [
      { id: 'soil-layers', number: '01', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-11/AR_reference_images/01.png', name: 'طبقات التربة', subtitle: 'من السطح إلى الأسفل', description: 'تتكون التربة من طبقات تختلف في اللون والمكونات. الصورة المرفقة نموذج تعليمي مبسط للمقارنة بين الطبقات.', question: 'هل تبدو طبقات التربة متماثلة؟', answer: 'لا، قد تختلف الطبقات في اللون والمكونات والمواد الموجودة فيها.', application: 'قارن بين الطبقة السطحية والطبقات الأعمق.', constraint: visualConstraint, labels: ['طبقة سطحية', 'طبقات أعمق', 'تربة'] },
      { id: 'humus', number: '02', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-11/AR_reference_images/02.png', name: 'الدبال', subtitle: 'مواد عضوية متحللة', description: 'الدبال مادة داكنة تتكون من بقايا نباتات وحيوانات تحللت، ويمكن أن تسهم في تحسين التربة.', question: 'من أين يتكون الدبال؟', answer: 'يتكون من بقايا مخلوقات حية تحللت في التربة.', application: 'لماذا قد يكون لون الدبال داكنًا؟', constraint: visualConstraint, labels: ['بقايا عضوية', 'تحلل', 'مادة داكنة'] },
      { id: 'sandy-soil', number: '03', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-11/AR_reference_images/03.png', name: 'التربة الرملية', subtitle: 'حبيبات كبيرة نسبيًا', description: 'تظهر في الصورة التربة الرملية بصورة تعليمية مبسطة، ويمكن مقارنة حجم حبيباتها بمواد تربة أخرى.', question: 'كيف تبدو حبيبات التربة الرملية؟', answer: 'تبدو حبيباتها منفصلة وواضحة نسبيًا، وقد تكون أكبر من حبيبات الطين.', application: 'قارن مرور الماء في التربة الرملية بأنواع التربة الأخرى.', constraint: visualConstraint, labels: ['رمل', 'حبيبات', 'مسامات'] },
      { id: 'clay-soil', number: '04', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-11/AR_reference_images/04.png', name: 'التربة الطينية', subtitle: 'حبيبات دقيقة', description: 'توضح الصورة التربة الطينية بصورة مبسطة؛ حبيباتها دقيقة ويمكن مقارنتها بالتربة الرملية.', question: 'كيف تختلف التربة الطينية عن الرملية؟', answer: 'حبيبات التربة الطينية أدق وأكثر تقاربًا من حبيبات التربة الرملية.', application: 'ما أثر تقارب الحبيبات في حركة الماء؟', constraint: visualConstraint, labels: ['طين', 'حبيبات دقيقة', 'تقارب'] },
      { id: 'agricultural-soil', number: '05', total: '05', assetType: 'visual', previewSrc: '/lessons/lesson-11/AR_reference_images/05.png', name: 'التربة الزراعية', subtitle: 'تربة مناسبة للنبات', description: 'التربة الزراعية في الصورة تمثيل تعليمي يجمع فكرة التربة والمواد العضوية اللازمة لنمو النبات، وليست تحليلًا مخبريًا لنوع محدد.', question: 'ما الذي يساعد النبات على النمو في التربة؟', answer: 'تحتاج النباتات إلى تربة مناسبة وماء وضوء، وقد تفيد المواد العضوية في التربة.', application: 'ما المكونات التي يمكن ملاحظتها في صورة التربة الزراعية؟', constraint: visualConstraint, labels: ['تربة', 'نبات', 'مواد عضوية'] },
    ],
  },
];
