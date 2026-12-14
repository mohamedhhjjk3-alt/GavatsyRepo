# ملف متطلبات المشروع — Hifz Typer (اسم مبدئي)

> **المنصة:** Windows 10/11 (x64) · **التقنية:** Electron + React + Vite + TypeScript
> **طريقة الاستخدام مع Qwen Code:** انسخ **مهمة واحدة** من القسم 9 في كل طلب، ونفّذها، وتحقق من سطر `Accept` قبل الانتقال للتالية.
> **ملاحظة لغوية:** الشرح في الأقسام 1–8 بالعربية، وأوصاف المهام في القسم 9 بالإنجليزية لأن الأداة تفهمها بدقة أكبر.

---

## 1. نظرة عامة

**الهدف:** مساعدة الحُفّاظ على تثبيت حفظ القرآن الكريم (رواية حفص عن عاصم) عن طريق **الاسترجاع النشط**: يكتب المستخدم ما حفظه من الذاكرة بلوحة المفاتيح، فيصحّح التطبيق النص، ويستخرج الأخطاء ويصنّفها، ويحسب سرعة الكتابة في الوقت نفسه.

**مبادئ التصميم:**
1. صحة النص القرآني فوق كل اعتبار؛ لا يُكتب حرف منه يدوياً.
2. يكتب المستخدم بحروف الكيبورد العادية؛ الفروق الشكلية التي لا تمثل خطأ حفظ لا تُحسب أخطاء.
3. يعمل التطبيق دون إنترنت بالكامل، وبياناته محلية.
4. التطبيق للكتابة والتصحيح فقط (لا تلاوة صوتية، ولا تفسير، ولا مزامنة سحابية).

**خارج النطاق:** الصوت، التفسير، السحابة، المنصات غير ويندوز، الروايات غير حفص.

---

## 2. المتطلبات الوظيفية

### 2.1 البيانات (FR-DATA)
- **FR-DATA-1:** مصدر النص هو Tanzil فقط: نسخة **Uthmani** لعرض الآية كاملة، ونسخة **Simple** (إملائي مشكول) للمقارنة ولعرض الكلمات المفردة. يُولَّد `quran.json` مرة واحدة بسكربت ويُشحن مع التطبيق.
- **FR-DATA-2:** لكل آية: `id` عالمي (1–6236)، `surah`، `ayah`، `uth`، `simple`، `page` (1–604 مصحف المدينة)، `juz` (1–30)، `rub` (1–240). ويُشتق الحزب والجزء من الربع: `hizb = ceil(rub/4)`، `juz = ceil(rub/8)`.
- **FR-DATA-3:** لكل سورة: الاسم العربي وعدد الآيات.
- **FR-DATA-4:** فحوص آلية تفشل البناء عند الخطأ: 114 سورة، 6236 آية، تغطية متصلة للصفحات 1–604 والأرباع 1–240، ولا توجد آية فارغة النص.
- **FR-DATA-5:** شاشة "حول التطبيق" تذكر مصدر النص (Tanzil) وشروط ترخيصه.

### 2.2 اختيار المقطع (FR-SEL)
- **FR-SEL-1:** طرق الاختيار: (أ) سورة + من آية/إلى آية، (ب) صفحة أو نطاق صفحات، (ج) جزء، (د) حزب، (هـ) ربع، (و) **مخصص**: قائمة آيات قادمة من "الأخطاء المتكررة" أو "المراجعة".
- **FR-SEL-2:** كل اختيار يُحوَّل إلى `PassageRanges = Array<[startAyahId, endAyahId]>` مرتبة وغير متداخلة.
- **FR-SEL-3:** تُعرض معلومات المقطع دون نصه: التسمية (مثل "البقرة 1–5 · صفحة 2")، وعدد الآيات والكلمات. تحذير فوق 1500 كلمة (دون منع).
- **FR-SEL-4:** قائمة "آخر 10 مقاطع" وإمكانية تثبيت مقاطع مفضلة.

### 2.3 جلسة الكتابة (FR-TYPE)
- **FR-TYPE-1:** وضعا الجلسة: `memory` (الأساسي: النص مخفي، مع التلميحات) و`copy` (النسخ للتدرّب: النص العثماني ظاهر ويكتب المستخدم تحته).
- **FR-TYPE-2:** وضعا التصحيح: `live` (لحظي) و`after` (بعد الإنهاء). يُختاران قبل البدء ويُحفظ الافتراضي في الإعدادات.
- **FR-TYPE-3:** وضع التشكيل: `none` أو `strict` أو `flexible` (انظر 4.4).
- **FR-TYPE-4:** **المؤقت يبدأ عند أول تغيير فعلي** في محتوى منطقة الكتابة، لا عند فتح الشاشة. يتوقف عند الإنهاء أو الإيقاف المؤقت.
- **FR-TYPE-5:** الإنهاء بزر "إنهاء" أو `Ctrl+Enter`. في وضع `copy` يظهر شريط "اكتملت الكلمات" عند وصول عدد الكلمات المكتوبة لعدد كلمات المقطع.
- **FR-TYPE-6:** يُمنع اللصق (`paste`) والإفلات (`drop`) وقائمة السياق في منطقة الكتابة.
- **FR-TYPE-7:** إيقاف مؤقت/استئناف (`Ctrl+P`). إعداد اختياري (افتراضه مغلق): **استثناء فترات التوقف الأطول من N ثانية** من مدة السرعة (N افتراضياً 5).
- **FR-TYPE-8:** إلغاء الجلسة (`Esc`) بتأكيد، ولا يُحفظ شيء.
- **FR-TYPE-9:** منطقة الكتابة RTL، وحجم الخط قابل للضبط (18–48px).

### 2.4 الوضع اللحظي (FR-LIVE)
- **FR-LIVE-1:** تحت منطقة الكتابة لوحة **مرآة (mirror)** تعرض الكلمات المكتوبة المكتملة (التي يعقبها فراغ) ملوّنة: صحيحة=أخضر، خطأ كامل=أحمر، خفيف=كهرماني، بتلميح=أزرق، زائدة=أحمر مشطوب. الكلمة الجارية لا تُلوَّن.
- **FR-LIVE-2:** لا تُكشف الكلمة الصحيحة افتراضياً. إعداد "أظهر الصحيح عند الخطأ" (افتراضه مغلق) يعرضها في tooltip.
- **FR-LIVE-3:** يجري التصحيح اللحظي في Web Worker عندما يزيد المقطع عن 300 كلمة، وتُؤجَّل المقارنة 150ms بعد آخر ضغطة (debounce).
- **FR-LIVE-4:** شريط السرعة (المؤقت، الكلمات، السرعة الحالية) يتحدث كل ثانية.

### 2.5 وضع "بعد الانتهاء" (FR-AFTER)
- **FR-AFTER-1:** أثناء الكتابة يظهر المؤقت وعدد الكلمات فقط، دون أي تلوين. تُحسب المقارنة عند الإنهاء ثم يُعرض التقرير.

### 2.6 التلميحات (FR-HINT) — وضع `memory` فقط
- **FR-HINT-1:** زر واحد "تلميح" (`Ctrl+H`) يتدرج: المستوى 1 = أول حرف من الكلمة المتوقعة التالية، المستوى 2 = الكلمة كاملة، المستوى 3 = الآية الحالية كاملة (بالعثماني). الضغط المتكرر في الموضع نفسه يرفع المستوى، وينزل لـ 1 عند تقدّم الموضع.
- **FR-HINT-2:** تُسجَّل كل تلميحة `{level, ayahId, wordIndex, atMs}`، وتؤثر على الدقة (انظر 4.7).
- **FR-HINT-3:** "الكلمة المتوقعة التالية" = المرجع التالي لآخر كلمة مرجعية تمت محاذاتها في آخر مقارنة (أو أول المقطع إن لم توجد).

### 2.7 المقارنة والأخطاء (FR-CMP)
- **FR-CMP-1:** المقارنة على مستوى **الكلمات** لا الحروف، على النص المطبَّع (4.1–4.3).
- **FR-CMP-2:** أنواع الأخطاء وشدتها:

| `type` | الاسم في الواجهة | `severity` |
|---|---|---|
| `wrong_word` | كلمة خاطئة | full |
| `missing_word` | كلمة ناقصة | full |
| `missing_passage` | مقطع ناقص (كلمتان فأكثر) | full |
| `extra_words` | كلمات زائدة | full |
| `misplaced` | كلمة في غير موضعها | full |
| `misplaced_block` | مقطع في غير موضعه (3 كلمات فأكثر) | full |
| `ayah_order` | آية مقدَّمة/مؤخَّرة | full |
| `spelling_slip` | خطأ إملائي بسيط | light |
| `spacing_slip` | خطأ في الفصل/الوصل بين الكلمات | light |
| `tashkeel` | خطأ في التشكيل | light |

- **FR-CMP-3:** **المتشابهات:** إذا كان الخطأ (`wrong_word`/`extra_words`/`missing_*`/`misplaced*`) وكانت الكلمات التي كتبها المستخدم حول موضع الخطأ تقع في آية أخرى، يُرفق بالخطأ `similarAyahId` ويظهر تنبيه "هذه العبارة وردت أيضاً في سورة كذا آية كذا".
- **FR-CMP-4:** البسملة: انظر 4.5.

### 2.8 تقرير الجلسة (FR-REP)
- **FR-REP-1:** ملخص: المدة، السرعة الإجمالية والصافية، الدقة، عدد الأخطاء حسب النوع، عدد التلميحات.
- **FR-REP-2:** النص المكتوب بألوان الكلمات، بجوار النص المرجعي (إملائي مشكول) بألوانه، مع الربط بين الخطأ وموضعه.
- **FR-REP-3:** قائمة الأخطاء قابلة للتصفية بالنوع، وكل عنصر يعرض: السورة والآية، الكلمة المكتوبة والصحيحة، وبطاقة المتشابه إن وجدت. وزر "عرض الآية كاملة" (بالنص العثماني).
- **FR-REP-4:** زر **"ليس خطأ"** على كل خطأ يستبعده ويعيد حساب المقاييس، ويُحفظ الاستبعاد (`ignored=1`).
- **FR-REP-5:** إجراءات: إعادة المقطع، تدريب على آيات الأخطاء فقط، إضافة المقطع للمراجعة، تصدير التقرير.

### 2.9 الإحصائيات والهدف اليومي (FR-STAT, FR-GOAL)
- **FR-STAT-1:** رسم تطور السرعة الصافية والدقة عبر الجلسات، وعدد الجلسات يومياً، وخريطة حرارية للأيام (آخر 12 أسبوعاً)، والإجماليات (جلسات، دقائق، كلمات)، وأفضل الأرقام. تصفية: 7 أيام / 30 / 90 / الكل.
- **FR-GOAL-1:** هدف يومي من نوعين: `minutes` (افتراضي 10) أو `ayahs`، يُضبط في الإعدادات. يظهر التقدم في الرئيسية.
- **FR-GOAL-2:** **السلسلة (streak):** عدد الأيام المتتالية التي تحقق فيها الهدف، بحسب التوقيت المحلي. تُحسب من جدول الجلسات دون جدول مستقل.

### 2.10 المراجعة الذكية (FR-REV)
- **FR-REV-1:** كل مقطع تُنهى فيه جلسة يمكن إضافته لقائمة المراجعة (`review_items`)، أو تلقائياً بحسب إعداد.
- **FR-REV-2:** الجدولة بخوارزمية **SM-2** المبسّطة (4.9). صفحة "مراجعة اليوم" تعرض المقاطع المستحقة، وتبدأ جلسة بنقرة.
- **FR-REV-3:** عند إنهاء جلسة على مقطع موجود في المراجعة يُحدَّث جدوله تلقائياً.

### 2.11 الأخطاء المتكررة (FR-MIS)
- **FR-MIS-1:** صفحة تجمّع الأخطاء حسب `(ayahId, wordIndex)`، مرتبة بعدد التكرار ثم الأحدث، مع تصفية بالنوع والفترة (تستثني `ignored`).
- **FR-MIS-2:** زر "تدريب موجَّه": يبني مقطعاً **مخصصاً** من الآيات المحددة ويبدأ جلسة.

### 2.12 الملفات الشخصية (FR-PROF)
- **FR-PROF-1:** عدة ملفات شخصية على الجهاز، لكل منها جلساتها وإعداداتها ومراجعاتها. شاشة اختيار الملف عند الإقلاع (تتذكر آخر ملف).
- **FR-PROF-2:** إنشاء/إعادة تسمية/حذف (بتأكيد) ملف شخصي.

### 2.13 الإعدادات (FR-SET)
الثيم (فاتح/داكن/النظام)، الخط (الأميري أو بدائله) وحجمه، وضع التشكيل الافتراضي، وضع التصحيح الافتراضي، وضع الجلسة الافتراضي، صرامة الهمزات، إظهار الصحيح عند الخطأ، استثناء فترات التوقف، البسملة، الهدف اليومي، النسخ الاحتياطي والاستعادة.

### 2.14 التصدير (FR-EXP)
- **FR-EXP-1:** تقرير جلسة بصيغة **PDF** (بالخط الموجود في التطبيق) و**CSV** للأخطاء و**JSON** للجلسة.
- **FR-EXP-2:** **نسخة احتياطية** للملف الشخصي (JSON واحد برقم إصدار المخطط) واستعادتها (دمج أو استبدال بتأكيد).

### 2.15 الواجهة (FR-UI)
- **FR-UI-1:** واجهة عربية RTL، طابع **أخضر وذهبي** مع زخرفة هندسية خفيفة، ووضع داكن.
- **FR-UI-2:** شريط تنقل جانبي: الرئيسية، مقطع جديد، المراجعة، الأخطاء المتكررة، الإحصائيات، الإعدادات، حول.
- **FR-UI-3:** الحد الأدنى للنافذة 1000×700، وتتكيف الشاشة مع التكبير حتى 150%.
- **FR-UI-4:** اختصارات: `Ctrl+Enter` إنهاء، `Ctrl+P` إيقاف/استئناف، `Ctrl+H` تلميح، `Esc` إلغاء.

---

## 3. المتطلبات غير الوظيفية (NFR)

- **NFR-1 (دون إنترنت):** لا طلبات شبكة إطلاقاً، ولا CDN. الخطوط والبيانات مضمَّنة.
- **NFR-2 (الأداء):** إقلاع < 3 ثوان. مقارنة مقطع من 3000 كلمة < 1 ثانية. الواجهة لا تتجمد أثناء الكتابة (Worker للمقاطع الطويلة).
- **NFR-3 (الأمان):** `contextIsolation: true`، `nodeIntegration: false`، واجهة preload ضيقة ومكتوبة الأنواع، وCSP صارمة. لا `eval`.
- **NFR-4 (البيانات):** تُحفظ في `app.getPath('userData')`. عمليات الكتابة ذرّية، ومخطط قاعدة البيانات له `user_version` وترحيلات (migrations).
- **NFR-5 (الجودة):** TypeScript strict، ESLint + Prettier، واختبارات `core` بتغطية أسطر ≥ 85%.
- **NFR-6 (الوصولية):** تباين كافٍ في الثيمين، وتنقل كامل بالكيبورد، وحجم خط قابل للتكبير.
- **NFR-7 (الترجمة):** كل النصوص عبر `t('key')` من `ar.ts` ليسهل إضافة لغات لاحقاً.
- **NFR-8 (الخطوط):** تُضمَّن خطوط **OFL فقط** (Amiri Quran، Amiri، Scheherazade New، Noto Naskh Arabic لعرض النص؛ Tajawal للواجهة). لا يُضمَّن خط قبل التحقق من ترخيصه.
- **NFR-9 (التغليف):** مثبّت NSIS ونسخة محمولة. البيانات تبقى عند التحديث.

---

## 4. مواصفات الخوارزميات (قلب المشروع)

### 4.1 التطبيع (`normalize`)
يُطبَّق على **المرجع** و**نص المستخدم** بالطريقة نفسها. الدالة: `normalizeWord(raw, opts) → { key: string, marks: string[] }` حيث `key` الحروف الأساسية بلا تشكيل، و`marks[i]` تشكيل الحرف رقم i بصيغة قانونية.

الخيارات: `hamzaMode: 'lenient' | 'strict'` (الافتراضي `lenient`).

| القاعدة | التفصيل |
|---|---|
| إزالة | التطويل `ـ`؛ علامات المصحف (`U+06D6–U+06DC`, `U+06DF–U+06E8`, `U+06EA–U+06ED`, `U+06DD`, `U+06DE`, `U+06E9`)؛ الألف الخنجرية `U+0670`؛ الرموز غير المرئية (`U+200B–U+200F`, `U+FEFF`) |
| الألف | `أ إ آ ٱ` ← `ا` (في `lenient`). في `strict` يبقى `أ إ آ` كما هي و`ٱ` ← `ا` |
| الهمزة | `ؤ ئ ء` ← `ء` (في `lenient`). لا تُحذف الهمزة المنفردة حتى لا يختلط "ما" و"ماء" |
| الياء | `ى` ← `ي`، و`ی` ← `ي` |
| الكاف | `ک` ← `ك` |
| التاء المربوطة والهاء | **تبقيان متمايزتين** (الفرق بينهما `spelling_slip`) |
| الترقيم | حذف `، ؛ ؟ . , ! " ' ( ) [ ] { } « » - ۞ ۝ ۩` |
| الأرقام | أي رمز كله أرقام (عربية/هندية/لاتينية) يُهمَل ولا يُعد كلمة |
| التشكيل | تُحوَّل الحركات إلى `marks` بترتيب قانوني: الشدة أولاً ثم الحركة/التنوين/السكون |
| `variantMap` | جدول تبديل لصيغ إملائية شائعة بعد التطبيع (مثل `الصلوة→الصلاة`، `الزكوة→الزكاة`، `الحيوة→الحياة`، `الرحمان→الرحمن`، `هاذا→هذا`، `لاكن→لكن`، `ذالك→ذلك`، `اولائك→اولئك`) في `src/core/normalize/variants.ts`. يُطبَّق على الطرفين، وإذا غيّر طول المفتاح تُلغى `marks` لتلك الكلمة |

**جدول أمثلة (تُبنى عليه الاختبارات):**

| المُدخل | `key` المتوقع | ملاحظة |
|---|---|---|
| `الرَّحْمَٰنِ` | `الرحمن` | |
| `ٱللَّهِ` | `الله` | |
| `آمَنُوا` | `امنوا` | |
| `مُؤْمِنِينَ` | `مءمنين` | |
| `رَءُوفٌ` و`رؤوف` | `رءوف` للاثنين | |
| `هُدًى` | `هدي` | |
| `مَاءً` | `ماء` | ≠ `ما` |
| `ذَٰلِكَ` | `ذلك` | |
| `الصلوة` | `الصلاة` | `variantMap` |
| `رحمة` مقابل `رحمه` | مفتاحان مختلفان | يصنَّف `spelling_slip` |
| `أنزل` مقابل `انزل` | متساويان في `lenient`، مختلفان في `strict` | |
| `١٢٣` و`۝` | تُهمل | |

**تنبيه معروف:** في `lenient` لا يُميَّز `إنّ` من `أنّ` عند الكتابة بلا همزة؛ وهو مقصود (تساهل مع الكتابة السريعة). وضع `strict` متاح لمن يريد التمييز.

### 4.2 التقطيع (`tokenize`)
- يُقسَّم النص الخام على المسافات والأسطر الجديدة **أولاً**، ثم تُطبَّع كل قطعة. القطع التي تصبح فارغة بعد التطبيع تُحذف.
- لكل كلمة مكتوبة: `TypedWord { index, raw, rawStart, rawEnd, key, marks }` ليُلوَّن الموضع الأصلي في الواجهة.
- لكل كلمة مرجعية: `RefWord { id, ayahId, wordIndex, text, key, marks }` من نص **Simple** لكل آية، و`id` تسلسلي داخل المقطع.

### 4.3 المحاذاة والتصنيف (`compare`)
المدخلات: `refWords[]`، `typedWords[]`، `options { tashkeelMode, hamzaMode, bismillah }`. المخرجات: `CompareResult`.

الخطوات بالترتيب:
1. **Diff** على `key` بخوارزمية Myers أو LCS يعطي عمليات: `EQUAL`، `DELETE` (كلمة مرجعية ناقصة)، `INSERT` (كلمة مكتوبة زائدة).
2. **البسملة** (4.5) قبل التصنيف.
3. **الفصل/الوصل:** في المناطق غير المتطابقة، إذا كانت كلمة مكتوبة = دمج كلمتين مرجعيتين متتاليتين (أو العكس) فهي `spacing_slip` (خطأ واحد).
4. **التقديم والتأخير:** إذا تطابق تتابع كلمات مكتوبة زائدة (`INSERT`) مع تتابع كلمات مرجعية ناقصة (`DELETE`) في موضع آخر: طوله 1–2 ← `misplaced`، 3 فأكثر ← `misplaced_block`، وإذا غطّى آيات كاملة ← `ayah_order`. خطأ واحد لكل تتابع.
5. **الاستبدال:** قرينان `DELETE`+`INSERT` متقابلان: إذا كان الفرق بحرف واحد (مسافة Levenshtein ≤ 1) وطول الكلمة المرجعية ≥ 4، أو كان الفرق في `ة/ه` فقط ← `spelling_slip`؛ وإلا ← `wrong_word`. ويُحسب كل استبدال خطأً واحداً.
6. **ما تبقى:** `DELETE` طوله 1 ← `missing_word`، وطوله ≥ 2 ← `missing_passage` (خطأ واحد مع `refLen`). و`INSERT` المتصل ← `extra_words` (خطأ واحد لكل تتابع، مع `typedLen`).
7. **التشكيل** (4.4).
8. **المتشابهات** (4.8) تُرفق بالأخطاء المؤهلة.
9. **الحالات:** `refStatus[i] ∈ {correct, light, full, missing}` و`typedStatus[j] ∈ {correct, light, full, extra}` و`lastAlignedRefIndex`.

الأنواع (مرجع للتنفيذ):
```ts
export type ErrorType = 'wrong_word'|'missing_word'|'missing_passage'|'extra_words'|'misplaced'|'misplaced_block'|'ayah_order'|'spelling_slip'|'spacing_slip'|'tashkeel';
export interface CompareError {
  type: ErrorType; severity: 'full'|'light';
  refStart: number; refLen: number;       // indexes in refWords (refLen may be 0 for extra_words)
  typedStart: number; typedLen: number;   // indexes in typedWords (typedLen may be 0 for missing_*)
  ayahId: number; similarAyahId?: number; ignored?: boolean;
}
export interface CompareResult {
  refStatus: Array<'correct'|'light'|'full'|'missing'>;
  typedStatus: Array<'correct'|'light'|'full'|'extra'>;
  errors: CompareError[]; lastAlignedRefIndex: number;
}
```

### 4.4 وضع التشكيل
- **`none`:** يُتجاهل التشكيل كلياً.
- **`strict`:** بعد تطابق الهيكل، يُقارن `marks` حرفاً بحرف؛ أي اختلاف أو غياب ← خطأ `tashkeel` واحد للكلمة (light).
- **`flexible`:** الكلمة بلا أي تشكيل مقبولة. إن كتب المستخدم تشكيلاً على حرف فيجب أن يطابق المرجع لذلك الحرف، وإلا ← `tashkeel`. الحروف التي لم يشكّلها تُقبل.
- **قيد معروف:** نص Simple يتبع اصطلاحات التجويد (حروف بلا سكون في الإدغام مثلاً)، فقد يظهر خطأ تشكيل مصطنع. لذلك زر "ليس خطأ" (FR-REP-4) ضروري.

### 4.5 البسملة
- إعداد `bismillah`: `tolerate` (الافتراضي) أو `require`.
- **`tolerate`:** لا تُطلب. إذا كتب المستخدم البسملة في بداية مقطع يبدأ بأول آية من سورة (غير الفاتحة والتوبة)، أو عند حدّ سورتين داخل المقطع، فلا تُحسب خطأً زائداً (يُتجاهل تتابع `بسم الله الرحمن الرحيم` في هذه المواضع فقط).
- **`require`:** تُضاف بسملة افتراضية للمرجع عند بداية كل سورة (غير الفاتحة والتوبة) ويُحاسَب على غيابها.
- في الفاتحة البسملة آية أولى أصلية في المرجع ولا تحتاج معالجة.

### 4.6 التلميحات والحساب
انظر 2.6. وتأثيرها على الدقة موصوف في 4.7.

### 4.7 المقاييس (`metrics`)
- `activeMs` = المدة من أول ضغطة حتى الإنهاء مطروحاً منها الإيقاف اليدوي (ومطروحاً منها التوقفات الأطول من N ثانية إن فُعّل الإعداد). `minutes = max(activeMs, 1000) / 60000`.
- `speedChars` = مجموع أحرف `key` للكلمات المكتوبة + (عدد الكلمات المكتوبة − 1) للمسافات.
- **السرعة الإجمالية** `grossWpm = (speedChars / 5) / minutes`.
- **وحدات الخطأ** `errorUnits` = مجموع (خطأ full = 1، خطأ light = 0.5) لكل **حدث خطأ** غير مستبعد.
- **السرعة الصافية** `netWpm = max(0, grossWpm − errorUnits / minutes)`.
- **الدقة:** لكل كلمة مرجعية رصيد `credit`: صحيحة=1، light=0.5، full أو ناقصة=0. ثم يُطبَّق سقف التلميح: مستوى 1 ← 0.5 كحد أقصى لتلك الكلمة، مستوى 2 ← 0، مستوى 3 ← 0 لكل كلمات تلك الآية. ثم `accuracy = clamp(0..100, 100 × (Σ credit − extraPenalty) / refWords)` حيث `extraPenalty` = عدد أحداث `extra_words` غير المستبعدة (light=0.5).
- تُعاد الدقة والسرعة عند استبعاد خطأ ("ليس خطأ").

### 4.8 المتشابهات
- **وقت البناء** (`scripts/build-mutashabihat.ts`): من نص كل آية المطبَّع (`lenient`، بلا تشكيل) تُستخرج **تتابعات من 3 كلمات** (shingles). تُهمل التتابعات التي تظهر في أكثر من `MAX_DF = 30` آية. لكل زوج آيات يشتركان في تتابع: `score = shared / min(count(a), count(b))`. يُحتفظ بأفضل 5 جيران لكل آية (`score ≥ 0.3` أو `shared ≥ 2`). المخرجات: `mutashabihat.json` (`ayahId → [[otherId, score]]`) و`shingles.json` (`shingle → ayahIds` للتتابعات ذات التكرار 2 إلى `MAX_DF`).
- **وقت التشغيل** (`findSimilarAyah`): لخطأ في آية A، تؤخذ كلمات المستخدم من موضع الخطأ −2 إلى +2، وتُستخرج تتابعاتها الثلاثية وتُبحث في `shingles.json`. تُعاد أكثر آية B ≠ A تكراراً، بشرط ألا يكون التتابع موجوداً أصلاً في A. وإلا `undefined`.
- ثوابت `MAX_DF` وحدّ التشابه تُضبط بالمراجعة اليدوية لعينة (المهمة T-05.1).

### 4.9 المراجعة (SM-2 المبسّط)
جودة الجلسة `q` من الدقة: ≥98→5، ≥95→4، ≥90→3، ≥80→2، ≥60→1، وإلا 0.
- إن `q < 3`: `repetitions = 0`، `interval = 1` يوم.
- وإلا: `repetitions++`؛ `interval = 1` عند أول مرة، `6` عند الثانية، ثم `round(interval × ease)`.
- `ease = max(1.3, ease + 0.1 − (5−q) × (0.08 + (5−q) × 0.02))`، والبداية 2.5.
- `due_date = اليوم المحلي + interval` (تاريخ `YYYY-MM-DD`).

---

## 5. نموذج البيانات

### 5.1 الملفات الثابتة (`resources/data/`)
```jsonc
// quran.json
{
  "meta": { "source": "Tanzil", "ayahCount": 6236, "surahCount": 114 },
  "surahs": [ { "id": 1, "name": "الفاتحة", "ayahCount": 7 } ],
  "ayahs":  [ { "id": 1, "s": 1, "a": 1, "uth": "...", "simple": "...", "page": 1, "juz": 1, "rub": 1 } ]
}
// mutashabihat.json : { "<ayahId>": [[otherAyahId, score], ...] }
// shingles.json     : { "<w1 w2 w3>": [ayahId, ...] }
```

### 5.2 قاعدة SQLite (بيانات المستخدم)
```sql
CREATE TABLE profiles (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, created_at INTEGER NOT NULL,
  settings_json TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE sessions (
  id INTEGER PRIMARY KEY,
  profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  started_at INTEGER NOT NULL, duration_ms INTEGER NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('memory','copy')),
  correction TEXT NOT NULL CHECK (correction IN ('live','after')),
  tashkeel TEXT NOT NULL CHECK (tashkeel IN ('none','strict','flexible')),
  passage_json TEXT NOT NULL,           -- [[startAyahId,endAyahId],...]
  typed_text TEXT NOT NULL,
  ref_words INTEGER NOT NULL, typed_words INTEGER NOT NULL,
  gross_wpm REAL NOT NULL, net_wpm REAL NOT NULL, accuracy REAL NOT NULL,
  error_count INTEGER NOT NULL, hints_json TEXT NOT NULL DEFAULT '[]'
);
CREATE TABLE session_errors (
  id INTEGER PRIMARY KEY,
  session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  type TEXT NOT NULL, severity TEXT NOT NULL CHECK (severity IN ('full','light')),
  ayah_id INTEGER, word_index INTEGER, span_len INTEGER NOT NULL DEFAULT 1,
  ref_text TEXT, typed_text TEXT, similar_ayah_id INTEGER,
  ignored INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE review_items (
  id INTEGER PRIMARY KEY,
  profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  passage_json TEXT NOT NULL, passage_key TEXT NOT NULL,
  repetitions INTEGER NOT NULL DEFAULT 0, interval_days INTEGER NOT NULL DEFAULT 0,
  ease REAL NOT NULL DEFAULT 2.5, due_date TEXT NOT NULL, last_quality INTEGER,
  UNIQUE (profile_id, passage_key)
);
CREATE INDEX idx_sessions_profile_time ON sessions(profile_id, started_at);
CREATE INDEX idx_errors_session ON session_errors(session_id);
CREATE INDEX idx_errors_ayah ON session_errors(ayah_id);
CREATE INDEX idx_review_due ON review_items(profile_id, due_date);
```
`passage_key` = `ranges.map(r => r.join('-')).join(',')`. وكل الوصول للقاعدة عبر واجهة `Repository` (`src/main/db/repository.ts`) ليسهل الاستبدال بـ JSON لو لزم.

### 5.3 مفاتيح الإعدادات (`settings_json`)
```ts
interface Settings {
  theme: 'light'|'dark'|'system';
  fontFamily: 'amiri-quran'|'amiri'|'scheherazade'|'noto-naskh'; fontSize: number; // 18–48
  sessionMode: 'memory'|'copy'; correction: 'live'|'after'; tashkeel: 'none'|'strict'|'flexible';
  hamzaMode: 'lenient'|'strict'; showCorrectOnError: boolean;
  excludeIdleGaps: boolean; idleThresholdMs: number;        // default false / 5000
  bismillah: 'tolerate'|'require';
  dailyGoal: { type: 'minutes'|'ayahs'; target: number };   // default minutes / 10
  autoAddToReview: boolean;
}
```

---

## 6. الشاشات

1. **اختيار الملف الشخصي** (عند الإقلاع).
2. **الرئيسية:** ترحيب، الهدف اليومي والسلسلة، المراجعات المستحقة، آخر المقاطع، زر "مقطع جديد".
3. **مقطع جديد:** تبويبات (سورة/آيات · صفحة · جزء · حزب/ربع)، ومعلومات المقطع، واختيار وضع الجلسة والتصحيح والتشكيل، وزر "ابدأ".
4. **شاشة الكتابة:** شريط علوي (المقطع، المؤقت، الكلمات، السرعة)، منطقة الكتابة الكبيرة، لوحة المرآة (في `live`)، النص المرجعي (في `copy`)، أزرار: تلميح، إيقاف مؤقت، إنهاء، إلغاء.
5. **تقرير الجلسة** (FR-REP).
6. **المراجعة:** قائمة مستحقة اليوم + القادمة.
7. **الأخطاء المتكررة** (FR-MIS).
8. **الإحصائيات** (FR-STAT).
9. **الإعدادات**، و**حول التطبيق**.

**الثيم (قابل للتعديل):**
- فاتح: الخلفية `#FAF7F0`، السطح `#FFFFFF`، الأساسي `#1F6F5C`، الذهبي `#C9A24B`، النص `#1E2A27`
- داكن: الخلفية `#0E1715`، السطح `#15221F`، الأساسي `#3BA68A`، الذهبي `#D9B45C`، النص `#E8EFEA`
- حالات: صحيح `#2E8B57`، خطأ `#C0392B`، خفيف `#D98E04`، تلميح `#2F7DD1`

---

## 7. خطة الاختبار

- **وحدات `core`:** جدول التطبيع (4.1)، ثم حالات المحاذاة المجرّدة:
  - مرجع `a b c d`، مكتوب `a b d` ← `missing_word` واحد.
  - مرجع `a b c d e`، مكتوب `a e` ← `missing_passage` واحد بطول 3.
  - مرجع `a b c`، مكتوب `a x b c` ← `extra_words` واحد.
  - مرجع `a b c d`، مكتوب `a c b d` ← `misplaced` واحد.
  - فرق حرف في كلمة من ≥4 أحرف ← `spelling_slip`؛ `رحمة/رحمه` ← `spelling_slip`.
  - مرجع `يا ايها`، مكتوب `ياايها` ← `spacing_slip`.
- **اختبار شامل على نص حقيقي:** سورة الإخلاص (112) من `quran.json`: كتابتها صحيحة ← 0 أخطاء ودقة 100؛ حذف كلمتين متتاليتين ← `missing_passage` واحد بطول 2؛ استبدال كلمة ← `wrong_word` واحد. (نص المستخدم في الاختبار يُنتج بتشغيل المطبِّع على بيانات المرجع ثم يُراجَع يدوياً.)
- **الأداء:** مقارنة 3000 كلمة < 1 ثانية (اختبار آلي بحدّ زمني متسامح).
- **المقاييس:** مثال محسوب يدوياً لكل صيغة، ومنها حالات التلميح والاستبعاد.
- **المراجعة:** جدول قيم متوقعة لتسلسل جلسات (SM-2).
- **الواجهة:** اختبارات مكوّنات للمهم فقط (منطقة الكتابة: منع اللصق، بدء المؤقت عند أول ضغطة)، ثم قائمة فحص يدوي في T-14.4.

---

## 8. المخاطر وقراراتها

| الخطر | القرار |
|---|---|
| `better-sqlite3` لا يُبنى مع Electron | تجربة مبكرة في T-00.4؛ عند الفشل يُسجَّل في `docs/DECISIONS.md` وتُنفَّذ T-10.5 (مخزن JSON) |
| اختلاف اصطلاحات Tanzil عن المتوقع | مراجعة يدوية لأكثر الكلمات تكراراً (T-01.2)؛ وتُصلَح بـ`variantMap` أو بالمطبِّع |
| تنبيهات متشابهات كثيرة غير مفيدة | ضبط `MAX_DF` وحدّ التشابه بعد مراجعة عينة (T-05.1) |
| أخطاء تشكيل مصطنعة | زر "ليس خطأ" والوضع `flexible` |
| صعوبة الكتابة بالتشكيل | لوحة تشكيل اختيارية على الشاشة (T-08.9) |
| ترخيص Tanzil | قراءة الشروط قبل النشر وإظهار النسبة في "حول" |

---

## 9. المهام (للنسخ إلى Qwen Code، مهمة واحدة في كل مرة)

**قاعدة الإنجاز لكل مهمة:** `npm run typecheck` و`npm run lint` و`npm run test` تنجح، وسطر Accept يتحقق، ثم تعليم `[x]` وعمل commit.

### المتطلبات اليدوية (تنفّذها أنت قبل البدء، لا الأداة)

- [ ] **M-1:** تثبيت Node.js (إصدار LTS) وGit. وإذا طلبت المهمة T-00.4 أدوات بناء C++ فثبّت "Visual Studio Build Tools".
- [ ] **M-2:** تنزيل ملفات Tanzil من موقعه الرسمي إلى `resources/raw/`: النص **Uthmani** والنص **Simple** بصيغة "Text (with aya numbers)" (أسطر `sura|aya|text`)، وملف بيانات التقسيم (`quran-data.js` أو `.xml`) الذي يحوي الصفحات والأجزاء والأرباع وأسماء السور. وسمّها: `quran-uthmani.txt`, `quran-simple.txt`, `quran-data.*`. واحفظ ملف الترخيص/الشروط معها.
- [ ] **M-3:** تنزيل الخطوط (OFL) إلى `resources/fonts/`: Amiri Quran، Amiri، Scheherazade New، Noto Naskh Arabic، Tajawal. (ملفات `.woff2` أو `.ttf`).
- [ ] **M-4:** `git init` في مجلد المشروع، ووضع `QWEN.md` في الجذر، و`docs/REQUIREMENTS.md`، وأول commit.

---

### المرحلة 0 — التهيئة

- [ ] **T-00.1 — Scaffold**
  - **Files:** project root, `package.json`, `electron.vite.config.ts`, `tsconfig*.json`, `src/*` skeleton.
  - **Do:** Create an electron-vite project with React + TypeScript (strict). Create the folder layout from `QWEN.md`. Add npm scripts: `dev`, `build`, `test`, `typecheck`, `lint`, `data:build`, `dist`. `index.html` must use `<html lang="ar" dir="rtl">`.
  - **Accept:** `npm run dev` opens a window showing a placeholder Arabic page; `npm run typecheck` passes.

- [ ] **T-00.2 — Tailwind, theme tokens, fonts**
  - **Files:** `tailwind.config.ts`, `src/renderer/styles/*`, `src/renderer/app/ThemeProvider.tsx`.
  - **Do:** Add Tailwind CSS. Define the light/dark color tokens from section 6 as CSS variables. Load bundled fonts from `resources/fonts` via `@font-face` (Tajawal for UI, Amiri Quran for Quran text). Dark mode via a `dark` class on `<html>`; `ThemeProvider` supports light/dark/system.
  - **Accept:** a demo page shows UI text in Tajawal and a sample Arabic sentence in Amiri Quran; toggling theme changes colors; no network request is made.

- [ ] **T-00.3 — Tests and linting**
  - **Files:** `vitest.config.ts`, `.eslintrc*`, `.prettierrc`, `src/core/sanity.test.ts`.
  - **Do:** Configure Vitest (node environment for `src/core`), ESLint (TypeScript + React hooks rules) and Prettier. Add one trivial test.
  - **Accept:** `npm run test` and `npm run lint` pass.

- [ ] **T-00.4 — SQLite spike**
  - **Files:** `src/main/db/spike.ts`, `src/main/index.ts`, `docs/DECISIONS.md`.
  - **Do:** Install `better-sqlite3` and make it work with Electron (use `electron-builder install-app-deps` or the recommended rebuild step). In the main process open `userData/app.db`, create a table, insert and read a row, and log it.
  - **Accept:** works in `npm run dev`. If it cannot be made to work after reasonable effort, write the exact error and the decision "use JSON store (T-10.5)" in `docs/DECISIONS.md` and stop.

- [ ] **T-00.5 — Security and typed IPC skeleton**
  - **Files:** `src/main/index.ts`, `src/main/ipc.ts`, `src/preload/index.ts`, `src/shared/ipc-types.ts`.
  - **Do:** Set `contextIsolation: true`, `nodeIntegration: false`, a strict CSP meta tag (no remote sources), disable navigation/new windows. Expose `window.api` through `contextBridge` with typed methods; add one demo `ping()` channel.
  - **Accept:** renderer calls `window.api.ping()` and shows the result; `window.require` is undefined in the renderer.

- [ ] **T-00.6 — Packaging config**
  - **Files:** `electron-builder.yml`.
  - **Do:** Configure electron-builder for Windows x64: NSIS installer (per-user, Arabic-friendly product name placeholder) and a portable exe. Include `resources/data` and `resources/fonts` as extra resources.
  - **Accept:** `npm run dist` creates both an installer and a portable exe that launch and show the placeholder page.

---

### المرحلة 1 — بيانات القرآن

- [ ] **T-01.1 — Build script for quran.json**
  - **Files:** `scripts/build-quran-data.ts`, `src/core/quran/types.ts`, `resources/data/quran.json`.
  - **Do:** Read `resources/raw/quran-uthmani.txt`, `quran-simple.txt` (`sura|aya|text`, ignore comment/empty lines) and the Tanzil metadata file. Produce `resources/data/quran.json` using the schema in section 5.1 (`page`, `juz`, `rub` assigned from the metadata start positions; surah names and ayah counts from metadata). Run with `npm run data:build` (use `tsx`). Never modify the text, only parse it.
  - **Accept:** the script runs without errors and prints counts: 114 surahs, 6236 ayahs.

- [ ] **T-01.2 — Data validation tests**
  - **Files:** `src/core/quran/quran-data.test.ts`.
  - **Do:** Tests that fail on bad data: 114 surahs; 6236 ayahs; ids contiguous 1..6236; no empty `uth` or `simple`; every ayah has `page` 1..604, `juz` 1..30, `rub` 1..240, non-decreasing in ayah order; all 604 pages and 240 rubs are used; spot checks: surah 1 has 7 ayahs, surah 2 has 286, surah 9 has 129, surah 108 has 3, surah 114 has 6; ayah 1:1 is on page 1; ayah 2:1 is on page 2; the last ayah (114:6) is on page 604. Also write a debug script `npm run data:top-words` that prints the 100 most frequent normalized words so a human can review spelling conventions.
  - **Accept:** tests pass; the top-words list is saved to `docs/top-words.txt` for human review.

- [ ] **T-01.3 — Quran access module**
  - **Files:** `src/core/quran/quran.ts`, `src/core/quran/passage.ts`, `src/core/quran/passage.test.ts`.
  - **Do:** Implement `getAyah(id)`, `getSurah(n)`, `findAyahId(surah, ayah)`, and `resolvePassage(spec): PassageRanges` for specs: `{kind:'ayahRange', surah, from, to}`, `{kind:'pages', from, to}`, `{kind:'juz', n}`, `{kind:'hizb', n}`, `{kind:'rub', n}`, `{kind:'custom', ayahIds}`. Also `describePassage(ranges)` returning an Arabic label and counts (ayahs, words). Data is passed in or imported from `quran.json`.
  - **Accept:** tests: page 1 = ayahs 1:1–1:7; juz 1 ends at 2:141 and juz 2 starts at 2:142; juz 30 starts at 78:1 and ends at 114:6; hizb 1 = rubs 1–4; custom ids are merged into sorted non-overlapping ranges.

---

### المرحلة 2 — التطبيع والتقطيع

- [ ] **T-02.1 — normalizeWord**
  - **Files:** `src/core/normalize/normalize.ts`, `normalize.test.ts`.
  - **Do:** Implement section 4.1 (`normalizeWord(raw, opts) → {key, marks}`) with `hamzaMode`. Write the tests first from the examples table.
  - **Accept:** every row of the examples table passes, including strict vs lenient hamza behavior.

- [ ] **T-02.2 — variantMap**
  - **Files:** `src/core/normalize/variants.ts`, tests.
  - **Do:** Implement the `variantMap` from section 4.1 (post-normalization token replacement applied on both sides; drop `marks` when the key length changes). Make the map a plain exported object easy to extend.
  - **Accept:** `الصلوة`, `الرحمان`, `هاذا` map to the canonical keys; unrelated words are unchanged.

- [ ] **T-02.3 — tokenize typed text**
  - **Files:** `src/core/normalize/tokenize.ts`, tests.
  - **Do:** `tokenizeTyped(raw, opts): TypedWord[]` per section 4.2: split raw on whitespace/newlines first, normalize each piece, drop empty keys, keep `rawStart/rawEnd`.
  - **Accept:** tests: punctuation-only and digit-only pieces are dropped; offsets slice back to the original raw word; extra spaces/newlines do not create words.

- [ ] **T-02.4 — reference words builder**
  - **Files:** `src/core/normalize/reference.ts`, tests.
  - **Do:** `buildRefWords(ranges, quran, opts): RefWord[]` using the `simple` text of each ayah, with `ayahId`, `wordIndex` (inside the ayah) and sequential `id`.
  - **Accept:** for surah 112 the count of ref words equals the count of space-separated words after dropping empty keys; indexes are contiguous.

---

### المرحلة 3 — المحاذاة والتصنيف

- [ ] **T-03.1 — Word diff**
  - **Files:** `src/core/compare/diff.ts`, `diff.test.ts`.
  - **Do:** Generic `diffKeys(a: string[], b: string[])` (Myers or LCS) returning EQUAL / DELETE / INSERT ops with indices. Test-first.
  - **Accept:** property-style tests (random arrays: applying ops reconstructs `b` from `a`); 3000×3000 words completes < 1 s when the sequences are mostly similar.

- [ ] **T-03.2 — Base classification (replace / missing / extra)**
  - **Files:** `src/core/compare/classify.ts`, `types.ts`, tests.
  - **Do:** Implement steps 5 and 6 of section 4.3 plus the `CompareResult` and `CompareError` types. Include Levenshtein with the rules for `spelling_slip` (≤1 edit and ref length ≥ 4, or `ة/ه`-only difference).
  - **Accept:** the abstract test cases for `missing_word`, `missing_passage`, `extra_words`, `wrong_word`, `spelling_slip` from section 7 pass.

- [ ] **T-03.3 — Spacing and moved words**
  - **Files:** `src/core/compare/moves.ts`, tests.
  - **Do:** Implement steps 3 and 4 of section 4.3: `spacing_slip`, `misplaced`, `misplaced_block`, `ayah_order`. Must run before the generic replace classification.
  - **Accept:** the `misplaced` and `spacing_slip` cases from section 7 pass; a moved block of 4 words is one `misplaced_block` error.

- [ ] **T-03.4 — Tashkeel modes**
  - **Files:** `src/core/compare/tashkeel.ts`, tests.
  - **Do:** Implement section 4.4 for `none`, `strict`, `flexible` on words whose keys matched.
  - **Accept:** tests: in `none` marks never matter; in `strict` a missing mark is one `tashkeel` error; in `flexible` a word without marks passes and a word with a wrong mark gives `tashkeel`.

- [ ] **T-03.5 — Bismillah handling**
  - **Files:** `src/core/compare/bismillah.ts`, tests.
  - **Do:** Implement section 4.5 for `tolerate` and `require`.
  - **Accept:** typing the basmala before a surah that starts a passage (not 1 or 9) gives no error in `tolerate`; omitting it gives an error only in `require`.

- [ ] **T-03.6 — compare() orchestrator**
  - **Files:** `src/core/compare/compare.ts`, `compare.test.ts`.
  - **Do:** `compare(ref, typed, options): CompareResult` running all steps of section 4.3 in order and filling `refStatus`, `typedStatus`, `lastAlignedRefIndex`. Add the end-to-end tests on surah 112 from section 7.
  - **Accept:** all section 7 compare tests pass; 3000 words in < 1 s.

- [ ] **T-03.7 — Next expected word and hint data**
  - **Files:** `src/core/compare/hints.ts`, tests.
  - **Do:** `nextExpectedIndex(result)` (section 2.6 FR-HINT-3) and `buildHint(level, refWords, index)` returning the first letter, the word, or the whole ayah (with `uth` text).
  - **Accept:** tests for the three levels and for an empty typed text (index 0).

---

### المرحلة 4 — القياس

- [ ] **T-04.1 — Metrics**
  - **Files:** `src/core/metrics/metrics.ts`, tests.
  - **Do:** `computeMetrics(input)` implementing section 4.7: gross/net WPM, accuracy (with hint caps and extra penalty), error units, ignoring `ignored` errors.
  - **Accept:** hand-calculated examples in the test file pass, including hints level 1/2/3 and an ignored error.

- [ ] **T-04.2 — Session timer logic**
  - **Files:** `src/core/metrics/timer.ts`, tests.
  - **Do:** A pure reducer/state machine: states `idle → running ↔ paused → finished`; started by the first content change event; computes `activeMs` with manual pauses and the optional idle-gap exclusion. Time is passed in as an argument (no `Date.now()` inside).
  - **Accept:** tests with fake timestamps: timer does not start before the first keystroke; paused time is excluded; idle gaps are excluded only when enabled.

---

### المرحلة 5 — المتشابهات

- [ ] **T-05.1 — Build mutashabihat files**
  - **Files:** `scripts/build-mutashabihat.ts`, `resources/data/mutashabihat.json`, `shingles.json`, `docs/mutashabihat-sample.md`.
  - **Do:** Implement section 4.8 build step (3-word shingles, `MAX_DF = 30`, top 5 neighbors, score rule). Also output `docs/mutashabihat-sample.md` listing the 30 highest-scoring ayah pairs (with surah:ayah and both normalized texts) for human review. Add `npm run data:mutashabihat`.
  - **Accept:** files are generated; sample file exists; relations are symmetric where both sides qualify.

- [ ] **T-05.2 — findSimilarAyah**
  - **Files:** `src/core/mutashabihat/lookup.ts`, tests.
  - **Do:** Implement the runtime lookup from section 4.8 and wire it into `compare()` so qualifying errors get `similarAyahId`.
  - **Accept:** unit tests with a tiny fake index; an integration test checks that an error whose typed window matches another ayah's shingle receives that ayah id, and that a shingle also present in the expected ayah is ignored.

---

### المرحلة 6 — أساس الواجهة

- [ ] **T-06.1 — App shell and routing**
  - **Files:** `src/renderer/app/App.tsx`, `Sidebar.tsx`, `src/renderer/pages/*` (empty pages).
  - **Do:** RTL layout with a right-side sidebar (items from FR-UI-2), routing between empty pages (use `react-router` with `HashRouter`), min window size 1000×700.
  - **Accept:** every sidebar item opens its placeholder page; keyboard Tab order is sensible.

- [ ] **T-06.2 — i18n**
  - **Files:** `src/renderer/i18n/ar.ts`, `useT.ts`.
  - **Do:** Implement `t('key', params?)` with Arabic strings; move all existing hardcoded text into `ar.ts`.
  - **Accept:** no Arabic literals remain in `.tsx` files (check with a simple grep test).

- [ ] **T-06.3 — Base components**
  - **Files:** `src/renderer/components/ui/*`.
  - **Do:** Build Button, Card, Select, Tabs, Modal (confirm dialog), Toast, ProgressBar, Switch, Slider, EmptyState. Use theme tokens, logical classes, focus rings.
  - **Accept:** a `/dev/components` page shows all components in both themes.

- [ ] **T-06.4 — State stores**
  - **Files:** `src/renderer/store/*`.
  - **Do:** Zustand stores: `settingsStore` (with defaults from section 5.3), `profileStore`, `sessionStore` (skeleton). Settings load/save via `window.api` (stub for now).
  - **Accept:** changing the theme in a stub settings page updates the UI instantly.

---

### المرحلة 7 — اختيار المقطع

- [ ] **T-07.1 — Passage picker**
  - **Files:** `src/renderer/pages/NewPassagePage.tsx`, `components/passage/*`.
  - **Do:** Tabs: surah+ayah range, pages, juz, hizb/rub. Use `resolvePassage` and `describePassage`. Show the label and ayah/word counts, but never the Quran text. Warn above 1500 words.
  - **Accept:** each tab produces a correct `PassageRanges`; invalid ranges (from > to, out of bounds) are rejected with a message.

- [ ] **T-07.2 — Session options and start**
  - **Files:** same page.
  - **Do:** Add selectors for session mode, correction mode, tashkeel mode (defaults from settings) and a Start button that stores the options in `sessionStore` and navigates to the typing page.
  - **Accept:** starting opens the typing page with the right options visible in its top bar.

- [ ] **T-07.3 — Recent and favorite passages**
  - **Files:** store + page.
  - **Do:** Keep the last 10 passages (persisted in profile settings) and allow pinning favorites.
  - **Accept:** picking a recent passage fills the picker; pins persist after restart (once storage exists; use stub before).

---

### المرحلة 8 — شاشة الكتابة

- [ ] **T-08.1 — Session store and flow**
  - **Files:** `src/renderer/store/sessionStore.ts`.
  - **Do:** Connect the timer state machine (T-04.2) to the store: `start`, `onInput`, `pause`, `resume`, `finish`, `cancel`. Build `refWords` when the session is created.
  - **Accept:** unit tests (store only) for transitions: first input starts the timer; cancel resets everything.

- [ ] **T-08.2 — TypingArea component**
  - **Files:** `src/renderer/components/typing/TypingArea.tsx`.
  - **Do:** An RTL `textarea` with the chosen font and size. Block `paste`, `drop`, and the context menu. Emit input events with timestamps. Shortcuts: `Ctrl+Enter` finish, `Ctrl+P` pause, `Ctrl+H` hint, `Esc` cancel (with confirm). While paused the textarea is read-only.
  - **Accept:** component tests: paste is blocked; first keystroke triggers `onStart` once; shortcuts fire the callbacks.

- [ ] **T-08.3 — Live stats bar**
  - **Files:** `components/typing/StatsBar.tsx`.
  - **Do:** Show timer, typed word count, and current gross speed, refreshed every second without re-rendering the textarea.
  - **Accept:** the numbers are correct for a scripted input; the textarea does not lose focus or caret on updates.

- [ ] **T-08.4 — "After" correction mode**
  - **Files:** typing page.
  - **Do:** In `after` mode show no coloring; on finish call `compare()` and `computeMetrics()` and navigate to the report with the result.
  - **Accept:** a full run in `after` mode ends in the report page with correct numbers.

- [ ] **T-08.5 — Live mode with mirror and worker**
  - **Files:** `src/renderer/workers/compare.worker.ts`, `components/typing/Mirror.tsx`, `useLiveCompare.ts`.
  - **Do:** Run `compare()` in a Web Worker (always, but debounce 150ms; use the main thread only for < 300 words if simpler). The mirror shows completed words colored by `typedStatus` per FR-LIVE-1, optional tooltip with the correct word when `showCorrectOnError` is on.
  - **Accept:** with a 1000-word passage typing stays responsive; colors match `compare()` output; the current unfinished word is not colored.

- [ ] **T-08.6 — Hints**
  - **Files:** `components/typing/HintButton.tsx`, `HintCard.tsx`, store.
  - **Do:** Implement FR-HINT-1..3 using `buildHint` and `nextExpectedIndex`. The button escalates levels at the same position and resets when the position advances. Record hints in the session. Hidden in `copy` mode.
  - **Accept:** three presses show letter → word → whole ayah (Uthmani); hint records are passed to metrics.

- [ ] **T-08.7 — Copy-typing mode**
  - **Files:** typing page.
  - **Do:** In `copy` mode display the passage in Uthmani text above the textarea, grouped by ayah, with the next expected word subtly highlighted. Show the "all words typed" banner per FR-TYPE-5.
  - **Accept:** the displayed passage matches `uth` text for the chosen ranges; metrics work the same as `memory` mode.

- [ ] **T-08.8 — Pause, cancel, idle**
  - **Files:** typing page, store.
  - **Do:** Pause overlay that hides the typed text (so time cannot be gamed) and a Resume button; cancel confirmation; optional idle-gap exclusion from settings.
  - **Accept:** paused time is excluded from the duration; cancel returns to the picker with no session saved.

- [ ] **T-08.9 — Optional on-screen tashkeel palette**
  - **Files:** `components/typing/TashkeelPalette.tsx`.
  - **Do:** A small collapsible palette (fatha, damma, kasra, sukun, shadda, tanween) that inserts the mark at the caret. Off by default; toggled from the typing page and settings.
  - **Accept:** inserting a mark places it at the caret without moving focus away from the textarea.

---

### المرحلة 9 — تقرير الجلسة

- [ ] **T-09.1 — Report summary**
  - **Files:** `src/renderer/pages/ReportPage.tsx`, `components/report/Summary.tsx`.
  - **Do:** Show duration, gross/net speed, accuracy, error counts by type (with the Arabic labels from section 2.7), and hint count.
  - **Accept:** values equal `computeMetrics()` for a known fixture.

- [ ] **T-09.2 — Side-by-side comparison**
  - **Files:** `components/report/Comparison.tsx`.
  - **Do:** Two panes: typed words (colored by `typedStatus`, extras struck through) and reference words (colored by `refStatus`, missing ones highlighted). Clicking an error scrolls both panes to it. Reference words use the `simple` text with tashkeel in the Quran font.
  - **Accept:** the coloring matches `CompareResult` for fixtures covering every error type.

- [ ] **T-09.3 — Errors list and similar ayah cards**
  - **Files:** `components/report/ErrorList.tsx`, `SimilarAyahCard.tsx`.
  - **Do:** Filterable list (by type) showing surah:ayah, typed vs correct word, and a card when `similarAyahId` exists. A "show full ayah" button opens a modal with the Uthmani text.
  - **Accept:** filters work; the modal shows the right ayah.

- [ ] **T-09.4 — "Not an error" action**
  - **Files:** report store + components.
  - **Do:** A button on each error that sets `ignored`, recomputes metrics, and updates the UI (and storage after T-10.3).
  - **Accept:** ignoring one error changes accuracy and net speed exactly as `computeMetrics()` predicts.

- [ ] **T-09.5 — Report actions**
  - **Files:** report page.
  - **Do:** Buttons: retry same passage, practice errors only (custom passage from error ayahs), add to review, export (wired later in T-13).
  - **Accept:** "practice errors only" starts a session on exactly the error ayahs; retry reuses the same options.

---

### المرحلة 10 — التخزين

- [ ] **T-10.1 — Repository and migrations**
  - **Files:** `src/main/db/repository.ts`, `migrations.ts`, `sqliteRepository.ts`, tests.
  - **Do:** Define the `Repository` interface (profiles, sessions, errors, review items, settings). Implement it with `better-sqlite3` using the DDL in section 5.2, a `user_version` migration system, and foreign keys ON. Provide an in-memory DB for tests.
  - **Accept:** repository tests pass on an in-memory DB, including cascade delete of a profile.

- [ ] **T-10.2 — IPC for storage**
  - **Files:** `src/main/ipc.ts`, `src/preload/index.ts`, `src/shared/ipc-types.ts`.
  - **Do:** Typed IPC methods for every repository operation; validate inputs in the main process.
  - **Accept:** the renderer can create a profile and read it back.

- [ ] **T-10.3 — Profiles UI**
  - **Files:** `pages/ProfilesPage.tsx`.
  - **Do:** Startup profile picker (remembers the last one), create, rename, delete with confirmation.
  - **Accept:** switching profiles shows isolated data; deleting a profile removes its sessions.

- [ ] **T-10.4 — Save sessions and settings**
  - **Files:** store + IPC usage.
  - **Do:** Save each finished session with its errors (section 5.2), persist settings in `settings_json`, and load them on startup. Persist `ignored` changes.
  - **Accept:** after restarting the app, sessions and settings are still there.

- [ ] **T-10.5 — JSON store fallback (ONLY if T-00.4 decided so)**
  - **Files:** `src/main/db/jsonRepository.ts`.
  - **Do:** Implement the same `Repository` interface on a JSON file with atomic writes (write temp file then rename) and a `schemaVersion` field.
  - **Accept:** the same repository test-suite from T-10.1 passes against this implementation.

---

### المرحلة 11 — الإحصائيات والهدف اليومي

- [ ] **T-11.1 — Stats queries**
  - **Files:** `src/core/stats/stats.ts`, tests (pure functions over session arrays).
  - **Do:** Functions for series (net WPM, accuracy), sessions per day, totals, personal bests, heatmap data, period filtering, `computeStreak(sessions, goal, today)` and `dailyProgress`.
  - **Accept:** tests with fixtures including day boundaries in local time and a broken streak.

- [ ] **T-11.2 — Stats page**
  - **Files:** `pages/StatsPage.tsx`, `components/stats/*`.
  - **Do:** Recharts line/bar charts, an activity heatmap for 12 weeks, totals cards, and period filter (7/30/90/all). RTL-friendly axes.
  - **Accept:** the page renders correctly for empty data and for 200 sessions.

- [ ] **T-11.3 — Home widgets**
  - **Files:** `pages/HomePage.tsx`.
  - **Do:** Daily goal progress ring, streak counter, recent passages, and a start button. Goal type and target come from settings.
  - **Accept:** completing a session updates the progress without reload.

---

### المرحلة 12 — المراجعة والأخطاء المتكررة

- [ ] **T-12.1 — SM-2 core**
  - **Files:** `src/core/review/sm2.ts`, tests.
  - **Do:** Implement section 4.9: `qualityFromAccuracy`, `nextReview(item, q, today)`.
  - **Accept:** a table of expected results for a sequence of qualities (e.g. 5,5,5,2,4) passes.

- [ ] **T-12.2 — Review page and flow**
  - **Files:** `pages/ReviewPage.tsx`, store, IPC.
  - **Do:** List of due items today and upcoming ones. Starting an item opens a session on its passage; finishing updates its schedule (FR-REV-3). Support adding from the report and the `autoAddToReview` setting.
  - **Accept:** after a good session the item's due date moves forward by the SM-2 interval; after a bad one it is due tomorrow.

- [ ] **T-12.3 — Recurring mistakes**
  - **Files:** `src/core/stats/mistakes.ts`, `pages/MistakesPage.tsx`, tests.
  - **Do:** Aggregate errors by `(ayahId, wordIndex)` excluding `ignored`, sorted by count then recency; filters by type and period.
  - **Accept:** tests on fixtures; the page shows ayah reference, count, last seen and types.

- [ ] **T-12.4 — Targeted practice**
  - **Files:** `MistakesPage.tsx`, session start flow.
  - **Do:** "Targeted practice" builds a `custom` passage from the selected rows (whole ayahs) and starts a session.
  - **Accept:** the session reference text is exactly those ayahs in order.

---

### المرحلة 13 — الإعدادات والتصدير

- [ ] **T-13.1 — Settings page**
  - **Files:** `pages/SettingsPage.tsx`.
  - **Do:** Controls for every key in section 5.3 with live preview of font and size. Reset-to-defaults button.
  - **Accept:** every setting persists and takes effect without restart.

- [ ] **T-13.2 — PDF export**
  - **Files:** `src/main/export/pdf.ts`, `src/renderer/pages/PrintReport.tsx`.
  - **Do:** Render a print-styled report page in a hidden window and use `webContents.printToPDF`; save through a native save dialog. Use bundled fonts.
  - **Accept:** the PDF shows Arabic text correctly (joined letters, RTL) and the same numbers as the report.

- [ ] **T-13.3 — CSV and JSON export**
  - **Files:** `src/main/export/data.ts`.
  - **Do:** Export the errors of a session to CSV (UTF-8 with BOM so Excel shows Arabic) and the full session to JSON.
  - **Accept:** the CSV opens correctly in Excel with Arabic text.

- [ ] **T-13.4 — Backup and restore**
  - **Files:** `src/main/export/backup.ts`, settings UI.
  - **Do:** Export the current profile (settings, sessions, errors, review items) to one JSON with `schemaVersion`; import with a choice between merge and replace, validated before writing.
  - **Accept:** export → delete profile → import restores identical statistics; a malformed file is rejected with a clear message.

---

### المرحلة 14 — التلميع والتغليف

- [ ] **T-14.1 — Edge cases and error handling**
  - **Files:** various.
  - **Do:** React error boundaries with a friendly Arabic message; handle empty typed text on finish (confirm), very long input, window close during a session (confirm), corrupted DB/settings (recover with defaults and a notice).
  - **Accept:** each case has a test or a documented manual check.

- [ ] **T-14.2 — Performance pass**
  - **Files:** various.
  - **Do:** Measure startup time and a 3000-word live session; memoize heavy renders; virtualize long lists (errors, mistakes) if needed.
  - **Accept:** startup < 3 s on a mid-range laptop; no input lag with 3000 words.

- [ ] **T-14.3 — Accessibility and shortcuts**
  - **Files:** various.
  - **Do:** Check contrast in both themes, focus order, ARIA labels on icon buttons, a shortcuts help dialog, and ensure the UI works at 150% scaling.
  - **Accept:** full keyboard navigation works on every page.

- [ ] **T-14.4 — About page and attribution**
  - **Files:** `pages/AboutPage.tsx`, `resources/raw/LICENSE-*`.
  - **Do:** Show app version, Tanzil attribution and license text, and bundled fonts' licenses.
  - **Accept:** the page renders offline with all attributions.

- [ ] **T-14.5 — Final build and manual QA**
  - **Files:** `docs/QA.md`.
  - **Do:** Build installer and portable exe and run the checklist below on a clean Windows machine; record results in `docs/QA.md`.
  - **Accept:** all checklist items pass.

**قائمة الفحص اليدوي النهائي:**
1. التثبيت والإزالة، وتشغيل النسخة المحمولة.
2. إنشاء ملفين شخصيين، والتأكد من عزل البيانات.
3. جلسة `memory` + `live` على سورة قصيرة، بأخطاء من كل نوع، ومطابقة التقرير.
4. جلسة `memory` + `after` على صفحة كاملة.
5. جلسة `copy` والتأكد من ظهور النص العثماني.
6. التلميحات الثلاثة وأثرها على الدقة.
7. أوضاع التشكيل الثلاثة.
8. "ليس خطأ" وإعادة الحساب.
9. المراجعة الذكية والأخطاء المتكررة والتدريب الموجَّه.
10. التصدير (PDF/CSV/JSON) والنسخ الاحتياطي والاستعادة.
11. الوضع الداكن، وتكبير الخط، وتكبير النظام 150%.
12. العمل دون إنترنت (فصل الشبكة).
