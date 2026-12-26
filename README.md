# ISHARA | إشارة — Open Evidence & Data Lab (مستودع البيانات والأدلة المفتوح)

> **المختبر الصحفي الاستقصائي والتحليلي المستقل — بنية البيانات المفتوحة والملفات الحية**  
> **Independent Investigative & Analytical Media Lab — Open Evidence Repository & Living Dossiers**

## ما هو هذا المستودع؟ | What Is This Repository?
هذا المستودع هو البنية التحتية المفتوحة لغرفة أدلة **إشارة | ISHARA**:
- **لا أرقام يتيمة:** كل رقم في أي حلقة أو كاروسيل أو ريل مربوط بسجل علني (`EV-XXX`) يوثّق المصدر الأصلي والرابط المؤرشف وتاريخ السحب وحالة التحقق.
- **شفافية التضارب الإحصائي:** مقارنة صريحة بين الرقم الرسمي والمستقل والميداني.
- **قابلية الاقتباس عالميًا (`Cite This Dossier`):** بيانات مفتوحة بصيغتي `CSV` و`JSON` ليقتبس منها الصحفيون والباحثون الدوليون مباشرة.
- **سجل تعديلات غير صامت (`CHANGELOG.md`):** لا محو صامت؛ كل تصحيح أو حق رد يُوثَّق بالتاريخ والسبب.

## هيكل المستودع | Repository Structure
```text
ishara-open-evidence/
├── README.md                 # التعريف وطريقة الاقتباس والنشر
├── METHODOLOGY.md            # دستور التحقق ثلاثي الطبقات وبروتوكول حماية المصادر
├── CHANGELOG.md              # سجل التصحيحات وحق الرد العلني
├── schema/
│   └── supabase_schema.sql   # مخطط قاعدة بيانات Supabase مع Row Level Security (RLS)
├── data/
│   ├── traffic_signs.json    # منظومة إشارات المرور الصحفية الكاملة (12 إشارة)
│   ├── evidence.json         # قاعدة بيانات الأدلة (JSON)
│   └── evidence.csv          # قاعدة بيانات الأدلة المفتوحة (CSV)
└── web/
    ├── index.html            # موقع إشارة التفاعلي ثنائي اللغة (AR/EN)
    ├── styles.css            # نظام التصميم التحريري (WCAG 2.2 AAA + Swiss Grid + RTL/LTR)
    └── app.js                # محرك التصفية والبحث وتنزيل CSV/JSON والاقتباس الأكاديمي
```

## طريقة النشر الفوري (بتكلفة $0) | Zero-Cost Global Deployment
1. **قاعدة البيانات (Supabase):** نفّذ `schema/supabase_schema.sql` في مشروع Supabase لإنشاء الجداول وتفعيل سياسات الحماية `RLS`.
2. **الاستضافة العالمية (Cloudflare Pages):** ارفع مجلد `web/` مباشرة عبر Cloudflare Pages (مجاني 100%، غير محدود النطاق الترددي، ومحصّن عالميًا):
   ```bash
   npx wrangler pages deploy web --project-name ishara-media
   ```
3. **ربط الدومين:** اربط نطاق `ishara.media` من لوحة Cloudflare Pages.

## كيفية الاقتباس | How to Cite
**APA:**
> ISHARA Media Lab. (2026). *ISHARA Open Evidence Dataset* [Dataset]. Retrieved from https://ishara.media/evidence
