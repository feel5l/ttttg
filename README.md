# مختبر العلوم ثلاثي الأبعاد

مكتبة عربية تفاعلية لعلوم الصف الثالث الابتدائي، تضم نماذج ثلاثية الأبعاد ومحاكاة تعليمية وواجهة RTL للمعلم.

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm dev:static`: static Vite development server on port 3000.
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm build:static`: build the static frontend.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

## النماذج والمحتوى

توجد ملفات المصدر في `client/src/`، وتشمل بيانات الدروس، عارض النماذج، المحاكاة، وتسميات الأجزاء العربية. توجد الأصول العامة والنماذج في `client/public/`.

## ملاحظات الواقع المعزز

يعرض العارض ملفات GLB، ويستخدم USDZ عند توفره لأجهزة Apple. يتطلب الواقع المعزز اتصال HTTPS وجهازًا متوافقًا، ولم يُعتمد تشغيله على جهاز فعلي إلا بعد الاختبار المباشر.

ابدأ مع دليل Webdev للقالب الافتراضي. إعدادات المنصة وتسجيل الدخول والتخزين والدفع وعقود الخدمات موضحة في مراجع المهارة المشتركة.

`server/_core/publicConfig.ts` يعرض فقط قيم التشغيل العامة المسماة، وتبقى المفاتيح الخاصة على الخادم. تخدم المنصة أصول `/manus-storage/` المُدارة، ولا يسجل التطبيق وسيطًا ثانيًا لها.

تُقرأ إعدادات المنصة وتُعدّل من خلال `webdev.config`. الإعدادات الافتراضية قيم ابتدائية وليست قيودًا ثابتة.
