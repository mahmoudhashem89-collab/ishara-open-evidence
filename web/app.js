/* ==========================================================================
   ISHARA | إشارة — V4 Flagship Broadsheet + 12 Wayfinding Signs + Zero-Glitch RTL/LTR
   Supabase Live Backend + WordPress REST Bridge + Interactive Scrollytelling +
   Document Autopsy + Audio Narration + 1080x1350 Canvas Story Card + Layer-2 Open Data
   ========================================================================== */

const ASSET_BASE = (document.currentScript && document.currentScript.src)
  ? new URL(".", document.currentScript.src).href
  : "";
const assetUrl = (p) => (/^https?:\/\//.test(p) ? p : ASSET_BASE + p);

const SUPABASE_URL = "https://ruhivzdmtguzthjzlhqc.supabase.co";
const SUPABASE_KEY = "sb_publishable_lY6zbb7EkS9MkEiCcKqAeQ_nsIQm_dB";

const state = {
  lang: "ar",
  theme: localStorage.getItem("ishara_theme") || "paper",
  lowBw: localStorage.getItem("ishara_low_bw") === "1",
  activeSignal: "all",
  activeScope: "all",
  showAllGrid: false,
  searchQuery: "",
  activeNumTab: "women",
  followed: JSON.parse(localStorage.getItem("ishara_followed") || "[]"),
  fontScale: 1.08,
  activeStoryId: null,
  activeStep: 0,
  cardQuote: "",
  cardAuthor: "",
  cardBadge: "",
  cardDark: false,
  scrollyChart: null,
  liveArticles: [],
  liveEvidence: [],
  liveChangelog: [],
  speaking: false,
  speechTimer: null
};

/* ---------- 12 Bespoke Wayfinding SVG Traffic Signs ---------- */
const SIGNALS = [
  {
    id: "all", color: "dark", group: "all",
    ar: "الكل", en: "All",
    descAr: "كل القصص والتحقيقات في عدد اليوم عبر كل المجالات.",
    descEn: "All stories and living dossiers across every beat in today's edition.",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>`
  },
  {
    id: "red", color: "red", group: "structural",
    ar: "إشارة حمراء", en: "Red Light",
    descAr: "قضية عاجلة وتحقيق استقصائي بالوثائق يوقفك لتفهم ما يحدث الآن.",
    descEn: "Urgent investigative reporting backed by primary documents.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86" fill="#C82828"/><circle cx="12" cy="12" r="3.5" fill="#fff"/></svg>`
  },
  {
    id: "amber", color: "amber", group: "structural",
    ar: "إشارة صفراء", en: "Amber Light",
    descAr: "تمهّل وتحقق — تفكيك الأرقام والمقارنة بين الكلام الرسمي والواقع.",
    descEn: "Slow down and verify—unpacking official numbers against daily life.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="12 2 22 20 2 20" fill="#D99B26" stroke="#141413" stroke-width="1.5"/><rect x="11" y="9" width="2" height="5" fill="#141413"/><circle cx="12" cy="16.8" r="1.2" fill="#141413"/></svg>`
  },
  {
    id: "workzone", color: "amber", group: "structural",
    ar: "منطقة عمل", en: "Work Zone",
    descAr: "ملفات حية قيد التحديث عن الشغل والأجور وظروف العمل في السوق.",
    descEn: "Living dossiers tracking wages, gig work, and labor conditions.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" transform="rotate(45 12 12)" fill="#D99B26" stroke="#141413" stroke-width="1.5"/><path d="M9 14l6-5M10 9h4v4" stroke="#141413" stroke-width="1.8" stroke-linecap="round"/></svg>`
  },
  {
    id: "bump", color: "amber", group: "structural",
    ar: "مطب صناعي", en: "Speed Bump",
    descAr: "العوائق اليومية في المواصلات والسكن والخدمات العامة اللي بتعطّل حياتك.",
    descEn: "Everyday friction in transit, housing, healthcare, and public services.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="12 2 22 20 2 20" fill="#F6F4EE" stroke="#C82828" stroke-width="2"/><path d="M6.5 17c1.8 0 2.2-3 5.5-3s3.7 3 5.5 3" stroke="#141413" stroke-width="2" stroke-linecap="round"/></svg>`
  },
  {
    id: "noentry", color: "red", group: "structural",
    ar: "ممنوع الدخول", en: "No Entry",
    descAr: "ملفات مسكوت عنها وغرف مغلقة لا يصل إليها التغطية المعتادة.",
    descEn: "Closed rooms, hidden budgets, and under-reported public files.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#C82828"/><rect x="6" y="10.5" width="12" height="3" fill="#fff"/></svg>`
  },
  {
    id: "detour", color: "amber", group: "structural",
    ar: "تحويلة", en: "Detour",
    descAr: "كيف تُدار الأزمات بمسارات التفافية ومن يدفع تكلفتها الحقيقية.",
    descEn: "Policy detours, workarounds, and who ends up paying the bill.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="2" y="6" width="20" height="12" rx="2" fill="#D99B26" stroke="#141413" stroke-width="1.5"/><path d="M7 12h9m-3-3l3 3-3 3" stroke="#141413" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    id: "curve", color: "red", group: "structural",
    ar: "منحنى خطر", en: "Sharp Curve",
    descAr: "نقاط تحوّل حاسمة في المناخ والمدينة والسياسات العامة.",
    descEn: "Critical turning points in climate, urban planning, and public policy.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><polygon points="12 2 22 20 2 20" fill="#F6F4EE" stroke="#C82828" stroke-width="2"/><path d="M9 17v-3.5c0-1.5 1-2.5 2.5-2.5H14m-1.5-2L15 11l-2.5 2" stroke="#141413" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    id: "deadend", color: "red", group: "structural",
    ar: "طريق مغلق", en: "Dead End",
    descAr: "سياسات ومشاريع وصلت لطريق مسدود وتحتاج مراجعة جذرية.",
    descEn: "Policies and projects that hit a dead end and demand rethinking.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" fill="#264653"/><path d="M12 18V9" stroke="#fff" stroke-width="2.5"/><rect x="7" y="6" width="10" height="3" fill="#C82828"/></svg>`
  },
  {
    id: "cross", color: "indigo", group: "culture",
    ar: "تقاطع طرق", en: "Crossroads",
    descAr: "ثقافة شعبية، سينما، كورة، فن، وسخرية ذكية من قلب الشارع.",
    descEn: "Street culture, cinema, football, media, and sharp public irony.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" transform="rotate(45 12 12)" fill="#264653"/><path d="M12 7v10M7 12h10" stroke="#F6F4EE" stroke-width="2.2" stroke-linecap="round"/></svg>`
  },
  {
    id: "left", color: "indigo", group: "culture",
    ar: "انعطف يسارًا", en: "Turn Left",
    descAr: "قراءة نقدية بعيون الناس والطبقة العاملة والشارع الشعبي.",
    descEn: "Critical analysis from the ground up—working people and street voices.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#264653"/><path d="M15 16v-4a2 2 0 00-2-2H8m2.5-2.5L8 10l2.5 2.5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    id: "right", color: "indigo", group: "culture",
    ar: "انعطف يمينًا", en: "Turn Right",
    descAr: "مرآة العالم — كيف واجهت مدن وشعوب أخرى نفس الأسئلة والتحديات.",
    descEn: "Global mirror—how other cities and societies navigated the same crossroads.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#4F4E48"/><path d="M9 16v-4a2 2 0 012-2h5m-2.5-2.5L16 10l-2.5 2.5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    id: "green", color: "green", group: "green",
    ar: "إشارة خضراء", en: "Green Light",
    descAr: "بدائل جماعية، تعاونيات، ومبادرات واقعية نجحت وقدّمت أملًا ماديًا.",
    descEn: "Proven collective alternatives, cooperatives, and working solutions.",
    svg: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#1E7E34"/><path d="M8 12.5l2.8 2.8L16.5 9" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  }
];

/* ---------- 6 Balanced Multi-Domain Stories (6 Distinct Assets — Zero Repetition!) ---------- */
const BASE_STORIES = [
  {
    id: "shrinkflation",
    lead: true,
    signal: "red",
    domainAr: "المعيشة والأسعار",
    domainEn: "Cost of Living",
    titleAr: "لماذا لم يعد الغلاء موجة أسعار.. بل نظام حياة؟",
    titleEn: "When Did Rising Prices Stop Being a “Wave” and Become the System?",
    dekAr: "كيف تحوّل «الانكماش الخفي للوزن» وتغيير أحجام العبوات من حيلة تجارية عابرة إلى قاعدة يومية تلتهم راتبك قبل منتصف الشهر؟ ملف حي بالبيانات والوثائق ومحاكاة تفاعلية لميزانية البيت.",
    dekEn: "How shrinkflation and quiet package downsizing evolved from a temporary retail tactic into a daily system draining household paychecks—with an interactive budget model and open data.",
    dateAr: "26 ديسمبر 2026",
    dateEn: "Dec 26, 2026",
    readAr: "6 دقائق قراءة",
    readEn: "6 min read",
    image: "assets/photos/hero_shrinkflation_cairo.jpg",
    embedReelUrl: "assets/video/reel_shrinkflation.mp4",
    embedReelId: "reel_shrinkflation",
    creditAr: "تصوير وثائقي: فرانك شولنبورج (Frank Schulenburg) — سوق بالقاهرة · ويكيميديا كومنز (CC BY-SA 3.0)",
    creditEn: "Documentary Photo: Frank Schulenburg — Cairo Market · Wikimedia Commons (CC BY-SA 3.0)",
    quoteAr: "السوق تحمي من يملك التسعير، وتطحن من يبيع وقته.",
    quoteEn: "The market shields those who set prices and crushes those who sell their time.",
    hasScrolly: true,
    beforeAfter: {
      titleAr: "اسحب للمقارنة (قبل / بعد): نفس العبوة — وزن أقل وسعر أعلى",
      titleEn: "Drag to Compare (Before / After): Same Package, Lighter Weight",
      beforeTagAr: "العبوة القياسية سابقًا",
      beforeTagEn: "Previous Standard Pack",
      beforeBig: "500g = 100%",
      beforeDescAr: "الوزن الكامل المألوف على الرف قبل موجة تقليص الأوزان.",
      beforeDescEn: "Full familiar shelf weight before quiet downsizing.",
      afterTagAr: "نفس شكل العبوة اليوم",
      afterTagEn: "Same Box Today",
      afterBig: "400g (+25%)",
      afterDescAr: "نفس السعر الظاهري تقريبًا لكن التكلفة الفعلية لكل جرام قفزت 25%.",
      afterDescEn: "Similar sticker price, yet real cost per gram jumped 25%."
    },
    timeline: [
      { year: "2023/24", ar: "مسح الدخل والإنفاق (CAPMAS): الغذاء يبتلع 40.2% من إنفاق المصريين بالمتوسط، و49.8% من إنفاق أقل 10% من الأفراد إنفاقًا.", en: "CAPMAS HIECS 2023/24: Food absorbs 40.2% of average household spending and 49.8% among the lowest-spending 10% of individuals." },
      { year: "2025", ar: "تباطؤ التضخم السنوي للغذاء بالحضر إلى 2.1% في أغسطس 2025 (البنك المركزي)، لكن الأسعار استقرت عند قمتها.", en: "Annual urban food inflation cooled to 2.1% in August 2025 (CBE), yet prices remained locked at their high plateau." },
      { year: "2026", ar: "إطلاق غرفة الأدلة المفتوحة في «إشارة» لرصد السعر الفعلي لكل كيلوجرام بمشاركة القراء.", en: "ISHARA launches Open Evidence unit-price tracking with open CSV/JSON datasets." }
    ],
    bodyAr: [
      "حين تدخل السوبرماركت اليوم وتشتري نفس العبوة التي اعتدت عليها قبل عامين، قد تظن أن السعر استقر أخيرًا. لكنك حين تقلب العبوة وتقرأ الوزن الصافي المكتوب بخط دقيق، تكتشف أن الجرامات اختفت بصمت من داخل نفس الكرتونة ونفس الألوان.",
      "وفق نتائج مسح الدخل والإنفاق والاستهلاك الصادر عن الجهاز المركزي للتعبئة العامة والإحصاء (CAPMAS 2023/2024)، يلتهم بند الطعام والشراب وحده 40.2% من إجمالي إنفاق الأسرة المصرية في المتوسط. وعندما نضيف المسكن والمرافق (20.2%) والرعاية الصحية (9.3%)، نجد أن ثلاثة بنود أساسية فقط تبتلع 69.7% من ميزانية البيت.",
      "الأخطر هو الفجوة الطبقية الحادة التي يكشفها المسح الرسمي نفسه: فبينما يذهب للغذاء 31.6% من إنفاق الشريحة الأعلى إنفاقًا، يأخذ الطعام والشراب وحده 49.8% من إنفاق أقل 10% من الأفراد إنفاقًا — وترتفع النسبة إلى نحو 72% بإضافة السكن والمرافق.",
      "لذلك، حين أظهرت بيانات البنك المركزي المصري تباطؤ التضخم السنوي للغذاء بالحضر إلى 2.1% في أغسطس 2025، لم يشعر الشارع بأي انفراجة؛ لأن تباطؤ الزيادة لا يعني عودة الأسعار للوراء، بينما واصلت سلاسل الإنتاج الاعتماد على «الانكماش الخفي للوزن» (Shrinkflation) لتمرير التكلفة دون صدمة سعرية مباشرة.",
      "هذا التحول يكشف لماذا لم يعد الغلاء «موجة عابرة» تنتهي ببيان رسمي عن استقرار سعر الصرف، بل أصبح نظام تسعير دائم: الشركات الكبرى والوسطاء يملكون مرونة كاملة لتمرير أي تكلفة عبر السعر أو الوزن أو الجودة، بينما يبقى الأجر النقدي للغالبية ثابتًا تقريبًا أمام فاتورة أساسية لا تقبل التأجيل.",
      "النتيجة هي ضغط يومي يُعيد تشكيل حياة الأسرة المصرية من الداخل: تقليص استهلاك البروتين، الاستغناء عن الترفيه والثقافة، واللجوء للعمل الإضافي لسد الفجوة. استكشف أدناه مقارنة السحب التفاعلية، وقصاصة وثيقة CAPMAS المظلّلة، والبيانات الرسمية التفاعلية، وتشريح لغة النشرات الشهرية."
    ],
    bodyEn: [
      "Walk into any neighborhood grocery store and pick up the exact package you bought two years ago. The sticker price may look relatively steady—until you flip the box and read the net weight printed in fine type, revealing grams that vanished quietly inside identical branding.",
      "According to Egypt's Central Agency for Public Mobilization and Statistics (CAPMAS 2023/2024 HIECS), food and beverages alone absorb 40.2% of average household spending. Add housing and utilities (20.2%) plus healthcare (9.3%), and just three basic necessities consume 69.7% of total family outlays.",
      "The official survey exposes a stark class divide: while the highest-spending bracket allocates 31.6% of expenditures to food, food and beverages alone take 49.8% of spending among the lowest-spending 10% of individuals—rising to roughly 72% with housing.",
      "That explains why, even when Central Bank of Egypt figures showed annual urban food inflation decelerating to 2.1% in August 2025, everyday families felt no relief: slower inflation only means prices stopped climbing as fast at an already elevated plateau, while shrinkflation quietly pushed unit prices higher.",
      "Explore the interactive before/after comparison, verified CAPMAS expenditure charts, budget simulator, and document autopsy below."
    ],
    autopsy: {
      titleAr: "تشريح الوثيقة: ماذا يخفي ملصق العبوة وتقرير التضخم؟",
      titleEn: "Document Autopsy: What Package Labels & Headline Figures Leave Out",
      excerptAr: `تُعلن النشرات الشهرية عن <button type="button" class="hl-span active" data-note="0">تباطؤ نسبي في معدل التغير السنوي</button>، بينما تلجأ سلاسل التوريد إلى <button type="button" class="hl-span" data-note="1">تعديل الوزن الصافي مع تثبيت شكل العبوة</button> مما يرفع <button type="button" class="hl-span" data-note="2">السعر الفعلي لكل كيلوجرام</button> دون أن يظهر فورًا في عين المستهلك.`,
      excerptEn: `Monthly bulletins highlight <button type="button" class="hl-span active" data-note="0">a relative slowdown in annual headline rates</button>, while supply chains rely on <button type="button" class="hl-span" data-note="1">reducing net weight inside identical packaging</button>, quietly raising the <button type="button" class="hl-span" data-note="2">effective unit price per kilogram</button>.`,
      notes: [
        {
          titleAr: "تباطؤ الزيادة ≠ انخفاض الأسعار",
          titleEn: "Slower inflation ≠ lower prices",
          textAr: "تراجع نسبة الزيادة السنوية يعني فقط أن الأسعار ما زالت ترتفع ولكن بوتيرة أبطأ؛ الأسعار نفسها لا تعود لمستوياتها السابقة.",
          textEn: "A slower annual inflation rate only means prices are still climbing at a slower pace—not returning to previous baselines."
        },
        {
          titleAr: "فخ الوزن الصافي (Shrinkflation)",
          titleEn: "The Net-Weight Trap",
          textAr: "تقليص العبوة من 500 جم إلى 400 جم مع بقاء نفس السعر يساوي زيادة فعلية قدرها 25% في تكلفة الجرام الواحد.",
          textEn: "Shrinking a 500g pack to 400g at the same sticker price equals a hidden 25% increase per gram."
        },
        {
          titleAr: "مقياس السعر لكل كيلو",
          titleEn: "Unit-Price Benchmark",
          textAr: "أفضل طريقة عملية للقارئ وللباحث هي مقارنة «السعر لكل كيلوجرام/لتر» بدل سعر العبوة الظاهري.",
          textEn: "Comparing unit price per kilogram/liter—not package price—exposes the real household burden."
        }
      ]
    },
    evidenceId: "EV-001",
    methodAr: "اعتمدنا في هذا التحقيق على تحليل بيانات مسح الدخل والإنفاق والاستهلاك الرسمي الصادر عن الجهاز المركزي للتعبئة العامة والإحصاء (CAPMAS 2023/2024)، ومقارنته بنشرات التضخم الشهرية للبنك المركزي المصري.",
    methodEn: "We analyzed Egypt's official CAPMAS Household Income, Expenditure and Consumption Survey (HIECS 2023/2024), and cross-checked it against Central Bank of Egypt inflation bulletins.",
    sources: [
      { ar: "الجهاز المركزي للتعبئة العامة والإحصاء (CAPMAS) — نتائج بحث الدخل والإنفاق والاستهلاك 2023/2024.", en: "CAPMAS — Household Income, Expenditure and Consumption Survey (HIECS) 2023/2024.", url: "https://www.capmas.gov.eg/Pages/Publications.aspx?page_id=5109" },
      { ar: "البنك المركزي المصري — النشرة الشهرية لتحليل التضخم الأساسي والعام (أغسطس 2025).", en: "Central Bank of Egypt — Monthly Inflation Analysis Note (August 2025).", url: "https://www.cbe.org.eg/en/economic-research/publications/inflation-rates" },
      { ar: "وزارة الاقتصاد الفرنسية (DGCCRF) — قرار إلزام المتاجر الكبرى بملصق تحذير الانكماش الخفي (يوليو 2024).", en: "French Ministry of Economy (DGCCRF) — Mandatory Supermarket Shrinkflation Warning Decree (July 2024).", url: "https://www.economie.gouv.fr/dgccrf" }
    ]
  },
  {
    id: "national-tv",
    lead: false,
    side: true,
    signal: "amber",
    domainAr: "الإعلام والفضاء العام",
    domainEn: "Media & Public Space",
    titleAr: "أنت مش فاكر آخر مرة فتحت فيها التلفزيون.. بس لسه بتدفع تمنه",
    titleEn: "You Don't Remember Turning on Public TV—Yet You Still Pay for It",
    dekAr: "كيف تحوّل البث الوطني من شاشة تجمع الشارع إلى بند صامت في الفواتير؟ قراءة في فجوة المشاهدة والتمويل العام، مع سكريبت الريل الأول كاملًا.",
    dekEn: "How public broadcasting shifted from a shared national screen into a silent utility line—complete with our first bilingual Reel script.",
    dateAr: "25 ديسمبر 2026",
    dateEn: "Dec 25, 2026",
    readAr: "6 دقائق قراءة",
    readEn: "6 min read",
    image: "assets/photos/hero_maspero_cairo.jpg",
    embedReelUrl: "assets/video/reel_national_tv.mp4",
    embedReelId: "reel_national_tv",
    creditAr: "تصوير وثائقي: أحمد حامد أحمد (Ahmed Hamed Ahmed) — مبنى ماسبيرو على النيل · ويكيميديا كومنز (CC BY-SA 4.0)",
    creditEn: "Documentary Photo: Ahmed Hamed Ahmed — Maspero Building, Cairo · Wikimedia Commons (CC BY-SA 4.0)",
    quoteAr: "الشاشة التي لا يراها الناس تظل حاضرة في كل تسوية ديون وأصول عامة.",
    quoteEn: "A screen nobody watches still shows up in every public asset-for-debt swap.",
    bodyAr: [
      "يبدأ السؤال من مشهد يومي بسيط داخل كل بيت مصري: متى كانت آخر مرة بحثت فيها عن القناة الأولى أو الثانية على الريموت؟ بالنسبة لجيل كامل نشأ على الهاتف المحمول والمنصات الرقمية، قد يبدو السؤال غريبًا. لكن خلف الشاشة الصامتة، تدور واحدة من أضخم قصص المال العام في تاريخ الإعلام العربي.",
      "على مدار عقود، راكم اتحاد الإذاعة والتلفزيون (الهيئة الوطنية للإعلام — ماسبيرو حاليًا) ديونًا وفوائد متراكمة لصالح بنك الاستثمار القومي وجهات أخرى، حتى انتهى الأمر بتسوية تاريخية قُدّرت بنحو 88.3 مليار جنيه مصري — لم تُدفع نقدًا، بل عبر صفقة «مبادلة أصول بديون» شملت نقل 44 أصلًا من أراضٍ ومبانٍ غير مستغلة (بقيمة 18.06 مليار جنيه) وأراضٍ من أملاك الدولة بباقي القيمة.",
      "في المقابل، شهد البرلمان المصري على مدى سنوات نقاشات متكررة حول تمويل التشغيل والرواتب، بما في ذلك تعديلات الرسوم المرتبطة بأجهزة الاستقبال والراديو في السيارات، في وقت تتسع فيه الفجوة بين المخصصات العامة ونسب المشاهدة الفعلية في الشارع.",
      "القضية في «إشارة» ليست الدعوة لإلغاء الإعلام العام — فالإعلام العام المستقل حق أساسي لكل مجتمع — بل السؤال الحقيقي: كيف تحوّل مبنى صنع ذاكرة مصر الثقافية والدرامية إلى عبء مالي يُسوّى ببيع أصوله، وكيف نعيد بناء خدمة عامة شفافة ومستقلة يختارها الناس فعلًا؟"
    ],
    bodyEn: [
      "Start with a simple living-room question: when did you last tune in to Channel 1 or Channel 2? For a generation raised on smartphones and streaming, the question feels distant—yet behind the silent screen sits one of the largest public-finance stories in Arab media.",
      "Over decades, Egypt's state broadcaster (ERTU / National Media Authority at Maspero) accumulated compounding debts primarily to the National Investment Bank. The crisis culminated in a landmark EGP 88.3 billion settlement structured as an asset-for-debt swap—covering 44 unused land plots and buildings (EGP 18.06 billion) plus state land for the remainder.",
      "Meanwhile, parliamentary committees have repeatedly debated operational payrolls and legacy broadcast/car-radio fees even as audiences migrated overwhelmingly to mobile platforms.",
      "ISHARA does not argue against public broadcasting—independent public media is a civic pillar. The real question is how a historic cultural institution turned into a debt crisis settled with public real estate, and how transparent, independent governance can win audiences back."
    ],
    autopsy: {
      titleAr: "تشريح النص: الفارق بين «التمويل العام» و«الخدمة العامة»",
      titleEn: "Text Autopsy: Public Funding vs. Public Service",
      excerptAr: `يعتمد استمرار البث التقليدي على <button type="button" class="hl-span active" data-note="0">تحصيل رسوم غير مباشرة ومخصصات خزانة</button> دون ربطها بـ <button type="button" class="hl-span" data-note="1">مؤشرات شفافية واستقلال تحريري</button> تضمن عودة المشاهد.`,
      excerptEn: `Legacy broadcasting relies on <button type="button" class="hl-span active" data-note="0">indirect fees and treasury allocations</button> decoupled from <button type="button" class="hl-span" data-note="1">transparency and editorial independence benchmarks</button> that win audiences back.`,
      notes: [
        {
          titleAr: "التمويل التلقائي",
          titleEn: "Automatic Financing",
          textAr: "عندما يُحصَّل التمويل تلقائيًا دون مساءلة حول جودة المحتوى، تتسع الفجوة بين الميزانية ونسب المشاهدة الفعلية.",
          textEn: "When funding flows automatically without content accountability, the gap between budgets and real viewership widens."
        },
        {
          titleAr: "نموذج الخدمة العامة المستقلة",
          titleEn: "Independent Public-Service Model",
          textAr: "تجارب البث العام الناجحة عالميًا تُنشر فيها الميزانيات تفصيليًا وتُدار بمجالس أمناء مستقلة تخضع للجمهور.",
          textEn: "Successful public broadcasters worldwide publish line-item budgets and operate under independent public-interest boards."
        }
      ]
    },
    evidenceId: "EV-002",
    methodAr: "راجعنا البيانات الرسمية والصحفية الموثقة حول تسوية مديونيات الهيئة الوطنية للإعلام (ماسبيرو) لصالح بنك الاستثمار القومي، ومضابط المناقشات البرلمانية حول تمويل البث العام والرسوم المرتبطة بأجهزة الاستقبال، ومقارنتها بتجارب حوكمة الإعلام العام المستقل دوليًا.",
    methodEn: "We reviewed official disclosures on the National Media Authority (Maspero) debt-to-asset settlement with the National Investment Bank, parliamentary debates on broadcast financing, and comparative international public-media governance models.",
    sources: [
      { ar: "بيانات الهيئة العامة للاستعلامات والهيئة الوطنية للإعلام حول تسوية مديونيات ماسبيرو وبنك الاستثمار القومي (88.3 مليار جنيه).", en: "State Information Service & National Media Authority disclosures on EGP 88.3B asset-for-debt settlement.", url: "" },
      { ar: "مضابط ومناقشات مجلس النواب المصري حول هيكلة وتمويل الهيئة الوطنية للإعلام.", en: "Egyptian House of Representatives — Culture & Media Committee financing discussions.", url: "" },
      { ar: "منصة «المنصة» — تغطيات الصحافة الاقتصادية المستقلة حول تسوية ديون وأصول ماسبيرو.", en: "Al-Manassa — Independent economic reporting on Maspero debt settlement and transferred public real estate.", url: "" }
    ]
  },
  {
    id: "delivery-riders",
    lead: false,
    side: true,
    signal: "workzone",
    domainAr: "الشغل والأجور",
    domainEn: "Work & Gig Economy",
    titleAr: "الموتوسيكل بتاعه والبنزين عليه.. مين اللي بيكسب من تطبيقات التوصيل؟",
    titleEn: "His Bike, His Fuel, Zero Insurance: Who Actually Profits from Delivery Apps?",
    dekAr: "تحليل موثّق لنتائج تقييم Fairwork Egypt وشروط تعاقد تطبيقات التوصيل: كيف تحدد الخوارزميات الأجر بلا تأمين اجتماعي، ولماذا يُسمّى العامل «شريكًا» فقط حين يتحمل الخسارة.",
    dekEn: "A documented breakdown of Fairwork Egypt findings and delivery platform terms: how algorithms set pay with zero social insurance, calling riders 'partners' only when absorbing risk.",
    dateAr: "24 ديسمبر 2026",
    dateEn: "Dec 24, 2026",
    readAr: "5 دقائق قراءة",
    readEn: "5 min read",
    image: "assets/photos/cairo_delivery_rider.jpg",
    creditAr: "تصوير: SerChevalerie · عامل توصيل على دراجة نارية · ويكيميديا كومنز (CC0)",
    creditEn: "Photo: SerChevalerie · Delivery motorcycle rider · Wikimedia Commons (CC0)",
    quoteAr: "التطبيق يسميك شريكًا على الورق، لكنه لا يشاركك ثمن البنزين ولا فاتورة المستشفى.",
    quoteEn: "The app calls you a 'partner' on screen, never when paying for fuel or hospital bills.",
    bodyAr: [
      "على ناصية كل شارع رئيسي في القاهرة والإسكندرية، يصطف عشرات الشباب بدراجاتهم النارية في انتظار رنين الإشعار التالي. ظاهر الصورة اقتصاد رقمي حديث وفرص عمل مرنة، وباطنها 12 ساعة يوميًا في الزحام بلا عقد عمل ولا تأمين اجتماعي.",
      "بحسب تقارير مشروع Fairwork Egypt الصادرة بالشراكة بين جامعة أكسفورد ومركز A2K4D بالجامعة الأمريكية بالقاهرة (2022–2023)، والتي قيّمت منصات العمل، ومنها التوصيل، وفق خمسة معايير دولية (الأجر العادل، ظروف العمل، العقود، الإدارة، والتمثيل الجماعي)، حصلت «طلبات» على 4 من 10، و«المنيوز» على 1 من 10.",
      "السبب الجوهري هو «فخ المتعاقد المستقل»: تصنّف المنصات الطيارين كمتعاقدين مستقلين وليسوا موظفين، مما يُعفيها من الالتزامات الأساسية في قانون العمل المصري — لا إجازات مرضية مدفوعة، لا حد أدنى مضمون للأجر بعد خصم البنزين والصيانة وباقة الإنترنت، ولا تأمين حوادث شامل يحمي السائق عند إصابته على الطريق.",
      "الأسوأ أن أي محاولة فردية للاعتراض على خفض تعريفة التوصيل تواجه خطر «الفصل الخوارزمي» بتجميد الحساب دون تحقيق أو مسار تظلم واضح. هذا الملف ما زال مفتوحًا (منطقة عمل): نرحب بشهادات عمال المنصات عبر نموذج «ابعتلنا إشارة» دون كشف الهوية لتوثيقها في قاعدة البيانات المفتوحة."
    ],
    bodyEn: [
      "On every major street corner in Cairo and Alexandria, young riders wait by their motorbikes for the next notification. On the surface it looks like a sleek flexible digital economy; underneath it is 12-hour shifts without contracts or social insurance.",
      "According to Fairwork Egypt reports produced by Oxford University and AUC's A2K4D (2022–2023)—evaluating platforms on Fair Pay, Fair Conditions, Fair Contracts, Fair Management, and Fair Representation—Talabat scored 4 out of 10 and Elmenus 1 out of 10.",
      "The core loophole is the 'independent contractor' classification, which lets platforms bypass Egyptian labor law mandates: no paid sick leave, no minimum wage guarantee after fuel and bike maintenance, and no comprehensive accident coverage when riders are injured in traffic.",
      "Riders also face unilateral algorithmic deactivation without formal appeal channels. This remains a living Work Zone dossier: workers can submit anonymous testimonies via 'Send a Tip'."
    ],
    evidenceId: "EV-003",
    methodAr: "استند هذا الملف إلى نتائج تقارير مشروع Fairwork Egypt البحثية الصادرة عن جامعة أكسفورد ومركز A2K4D بالجامعة الأمريكية بالقاهرة (2023–2024)، إلى جانب مراجعة شروط التعاقد المنشورة لتطبيقات التوصيل وقانون العمل المصري.",
    methodEn: "Based on Fairwork Egypt research reports by Oxford University and AUC's A2K4D (2023–2024), published platform terms of service, and Egyptian labor law statutes.",
    sources: [
      { ar: "تقرير Fairwork Egypt (جامعة أكسفورد ومركز A2K4D بالجامعة الأمريكية بالقاهرة 2022–2023).", en: "Fairwork Egypt Ratings Report — University of Oxford & AUC A2K4D (2023–2024).", url: "https://fair.work/en/fw/publications/fairwork-egypt-ratings-2023/" },
      { ar: "أرشيف «منشورات قانونية» — نصوص قانون العمل المصري وقانون التأمينات الاجتماعية.", en: "Manshurat Legal Archive — Egyptian Labor Law & Social Insurance statutes.", url: "" },
      { ar: "منظمة العمل الدولية (ILO) — بوابة الاقتصاد غير المنظم وعمل المنصات الرقمية.", en: "International Labour Organization (ILO) — Informal Economy & Digital Platforms Portal.", url: "https://www.ilo.org/topics/informal-economy" }
    ]
  },
  {
    id: "stadium-tickets",
    lead: false,
    grid: true,
    signal: "cross",
    mood: "culture",
    domainAr: "ثقافة وكورة وشارع",
    domainEn: "Culture, Football & Street",
    titleAr: "تذكرة الدرجة التالتة: إزاي تحوّلت المدرجات من فسحة شعبية لبند رفاهية؟",
    titleEn: "Third-Tier Tickets: How Football Terraces Turned from a Street Outing into a Luxury",
    dekAr: "الكورة طول عمرها لعبة الشارع وأغنية المدرج — قراءة ساخرة وإنسانية في اقتصاد التذاكر والاشتراكات التلفزيونية، وكيف استعاد المشجعون مقاهي الأحياء كمدرج بديل.",
    dekEn: "Football has always belonged to the street. A sharp, witty look at ticket inflation, paywalled broadcasts, and how neighborhood cafés became the real terrace.",
    dateAr: "23 ديسمبر 2026",
    dateEn: "Dec 23, 2026",
    readAr: "4 دقائق قراءة",
    readEn: "4 min read",
    image: "assets/photos/cairo_football.jpg",
    creditAr: "تصوير: Realman208 · ستاد القاهرة الدولي · Wikimedia Commons (CC BY-SA 3.0)",
    creditEn: "Photo: Realman208 · Cairo International Stadium · Wikimedia Commons (CC BY-SA 3.0)",
    quoteAr: "لما التذكرة تغلى والاشتراك يتشفر.. القهوة البلدي بتتحول لأكبر استاد مفتوح في البلد.",
    quoteEn: "When tickets soar and broadcasts lock behind paywalls, the corner café becomes the biggest stadium in town.",
    bodyAr: [
      "الدرجة التالتة لم تكن يومًا مجرد مكان أرخص للجلوس؛ كانت المسرح الشعبي الذي يلتقي فيه الطالب مع الصنايعي والموظف ليهتفوا بصوت واحد ويسخروا من هموم الأسبوع في 90 دقيقة.",
      "اليوم، بين ارتفاع أسعار التذاكر وتعقيد إجراءات الحجز وتشفير البطولات القارية، أصبحت متابعة الكورة معركة ميزانية صغيرة. لكن الشارع المصري لم يستسلم للكآبة: تحوّلت مقاهي الأحياء إلى استادات شعبية مصغّرة تُعلّق فيها الكراسي البلاستيكية وتُصنع فيها النكتة الفورية قبل صافرة البداية.",
      "في «تقاطع طرق»، نكتب عن الكورة والسينما والموسيقى بنفس الجدية والبهجة لأن حق الناس في الفرح والفضاء العام لا يقل أهمية عن حقهم في الأجر العادل."
    ],
    bodyEn: [
      "The third-tier terrace was never just the cheapest seat—it was a neighborhood theater where students, mechanics, and clerks sang together and laughed off the week's stress for 90 minutes.",
      "Today, steeper ticket prices and paywalled broadcasts have turned watching a match into a budget calculation. Yet street culture didn't surrender to gloom: neighborhood cafés turned into open-air stadiums filled with plastic chairs and razor-sharp humor.",
      "In Crossroads, we cover football, cinema, and music with equal seriousness and joy—because the right to public joy matters as much as a fair wage."
    ],
    evidenceId: "EV-004",
    methodAr: "تتبعنا قوائم أسعار التذاكر المعلنة لدرجات الاستاد وباقات الاشتراكات الرياضية المشفرة، ورصد شهادات منشورة ومقارنة تطور أسعار التذاكر.",
    methodEn: "We tracked published stadium ticket tiers and pay-TV sports subscription packages.",
    sources: [
      { ar: "منصة حجز التذاكر الرسمية «تذكرتي» — فئات وأسعار تذاكر الدرجة الثالثة.", en: "Tazkarti official ticketing platform — published third-tier ticket pricing.", url: "" },
      { ar: "أرشيف Wikimedia Commons — ستاد القاهرة الدولي (تصوير Realman208 · CC BY-SA 3.0).", en: "Wikimedia Commons — Cairo International Stadium (Realman208 · CC BY-SA 3.0).", url: "https://commons.wikimedia.org/wiki/Cairo_International_Stadium" }
    ]
  },
  {
    id: "green-coops",
    lead: false,
    grid: true,
    signal: "green",
    mood: "green",
    domainAr: "إشارة خضراء · بدائل نجحت",
    domainEn: "Green Light · Proven Alternatives",
    titleAr: "تعاونيات الأحياء والزراعة القريبة: كيف كسرت شبكات الشراء الجماعي حلقات الوساطة؟",
    titleEn: "Neighborhood Food Co-ops: Real Initiatives That Cut Grocery Bills Across 4 Cities",
    dekAr: "بدل الشكوى من حلقات الوسطاء، كيف نجحت مجموعات شراء جماعي وتعاونيات زراعية صغيرة في ربط الفلاح بالمستهلك مباشرة؟ دروس عملية قابلة للتكرار في حيك.",
    dekEn: "Instead of surrendering to middleman markups, how small buying clubs and urban-rural co-ops linked farmers directly to neighborhoods—and how to replicate them.",
    dateAr: "22 ديسمبر 2026",
    dateEn: "Dec 22, 2026",
    readAr: "5 دقائق قراءة",
    readEn: "5 min read",
    image: "assets/photos/cairo_market.jpg",
    creditAr: "تصوير: وائل قناوي (Wael.kenawey) · سوق خضار شعبي · ويكيميديا كومنز (CC BY-SA 4.0)",
    creditEn: "Photo: Wael.kenawey · Street produce market · Wikimedia Commons (CC BY-SA 4.0)",
    quoteAr: "الأمل مش شعارات.. الأمل إن 20 أسرة يتفقوا يشتروا سوا من الغيط للبيت مباشرة.",
    quoteEn: "Hope isn't a slogan—it's 20 households organizing a direct weekly order from the farm to the block.",
    bodyAr: [
      "أكبر خدعة يروّجها اليأس هي أن الفرد عاجز تمامًا أمام السوق. لكن في 4 مدن مختلفة بالمنطقة والعالم، أثبتت مجموعات «الشراء التعاوني المباشر» أن تقليص 3 حلقات وساطة يمكن أن يرفع دخل المزارع الصغير ويخفّض الفاتورة على الأسر في الوقت نفسه.",
      "القصة ليست خيالية ولا تحتاج تمويلًا ضخمًا: تبدأ بمجموعة واتساب لـ 20–30 أسرة في حي واحد، ونقطة استلام أسبوعية، وشفافية كاملة في التسعير وتقسيم تكلفة النقل.",
      "نقدّم في قسم «إشارة خضراء» هذه التجارب بتفاصيلها العملية وعقباتها الحقيقية، لأن الصحافة الشعبية لا تكتفي بوصف الجدار — بل تضيء الباب أيضًا."
    ],
    bodyEn: [
      "The biggest myth of cynicism is that everyday people are completely powerless. Across four cities, neighborhood buying clubs and small farm-to-block cooperatives proved that cutting three middleman layers raises farmer income while lowering household bills.",
      "It doesn't require huge capital: it starts with 20–30 households on a single street, one weekly pickup point, and transparent transport cost-sharing.",
      "Under Green Light, we document what actually works—including the real operational hurdles—so readers leave with practical agency, not doom."
    ],
    evidenceId: "EV-005",
    methodAr: "جمعنا وقارنّا 4 تجارب موثقة لمجموعات الشراء التعاوني والزراعة المدعومة مجتمعيًا (CSA) التي ربطت صغار المزارعين بالأسر مباشرة، مع فحص هوامش الوسطاء وتكاليف النقل والتحديات التشغيلية لكل تجربة.",
    methodEn: "We compared 4 documented neighborhood buying clubs and community-supported agriculture (CSA) initiatives linking small farmers directly to households, examining middleman markups and logistics.",
    sources: [
      { ar: "تقرير منظمة الأغذية والزراعة (FAO) حول سلاسل الإمداد الغذائي القصيرة والتعاونيات الزراعية.", en: "FAO — Short Food Supply Chains and Agricultural Cooperatives.", url: "https://www.fao.org/family-farming/themes/short-food-supply-chains/en/" },
      { ar: "التحالف التعاوني الدولي (ICA) — نماذج التعاونيات الاستهلاكية والزراعية.", en: "International Cooperative Alliance (ICA) — Consumer & Agricultural Cooperative Models.", url: "https://ica.coop/en/cooperatives/cooperative-identity" }
    ]
  },
  {
    id: "commute-hours",
    lead: false,
    grid: true,
    signal: "bump",
    domainAr: "المدينة والمواصلات",
    domainEn: "City & Daily Transit",
    titleAr: "ساعات عمرك اللي بتضيع في الطريق: ليه المشوار اللي كان نص ساعة بقى ساعتين؟",
    titleEn: "Hours of Your Life Lost on the Road: Why a 30-Minute Trip Now Takes Two Hours",
    dekAr: "عندما يُسرق من يومك 3 ساعات في المواصلات، أنت لا تخسر الأجرة فقط بل تخسر وقتك مع أسرتك وصحتك وراحتك. خريطة مبسطة لتخطيط المدينة ولماذا يغيّر النقل العام كل شيء.",
    dekEn: "Losing three hours a day in traffic costs more than fare money—it steals family time, rest, and health. Why prioritizing public transit transforms a city.",
    dateAr: "21 ديسمبر 2026",
    dateEn: "Dec 21, 2026",
    readAr: "5 دقائق قراءة",
    readEn: "5 min read",
    image: "assets/photos/cairo_traffic.jpg",
    motionLoopUrl: "assets/video/loop_cairo_traffic.mp4",
    creditAr: "فيديو لوب (MP4) عن تصوير David Evers · وسط القاهرة · CC BY 2.0",
    creditEn: "MP4 Street Loop from David Evers · Downtown Cairo · CC BY 2.0",
    quoteAr: "الوقت هو العملة الوحيدة اللي مبتتعوضش — والمدينة العادلة بتقيس نفسها بزمن المشوار.",
    quoteEn: "Time is the one currency you never earn back—a fair city measures itself by commute time.",
    bodyAr: [
      "اسأل أي موظف أو طالب يسكن في أطراف القاهرة الكبرى عن أكثر ما يستنزف طاقته، سيقول لك قبل أي رقم: «المشوار رايح جاي». وفق دراسة البنك الدولي الشاملة حول الازدحام المروري بالقاهرة الكبرى، (سنة الأساس 2010) تتراوح السرعات المتوسطة على أغلب المحاور الرئيسية بين 20 و45 كم/ساعة، وتهبط على أحد طرق وسط القاهرة إلى 6 كم/ساعة في ذروة المساء.",
      "المفاجأة التي رصدها البنك الدولي هي أن زحام القاهرة ليس «ساعة ذروة صباحية ومسائية» كما في أغلب عواصم العالم، بل ظاهرة ممتدة طوال اليوم تقريبًا. وتُقدّر الدراسة الكلفة الاقتصادية للزحام بنحو 4% من الناتج المحلي الإجمالي لمصر (قرابة 47–50 مليار جنيه سنويًا في سنة الأساس).",
      "والأكثر دلالة إنسانية: نصف هذه الخسارة الاقتصادية بالكامل (50%) مرتبط مباشرة بالوقت المهدر — 31% تأخيرات مباشرة و19% «وقت احتياطي» يضطر المواطن لإضافته مسبقًا خوفًا من عدم انتظام الطريق — بينما تمثل الكلفة الصحية لتلوث عوادم السيارات 19% إضافية.",
      "توسيع الطرق للسيارات الخاصة وحدها نادرًا ما يحل الأزمة طويلًا؛ أما الرهان الحقيقي فيكمن في إعطاء الأولوية للنقل العام السريع والمنتظم (المترو، الحافلات ذات المسار المخصص BRT، وأرصفة المشاة الآمنة) لتعيد للغالبية ساعات عمرها المسروقة على الأسفلت."
    ],
    bodyEn: [
      "Ask any commuter across Greater Cairo what drains them most and they will say: 'the round trip.' According to the World Bank's Cairo Traffic Congestion Study, (2010 base year) average speeds on most major corridors run at 20–45 km/h, falling to 6 km/h on one central Cairo route in the evening peak.",
      "Unlike cities with narrow morning and evening peaks, the World Bank found Cairo's congestion is an all-day phenomenon costing roughly 4% of Egypt's GDP (EGP 47–50 billion/year at baseline).",
      "Crucially, exactly half (50%) of all congestion costs stem from wasted time—31% direct delays plus 19% travel-unreliability buffer time—while vehicle-emission health impacts add another 19%.",
      "Prioritizing dedicated mass transit (Metro, BRT lanes, and safe sidewalks) over private-car expansion is what returns stolen hours of life to the urban majority."
    ],
    evidenceId: "EV-006",
    methodAr: "اعتمدنا على دراسة البنك الدولي التفصيلية حول الازدحام المروري في القاهرة الكبرى (التكلفة الاقتصادية، متوسط سرعات المحاور، وتوزيع خسائر الوقت والصحة)، وربطناها بتحليل بيانات دراسة الازدحام المروري للبنك الدولي.",
    methodEn: "Grounded in the World Bank's Cairo Traffic Congestion Study (GDP cost, corridor speeds, time and health breakdown).",
    sources: [
      { ar: "البنك الدولي — دراسة الازدحام المروري في القاهرة الكبرى (Cairo Traffic Congestion Study).", en: "World Bank — Cairo Traffic Congestion Study (Executive Note).", url: "https://documents.worldbank.org/en/publication/documents-reports/documentdetail/883521468023378757/cairo-traffic-congestion-study-executive-note" },
      { ar: "معهد سياسات النقل والتنمية (ITDP) — دليل النقل الجماعي السريع ومسارات BRT.", en: "Institute for Transportation & Development Policy (ITDP) — Rapid Transit & BRT Guide.", url: "https://itdp.org/library/standards-and-guides/the-bus-rapid-transit-standard/" }
    ]
  },
  {
    id: "ramadan-compounds",
    lead: false,
    grid: true,
    signal: "cross",
    mood: "culture",
    domainAr: "ثقافة وسخرية وشاشة",
    domainEn: "Culture, Satire & Screen",
    titleAr: "إعلانات الكمبوندات في رمضان: كيف تبيع الشاشة حياة لا تشبه 90% من الشارع؟",
    titleEn: "Ramadan Compound Ads: How Prime-Time TV Sells a Fantasy Alien to 90% of the Street",
    dekAr: "في 30 ثانية بين أذان المغرب والمسلسل، تتحول الشاشة إلى كتالوج أسوار وبحيرات صناعية ومصطلحات إنجليزية — قراءة ساخرة في انفصال الخيال الإعلاني عن بيوت الغالبية.",
    dekEn: "Between sunset and prime-time drama, TV screens turn into gated-community catalogs of artificial lagoons and borrowed English slogans—a sharp satirical reading of advertising's class divide.",
    dateAr: "20 ديسمبر 2026",
    dateEn: "Dec 20, 2026",
    readAr: "5 دقائق قراءة",
    readEn: "5 min read",
    image: "assets/photos/doc_compounds.jpg",
    creditAr: "مصدر الصورة: Wikimedia Commons · مجتمع سكني مسوّر · CC BY-SA",
    creditEn: "Photo: Wikimedia Commons · Gated Residential Community · CC BY-SA",
    quoteAr: "الشاشة تبيعك شمسًا خاصة وبحرًا خاصًا وشارعًا بلا ناس.. بينما أزمتك الحقيقية أن تدفع إيجار شقتك هذا الشهر.",
    quoteEn: "Prime-time ads sell you a private sun and a street with no crowds—while your real problem is making rent this month.",
    bodyAr: [
      "كل موسم رمضاني، وقبل أن يبرد كوب العصير على مائدة الإفطار، تنهال على الشاشة موجة إعلانات عقارية متطابقة تقريبًا: موسيقى حالمة، شاب يجري بجوار بحيرة صناعية زرقاء، عائلة تبتسم داخل حديقة بلا زحام ولا تراب ولا كلكسات، وشعار إنجليزي يعدك بأن «الحياة الحقيقية تبدأ خلف البوابة».",
      "المفارقة الساخرة التي يلتقطها الشارع المصري فورًا في النكت والميمز خلال أول ليلة من رمضان ليست حسدًا للأغنياء، بل دهشة من الانفصال التام.",
      "الأعمق من السخرية هو ما تصنعه هذه الإعلانات في خيال المدينة نفسه: فهي لا تبيع جدرانًا فقط، بل تبيع «الهروب من الشارع العام» كحلم طبقي وحيد — وكأن الشارع والمواصلات والحديقة العامة والمدرسة الحكومية قدرٌ يجب الفرار منه لا حقٌ عام يستحق الإصلاح.",
      "في «تقاطع طرق»، نضحك مع الشارع على هذه المفارقة، لكننا نطرح سؤال «إشارة» البسيط: ماذا لو استُثمر عشر هذا الخيال والميزانيات في جعل الشارع المفتوح نفسه مكانًا يليق بالجميع؟"
    ],
    bodyEn: [
      "Every Ramadan, before sunset drinks cool on the dinner table, prime-time TV erupts with nearly identical luxury real-estate ads: dreamy strings, joggers beside artificial turquoise lagoons, dust-free parks without traffic, and an English tagline promising that 'real life begins behind the gate.'",
      "The street's instant meme culture mocking these ads isn't envy—it is sharp recognition of an absurd class disconnect.",
      "More deeply, these campaigns reshape how a city imagines itself: portraying public streets, transit, and parks as something to flee rather than shared civic spaces worth reclaiming."
    ],
    evidenceId: "EV-007",
    methodAr: "قراءة نقدية لخطاب إعلانات العقارات الرمضانية.",
    methodEn: "A critical reading of the language of Ramadan real-estate advertising.",
    sources: [
      { ar: "الجهاز المركزي للتعبئة العامة والإحصاء (CAPMAS) — مؤشرات الدخل والإنفاق 2023/2024.", en: "CAPMAS — Household Income & Expenditure Survey 2023/2024.", url: "https://www.capmas.gov.eg/Pages/Publications.aspx?page_id=5109" },
    ]
  },
  {
    id: "global-south-debt",
    lead: false,
    grid: true,
    scope: "global",
    datelineAr: "القاهرة ↔ نيروبي ↔ بوينس آيرس",
    datelineEn: "CAIRO ↔ NAIROBI ↔ BUENOS AIRES",
    signal: "red",
    domainAr: "أممي · اقتصاد سياسي",
    domainEn: "Global Wire · Political Economy",
    titleAr: "فاتورة الديون في الجنوب العالمي: لماذا تتطابق وصفة التقشف من القاهرة إلى نيروبي وبوينس آيرس؟",
    titleEn: "The Global South Debt Trap: Why Austerity Recipes Mirror Each Other from Cairo to Nairobi & Buenos Aires",
    dekAr: "تقرير الأونكتاد (UNCTAD) يكشف أن نحو 3.7 مليار إنسان (صعودًا من 3.3 مليار منتصف 2024) يعيشون في دول تنفق على فوائد الديون أكثر مما تنفقه على الصحة أو التعليم — تحقيق مقارن عابر للحدود حول الهندسة المالية العالمية.",
    dekEn: "UNCTAD's World of Debt reveals ~3.7 billion people (up from 3.3B in mid-2024) live in nations spending more on debt interest than health or education—a cross-border investigation into global financial architecture.",
    dateAr: "27 ديسمبر 2026",
    dateEn: "Dec 27, 2026",
    readAr: "6 دقائق قراءة",
    readEn: "6 min read",
    image: "assets/photos/doc_debt_protest.jpg",
    creditAr: "مصدر الصورة: Wikimedia Commons · احتجاجات شعبية ضد سياسات التقشف (CC BY-SA 3.0)",
    creditEn: "Photo: Wikimedia Commons · Anti-Austerity Street Protests (CC BY-SA 3.0)",
    quoteAr: "ليست أزمات محلية معزولة.. إنها فاتورة نظام مالي عالمي يُقرض الجنوب بفوائد مضاعفة ثم يطالبه بتقليص خبزه وتعليمه.",
    quoteEn: "These are not isolated local crises—they are the bill of a global financial architecture charging the Global South double interest while demanding cuts to bread and schools.",
    bodyAr: [
      "حين خرج الشباب في نيروبي ضد قانون الضرائب، وحين اشتكى العامل في بوينس آيرس من تبخّر راتبه، وحين وقف المواطن في القاهرة أمام تضاعف أسعار السلع والوقود، بدا المشهد للبعض كأنه «أزمات محلية منفصلة». لكن قراءة الأرقام الدولية تكشف أن الشوارع الثلاثة تدفع ثمن المعادلة نفسها.",
      "وفق تقرير «عالم من الديون» الصادر عن مؤتمر الأمم المتحدة للتجارة والتنمية (UNCTAD — محدّث من 3.3 مليار منتصف 2024 إلى نحو 3.7 مليار في تقرير 2026)، يعيش أكثر من 40% من سكان العالم اليوم في دول تنفق على سداد فوائد الديون وحدها أكثر مما تنفقه على التعليم أو الرعاية الصحية. وتدفع الدول النامية أسعار فائدة على الاقتراض الخارجي أعلى بمرتين إلى أربع مرات مما تدفعه الولايات المتحدة، وتصل إلى 12 ضعف ما تدفعه ألمانيا.",
      "تتكرر «وصفة التصحيح» بنفس البنود تقريبًا من عاصمة لأخرى: تعويم العملة، رفع الدعم عن الوقود والكهرباء، توسيع الضرائب غير المباشرة (التي يدفعها الفقير والغني بالتساوي)، وبيع الأصول العامة لسد فجوة الفوائد — بينما تظل الديون الأصلية قائمة وتبتلع الموازنة العامة عامًا بعد عام.",
      "في «إشارة — الوكالة الشعبية الأممية»، نربط شوارع القاهرة بنيروبي وبوينس آيرس لأن فهم البنية العالمية للدين هو الخطوة الأولى لامتلاك رؤية تضامنية بديلة تطالب بإعادة هيكلة عادلة للديون، وضرائب تصاعدية على الثروات الكبرى، وحماية الإنفاق العام على التعليم والصحة والغذاء."
    ],
    bodyEn: [
      "When youth marched in Nairobi against tax hikes, when workers in Buenos Aires watched real wages evaporate, and when households in Cairo faced soaring grocery and utility bills, mainstream coverage treated them as disconnected local troubles. Global data tells a different story: all three streets are paying the same structural bill.",
      "UNCTAD's latest estimate is that 3.7 billion people (up from 3.3 billion in its 2024 report) live in countries that spend more on debt interest payments than on education or healthcare. Developing economies borrow at interest rates 2 to 4 times higher than the United States and up to 12 times higher than Germany.",
      "The austerity blueprint repeats across borders: currency devaluation, fuel and electricity subsidy cuts, regressive indirect taxes, and public-asset sales to service interest—while principal debt keeps draining national budgets.",
      "As an internationalist popular investigative wire, ISHARA connects Cairo, Nairobi, and Buenos Aires to map the global debt architecture and amplify proposals for fair debt restructuring, progressive wealth taxation, and protected public services."
    ],
    evidenceId: "EV-008",
    methodAr: "تحليل مقارن لبيانات تقرير الأونكتاد «عالم من الديون 2024» ومؤشرات خدمة الدين الخارجي للبنك الدولي ومقارنة بنود برامج التقشف في ثلاث دول من الجنوب العالمي.",
    methodEn: "Comparative analysis of UNCTAD's A World of Debt 2024, World Bank external debt service indicators, and austerity program structures across three Global South economies.",
    sources: [
      { ar: "الأمم المتحدة (UNCTAD) — تقرير «عالم من الديون 2024» (A World of Debt 2024).", en: "UNCTAD — A World of Debt Report 2024.", url: "https://unctad.org/publication/world-of-debt" },
      { ar: "البنك الدولي — تقرير إحصاءات الديون الدولية (International Debt Report).", en: "World Bank — International Debt Report.", url: "https://www.worldbank.org/en/programs/debt-statistics/idr" }
    ]
  },
  {
    id: "housing-barcelona-vienna",
    lead: false,
    grid: true,
    scope: "global",
    datelineAr: "فيينا ↔ برشلونة ↔ القاهرة",
    datelineEn: "VIENNA ↔ BARCELONA ↔ CAIRO",
    signal: "right",
    domainAr: "مرآة العالم · السكن والمدينة",
    domainEn: "Global Mirror · Housing & City",
    titleAr: "أزمة الإيجار من القاهرة إلى برشلونة وفيينا: كيف انتزعت مدنٌ حق السكن من توحّش السوق؟",
    titleEn: "The Rent Crisis from Cairo to Barcelona & Vienna: How Cities Reclaimed Housing from Speculation",
    dekAr: "في عالم يتحول فيه السكن من مأوى إلى سلعة استثمارية، كيف حافظت فيينا على إسكان اجتماعي يغطي ~60% من سكانها، ولماذا قررت برشلونة إلغاء تراخيص الشقق السياحية القصيرة بحلول 2028؟",
    dekEn: "As housing turns from shelter into speculative asset worldwide, how Vienna kept ~60% of residents in social/limited-profit housing—and why Barcelona moved to phase out 10,000+ short-term tourist rentals by 2028.",
    dateAr: "27 ديسمبر 2026",
    dateEn: "Dec 27, 2026",
    readAr: "5 دقائق قراءة",
    readEn: "5 min read",
    image: "assets/photos/doc_vienna_housing.jpg",
    creditAr: "مصدر الصورة: Wikimedia Commons · مجمع كارل ماركس هوف للإسكان الاجتماعي في فيينا · CC BY-SA",
    creditEn: "Photo: Wikimedia Commons · Karl-Marx-Hof Municipal Housing, Vienna · CC BY-SA",
    quoteAr: "السكن ليس سهمًا في البورصة — المدن التي انتصرت على أزمة الإيجار بدأت بقرار سياسي واحد: البيت للسكن قبل المضاربة.",
    quoteEn: "Housing is not a stock ticker—cities that beat the rent crisis started with one political rule: homes are for living, not speculation.",
    bodyAr: [
      "من القاهرة إلى برشلونة ولندن، يواجه جيل كامل نفس الحائط: إيجار يلتهم نصف الراتب، وشقق تُبنى للاستثمار والمضاربة أو للتأجير السياحي قصير الأجل بينما يُطرد السكان الأصليون إلى أطراف المدن.",
      "لكن «مرآة العالم» تثبت أن هذا المصير ليس قانونًا طبيعيًا. في فيينا، يعيش نحو 60% من السكان في مساكن بلدية أو تعاونيات سكنية غير هادفة للربح (`Limited-Profit Housing`)، بفضل سياسة مستمرة منذ قرن تشتري فيها البلدية الأراضي وتبني وحدات عالية الجودة بإيجارات محمية تمنع السوق الخاص من الانفلات.",
      "وفي برشلونة، وبعد ضغط شعبي ونقابي طويل من «نقابة المستأجرين»، أعلنت البلدية خطة لعدم تجديد أكثر من 10,000 ترخيص شقة سياحية (`Airbnb`) بحلول نوفمبر 2028 لإعادتها إلى سوق السكن الدائم للأهالي.",
      "الدرس المشترك للقاهرة وكل مدننا واضح: حين تتراجع الدولة عن تنظيم سوق السكن وتتركه بالكامل للمطور العقاري، يختفي السكن الميسّر؛ وحين تفرض المدينة سقفًا للمضاربة وتستثمر في الإسكان التعاوني والبلدي، يعود الحق في المدينة للناس."
    ],
    bodyEn: [
      "From Cairo to Barcelona and London, an entire generation hits the same wall: rents swallowing half a paycheck while apartments are built as speculative assets or short-term tourist rentals, pushing working residents to the urban fringe.",
      "Yet our Global Mirror shows this is a policy choice, not a law of nature. In Vienna, roughly 60% of residents live in municipal or limited-profit social housing—backed by a century-old policy of municipal land banking and rent-protected public construction that anchors private rents too.",
      "In Barcelona, following years of tenant-union organizing, the city council moved to phase out over 10,000 short-term tourist apartment licenses by November 2028 to return homes to local residents.",
      "The shared lesson for Cairo and cities everywhere is unmistakable: housing becomes affordable when public policy prioritizes permanent shelter and cooperative housing over real-estate speculation."
    ],
    evidenceId: "EV-009",
    methodAr: "مراجعة بيانات بلدية فيينا الرسمية حول الإسكان الاجتماعي (Wiener Wohnen) وقرارات بلدية برشلونة لتنظيم الإيجارات السياحية 2024–2028 ومقارنتها بتحولات سوق الإيجار في القاهرة.",
    methodEn: "Review of City of Vienna social housing data (Wiener Wohnen), Barcelona's 2024–2028 short-term rental phase-out decree, and comparative urban rent pressures in Cairo.",
    sources: [
      { ar: "بلدية فيينا (City of Vienna) — منظومة الإسكان الاجتماعي والتعاوني غير الهادف للربح.", en: "City of Vienna — Social & Limited-Profit Housing Policy.", url: "https://www.wien.gv.at/english/housing/" },
      { ar: "مجلس مدينة برشلونة — خطة إعادة 10,000 شقة سياحية للسكن الدائم بحلول 2028.", en: "Barcelona City Council — Plan to Phase Out Tourist Apartment Licenses by 2028.", url: "https://www.habitatge.barcelona/en/strategy/right-to-housing-plan" }
    ]
  }
];

/* ---------- Verified Primary Data Tabs (CAPMAS 2023/24 · Maspero NMA · World Bank Cairo Study) ---------- */
const NUMBERS_DATA = {
  women: {
    kpi: "76%",
    verifiedDate: "2027-01-02",
    titleAr: "من ساعات الرعاية والعمل المنزلي غير مدفوع الأجر عالميًا تتحملها النساء",
    titleEn: "Of all unpaid care and domestic work hours globally are performed by women",
    noteAr: "وفق تقرير منظمة العمل الدولية، تؤدي النساء والفتيات أكثر من ثلاثة أرباع ساعات الرعاية اليومية في البيوت بلا أجر أو تأمين اجتماعي — وهو عمل لا يُحتسب في الناتج المحلي لكنه يُبقي المجتمع والاقتصاد واقفين.",
    noteEn: "According to the ILO, women and girls perform over three-quarters of total unpaid care hours globally—work invisible in GDP yet indispensable to daily life.",
    sourceAr: "المصدر: منظمة العمل الدولية (ILO — Care Work and Care Jobs for the Future of Decent Work)",
    sourceEn: "Source: International Labour Organization (ILO — Care Work and Care Jobs)",
    sourceUrl: "https://www.ilo.org/publications/major-publications/care-work-and-care-jobs-future-decent-work",
    bars: [
      { labelAr: "حصة النساء من ساعات الرعاية غير المدفوعة", labelEn: "Women's share of unpaid care hours", val: "76%", pct: 76, cls: "red" },
      { labelAr: "حصة الرجال من ساعات الرعاية غير المدفوعة", labelEn: "Men's share of unpaid care hours", val: "24%", pct: 24, cls: "ink" }
    ]
  },
  health: {
    kpi: "57.2%",
    verifiedDate: "2027-01-02",
    titleAr: "من إجمالي الإنفاق الصحي في مصر تدفعه الأسر مباشرة من جيبها",
    titleEn: "Of total health expenditure in Egypt is paid directly out-of-pocket by households",
    noteAr: "تعني هذه النسبة المرتفعة أن أكثر من نصف فاتورة الكشف والدواء والعمليات يتحملها المواطن مباشرة وقت المرض بدلًا من تغطية تأمينية شاملة.",
    noteEn: "Over half of medical visits, medicines, and procedures are paid directly by households at the point of illness rather than covered by public insurance.",
    sourceAr: "المصدر: قاعدة بيانات الإنفاق الصحي العالمي — منظمة الصحة العالمية (WHO GHED 2023)",
    sourceEn: "Source: WHO Global Health Expenditure Database (GHED 2023)",
    sourceUrl: "https://apps.who.int/nha/database",
    bars: [
      { labelAr: "الإنفاق الصحي من جيب الأسر (مصر 2023)", labelEn: "Out-of-pocket health spending (Egypt 2023)", val: "57.2%", pct: 57.2, cls: "red" },
      { labelAr: "التمويل العام والتأميني", labelEn: "Public & insured coverage", val: "42.8%", pct: 42.8, cls: "ink" }
    ]
  },
  food: {
    kpi: "49.8%",
    verifiedDate: "2027-01-02",
    titleAr: "من إنفاق أقل 10% من المصريين إنفاقًا يذهب للغذاء وحده",
    titleEn: "Of spending by Egypt's lowest-spending 10% goes to food alone",
    noteAr: "يبلغ المتوسط الوطني للغذاء والشراب 40.2%، ويرتفع الإنفاق على الغذاء والسكن معًا إلى نحو 72% لدى أقل 10% من الأفراد إنفاقًا، بينما يهبط نصيب الغذاء إلى 31.6% لدى الشريحة الأعلى إنفاقًا.",
    noteEn: "National food spending averages 40.2%; combined food & housing consume ~72% for the lowest-spending 10%, while food alone drops to 31.6% for the highest-spending bracket.",
    sourceAr: "المصدر: مسح الدخل والإنفاق والاستهلاك 2023/2024 — الجهاز المركزي للتعبئة العامة والإحصاء (CAPMAS)",
    sourceEn: "Source: HIECS 2023/2024 — Central Agency for Public Mobilization and Statistics (CAPMAS)",
    sourceUrl: "https://www.capmas.gov.eg/Pages/Publications.aspx?page_id=5109",
    bars: [
      { labelAr: "حصة الغذاء لدى الشريحة الأقل إنفاقًا (أدنى 10%)", labelEn: "Food share, lowest-spending 10%", val: "49.8%", pct: 49.8, cls: "red" },
      { labelAr: "المتوسط الوطني للغذاء والشراب", labelEn: "National average food share", val: "40.2%", pct: 40.2, cls: "ink" },
      { labelAr: "حصة الغذاء لدى الشريحة الأعلى إنفاقًا", labelEn: "Food share for highest-spending bracket", val: "31.6%", pct: 31.6, cls: "ink" }
    ]
  },
  broadcast: {
    kpiAr: "88.3 مليار",
    kpiEn: "EGP 88.3B",
    verifiedDate: "2027-01-02",
    titleAr: "قيمة تسوية ديون ماسبيرو بأصول عامة، بعد إعفاء 51.4 مليار من الفوائد والغرامات",
    titleEn: "Maspero (NMA) settlement paid in public assets, after EGP 51.4B of interest and penalties was waived",
    noteAr: "تمت تسوية مديونيات الهيئة الوطنية للإعلام لبنك الاستثمار القومي عبر نقل ملكية أراضٍ ومبانٍ غير مستغلة وأراضٍ من أملاك الدولة.",
    noteEn: "NMA/ERTU liabilities to the National Investment Bank were cleared by transferring unused land and buildings plus state land.",
    sourceAr: "المصدر: إعلان الهيئة الوطنية للإعلام (ماسبيرو — أغسطس 2026) وبروتوكول التسوية مع بنك الاستثمار القومي",
    sourceEn: "Source: National Media Authority (NMA) & National Investment Bank debt settlement disclosures",
    sourceUrl: "https://www.maspero.eg/radio/2026/08/26/983760/%D9%85%D8%A7%D8%B3%D8%A8%D9%8A%D8%B1%D9%88-%D9%8A%D8%B7%D9%88%D9%8A-%D8%B5%D9%81%D8%AD%D8%A9-%D9%85%D8%AF%D9%8A%D9%88%D9%86%D9%8A%D8%A7%D8%AA%D9%87-%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%D9%8A%D8%A9-%D8%A7%D9%84%D9%85%D9%82%D8%AF%D8%B1%D9%87-%D8%A8-88.3-%D9%85%D9%84%D9%8A%D8%A7%D8%B1-%D8%AC%D9%86%D9%8A%D9%87",
    bars: [
      { labelAr: "حصة الأصول والمباني المنقولة في تسوية الدين", labelEn: "Debt settled via public real-estate asset swap", val: "100%", pct: 100, cls: "red" }
    ]
  },
  commute: {
    kpiAr: "4% من الناتج",
    kpiEn: "4% of GDP",
    verifiedDate: "2027-01-02",
    titleAr: "الكلفة الاقتصادية السنوية لزحام القاهرة الكبرى",
    titleEn: "Annual economic toll of Greater Cairo congestion",
    noteAr: "أرقام سنة 2010: التأخير 31% وعدم انتظام زمن الرحلة 19% والوقود 14% (الجدول 4.12)، والصحة والبيئة نحو 19% (الجدول 5.15).",
    noteEn: "2010 base year: delay 31%, unreliability 19%, fuel 14% (Table 4.12); health and environment about 19% (Table 5.15).",
    sourceAr: "المصدر: البنك الدولي — دراسة ازدحام القاهرة الكبرى، الجدولان 4.12 و5.15 (بيانات 2010)",
    sourceEn: "Source: World Bank — Cairo Traffic Congestion Study, Tables 4.12 and 5.15 (2010 data)",
    sourceUrl: "https://openknowledge.worldbank.org/bitstreams/db556598-996e-5808-bad9-4c4494189208/download",
    bars: [
      { labelAr: "نسبة الوقت المهدر وعدم انتظام الرحلة من كلفة الزحام", labelEn: "Share of congestion cost tied to wasted time", val: "50%", pct: 50, cls: "red" },
      { labelAr: "الصحة والبيئة", labelEn: "Health and environment", val: "19%", pct: 19, cls: "ink" },
      { labelAr: "الوقود (شاملًا الدعم)", labelEn: "Fuel (including subsidy)", val: "14%", pct: 14, cls: "ink" }
    ]
  }
};

/* ---------- Fallback Evidence & Changelog (Synced Live with Supabase) ---------- */
const FALLBACK_EVIDENCE = [
  { code: "EV-001", title_ar: "أرقام الإنفاق على الغذاء — بحث الدخل والإنفاق 2023/2024", title_en: "Food-Spending Figures — HIECS 2023/2024", source_name: "CAPMAS (عبر تغطية صحفية)", status: "pending", updated: "2027-01-02" },
  { code: "EV-002", title_ar: "الأطر التنظيمية لرسوم البث وحوكمة الإعلام العام", title_en: "Public Broadcast Fee Frameworks & Governance Models", source_name: "جريدة رسمية ودراسات مقارنة", status: "pending", updated: "2026-12-25" },
  { code: "EV-003", title_ar: "تقييم Fairwork Egypt لمنصات العمل", title_en: "Fairwork Egypt Platform Ratings", source_name: "Fairwork Egypt 2022–2023", status: "pending", updated: "2027-01-02" },
  { code: "EV-004", title_ar: "رصد أسعار تذاكر الملاعب وباقات البث الرياضي", title_en: "Stadium Ticket Tiers & Sports Broadcast Pricing Log", source_name: "منصات حجز رسمية", status: "pending", updated: "2026-12-23" },
  { code: "EV-005", title_ar: "تعاونيات الشراء المباشر — مصادر منشورة", title_en: "Direct-Buying Cooperatives — Published Sources", source_name: "FAO ومصادر منشورة", status: "pending", updated: "2027-01-02" }
];

const FALLBACK_CHANGELOG = [
  { date: "2026-12-26", type: "إصدار", ar: "إطلاق النسخة الرابعة من موقع إشارة: دمج نظام الـ 12 إشارة المرورية، وضع الباقة الخفيفة، القراءة الصوتية، تشريح الوثائق، وبطاقات الستوري 1080×1350.", en: "Launched ISHARA V4: 12 wayfinding traffic signs, Lite Data Mode, audio narration, document autopsy, and 1080×1350 Story Card generator." },
  { date: "2026-12-25", type: "منهجية", ar: "اعتماد قاعدة التوازن التحريري (50% تفكيك + 25% ثقافة وشارع + 25% بدائل خضراء) وإزالة أي أرقام غير موثقة من النماذج التفاعلية.", en: "Adopted the 50/25/25 anti-gloom editorial balance and explicitly labeled interactive simulators as illustrative models." }
];

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);
const isEn = () => state.lang === "en";
const t = (ar, en) => (isEn() ? en : ar);
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function showToast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 3200);
}

function getAllStories() {
  const lf = window.ISHARA_LONGFORM || {};
  return [...state.liveArticles, ...BASE_STORIES, ...(window.ISHARA_EXTRA_STORIES || [])].map((st) => {
    const ext = lf[st.id];
    return ext ? { ...st, ...ext } : st;
  });
}

function getSignalObj(id) {
  return SIGNALS.find((s) => s.id === id) || SIGNALS[1];
}

function formatSignalBadge(sigId) {
  const s = getSignalObj(sigId);
  return `<span class="kicker has-icon ${s.color}">${s.svg}<span>${isEn() ? s.en : s.ar}</span></span>`;
}

/* ---------- Theme, Low-Bandwidth, Language ---------- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  localStorage.setItem("ishara_theme", state.theme);
  const btn = $("themeToggle");
  if (btn) {
    btn.textContent = state.theme === "obsidian"
      ? t("ورقي", "Paper")
      : t("ليلي", "Dark");
  }
  if (state.scrollyChart) renderScrollyStep(state.activeStep);
}

function applyLowBw() {
  document.body.classList.toggle("low-bw", state.lowBw);
  localStorage.setItem("ishara_low_bw", state.lowBw ? "1" : "0");
  const btn = $("lbwToggle");
  if (btn) btn.classList.toggle("on", state.lowBw);
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = isEn() ? "ltr" : "rtl";
  document.title = t("إشارة | ISHARA — الشارع لنا", "ISHARA — The Street Is Ours");
  const lt = $("langToggle");
  if (lt) lt.textContent = isEn() ? "عربي" : "EN";

  document.querySelectorAll("[data-ar][data-en]").forEach((el) => {
    el.textContent = el.getAttribute(isEn() ? "data-en" : "data-ar");
  });
  document.querySelectorAll("[data-ph-ar][data-ph-en]").forEach((el) => {
    el.setAttribute("placeholder", el.getAttribute(isEn() ? "data-ph-en" : "data-ph-ar"));
  });
  document.querySelectorAll("[data-aria-ar][data-aria-en]").forEach((el) => {
    el.setAttribute("aria-label", el.getAttribute(isEn() ? "data-aria-en" : "data-aria-ar"));
  });
  applyTheme();
  renderSignalsBar();
  renderFrontPage();
  renderNumbersStage();
  renderStreetWalk(state.streetWalkIdx || 0);
  syncReelSubtitles();
  updateFollowedUI();
  if ($("homeBaRange") && $("homeBaBefore")) {
    const pct = 100 - Number($("homeBaRange").value);
    $("homeBaBefore").style.clipPath = isEn() ? `inset(0 ${pct}% 0 0)` : `inset(0 0 0 ${pct}%)`;
  }
  if (state.activeStoryId && !$("readerModal").classList.contains("hidden")) {
    openStory(state.activeStoryId);
  }
}

/* ---------- 12 Traffic Signs Navigation Bar (6 Primary Signs + + All 12 Signs = Zero Clipping!) ---------- */
const PRIMARY_NAV_IDS = ["red", "amber", "workzone", "bump", "cross", "green"];

function renderSignalsBar() {
  const nav = $("signalsBar");
  if (!nav) return;
  const primary = SIGNALS.filter((s) => PRIMARY_NAV_IDS.includes(s.id));
  const extraActive = state.activeSignal !== "all" && !PRIMARY_NAV_IDS.includes(state.activeSignal);
  nav.innerHTML = primary.map((s) => `
    <button type="button" class="sig-btn ${state.activeSignal === s.id ? "active" : ""}" data-sig="${s.id}">
      ${s.svg}
      <span>${isEn() ? s.en : s.ar}</span>
    </button>
  `).join("") + `
    <button type="button" class="sig-btn ${extraActive ? "active" : ""}" id="moreSignsBtn">
      <span>${t("+ كل الإشارات (12)", "+ All 12 Signs")}</span>
    </button>
  `;

  nav.querySelectorAll(".sig-btn[data-sig]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeSignal = state.activeSignal === btn.dataset.sig ? "all" : btn.dataset.sig;
      renderSignalsBar();
      renderFrontPage();
      updateContextBar();
    });
  });
  const moreBtn = $("moreSignsBtn");
  if (moreBtn) moreBtn.addEventListener("click", openAtlasModal);
  updateContextBar();
}

function updateContextBar() {
  const bar = $("sectionContextBar");
  if (!bar) return;
  if (state.activeSignal === "all" && !state.searchQuery) {
    bar.classList.add("hidden");
    return;
  }
  bar.classList.remove("hidden");
  const s = getSignalObj(state.activeSignal);
  $("contextIcon").innerHTML = s.svg;
  $("contextTitle").textContent = state.searchQuery
    ? t(`نتائج البحث: «${state.searchQuery}»`, `Search: "${state.searchQuery}"`)
    : t(`تصفية حسب: ${s.ar}`, `Filtered by: ${s.en}`);
}

function normAr(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

/* ---------- Front Page Broadsheet (Lead Spread + 3-Col Grid) ---------- */
function renderFrontPage() {
  const stories = getAllStories().filter((st) => {
    const matchSig = state.activeSignal === "all" || st.signal === state.activeSignal;
    const stScope = st.scope || "local";
    const matchScope = state.activeScope === "all" || stScope === state.activeScope;
    const q = normAr(state.searchQuery);
    const haystack = normAr([st.titleAr, st.titleEn, st.dekAr, st.dekEn, st.methodAr || "", st.domainAr, st.domainEn, st.datelineAr || "", st.datelineEn || ""].join(" "));
    const matchQ = !q || haystack.includes(q);
    return matchSig && matchScope && matchQ;
  });

  const leadWrap = $("frontLeadSpread");
  const gridWrap = $("storiesGrid");
  if (!leadWrap || !gridWrap) {
    renderV27Mosaic(stories);
    return;
  }

  if (!stories.length) {
    leadWrap.innerHTML = `<div style="grid-column:1/-1;padding:2rem;border:1px dashed var(--rule);text-align:center;">
      <p>${t("لا توجد قصص منشورة تحت هذه الإشارة حتى الآن — يمكنك اقتراح قصة عبر «ابعتلنا إشارة».", "No stories published under this signal yet—send us a story lead below.")}</p>
      <button type="button" class="solid-btn" id="emptyResetBtn">${t("عرض كل القصص", "Show All Stories")}</button>
    </div>`;
    gridWrap.innerHTML = "";
    const rb = $("emptyResetBtn");
    if (rb) rb.addEventListener("click", resetFilters);
    return;
  }

  const lead = stories[0];
  const sideList = stories.slice(1, 3);
  const allGridList = stories.slice(3);
  const isFiltered = state.activeSignal !== "all" || state.activeScope !== "all" || Boolean(state.searchQuery.trim());
  // 5 grid cards = Row 1 (wide 2-col + 1-col = 3) + Row 2 (3 equal cols) -> ZERO orphan whitespace!
  const gridList = (isFiltered || state.showAllGrid) ? allGridList : allGridList.slice(0, 5);
  const remainingCount = allGridList.length - gridList.length;

  const isFollowed = state.followed.includes(lead.id);
  leadWrap.innerHTML = `
    <article class="lead-main">
      <div class="cover-meta-strip">
        ${formatSignalBadge(lead.signal)}
        <span class="cover-issue-tag num" dir="ltr">ISSUE 01 · ${esc(lead.evidenceId || "EV-001")} · CAIRO</span>
      </div>
      <h1 class="lead-title-ar cover-monumental-h1" data-open-story="${lead.id}">${esc(t(lead.titleAr, lead.titleEn))}</h1>
      <div class="cover-split-body">
        <figure class="lead-figure cover-photo-cut" data-open-story="${lead.id}">
          <span class="cover-stencil-stamp" aria-hidden="true">${t("تحقيق موثّق · إشارة 01", "VERIFIED · ISHARA 01")}</span>
          ${lead.motionLoopUrl
            ? `<video src="${assetUrl(lead.motionLoopUrl)}" poster="${assetUrl(lead.image)}" autoplay muted loop playsinline style="width:100%;aspect-ratio:16/10;object-fit:cover;display:block;"></video>`
            : `<img class="ishara-print-photo" src="${assetUrl(lead.image)}" alt="${esc(t(lead.titleAr, lead.titleEn))}" />`}
          <div class="low-bw-note">${t("[وضع الباقة الخفيفة: تم إخفاء صورة الملف الرئيسي]", "[Lite Mode: Lead story artwork hidden]")}</div>
          <figcaption class="photo-credit">
            <span>${esc(t(lead.creditAr || "أرشيف إشارة البصري · ترخيص مفتوح CC-BY-4.0", lead.creditEn || "ISHARA Visual Desk · Open License CC-BY-4.0"))}</span>
            <span class="num" dir="ltr">${esc(lead.evidenceId || "EV")}</span>
          </figcaption>
        </figure>
        <div class="cover-editorial-col">
          <p class="lead-dek cover-lead-dek">${esc(t(lead.dekAr, lead.dekEn))}</p>
          <div class="story-meta">
            <span>${esc(t(lead.domainAr, lead.domainEn))}</span> ·
            <span>${esc(t(lead.dateAr, lead.dateEn))}</span> ·
            <span>${esc(t(lead.readAr, lead.readEn))}</span>
          </div>
          <div class="lead-actions">
            <button type="button" class="solid-btn cover-cta-btn" data-open-story="${lead.id}">${t("اقرأ الملف الكامل ←", "Open the Dossier →")}</button>
            <button type="button" class="tool-btn ${isFollowed ? "following" : ""}" data-follow-id="${lead.id}">
              ${isFollowed ? t("✓ تتابع هذا الملف", "✓ Following") : t("+ احفظ الملف", "+ Save")}
            </button>
          </div>
        </div>
      </div>
    </article>
    <div class="lead-side cover-ink-rail">
      <div class="ink-rail-head">
        <span>${t("على الرصيف · ملفان عاجلان", "ON THE STREET · 2 DISPATCHES")}</span>
        <span class="num" dir="ltr">02—03</span>
      </div>
      ${sideList.map((st, idx) => `
        <article class="side-card">
          <div class="side-index-num num" dir="ltr">0${idx + 2}</div>
          <div class="side-thumb-wrap">
            <img class="side-thumb ishara-print-photo" src="${assetUrl(st.image)}" alt="${esc(t(st.titleAr, st.titleEn))}" data-open-story="${st.id}" />
            <div class="low-bw-note">${t("[صورة]", "[Image]")}</div>
          </div>
          <div class="side-body">
            ${formatSignalBadge(st.signal)}
            <h3 data-open-story="${st.id}">${esc(t(st.titleAr, st.titleEn))}</h3>
            <p>${esc(t(st.dekAr, st.dekEn))}</p>
            <div class="story-meta">
              <span>${esc(t(st.domainAr, st.domainEn))}</span> ·
              <span>${esc(t(st.readAr, st.readEn))}</span>
            </div>
            <button type="button" class="link-action" data-open-story="${st.id}">${t("افتح الإشارة ←", "Open the Signal →")}</button>
          </div>
        </article>
      `).join("")}
    </div>
  `;

  gridWrap.innerHTML = gridList.map((st, idx) => {
    // Editorial Asymmetry: Satirical cultural column renders as clean text-only print card!
    if (st.id === "ramadan-compounds") {
      return `
        <article class="story-card story-text-only">
          ${formatSignalBadge(st.signal)}
          <h3 data-open-story="${st.id}" style="margin-top:0.55rem;">${esc(t(st.titleAr, st.titleEn))}</h3>
          <blockquote class="text-only-quote"><small style="display:block;opacity:.65;font-size:.72rem;">${t("رأي التحرير", "Editorial view")}</small>${esc(t(st.quoteAr, st.quoteEn))}</blockquote>
          <p>${esc(t(st.dekAr, st.dekEn))}</p>
          <div class="story-card-foot">
            <span class="story-meta" style="margin:0;">${esc(t(st.readAr, st.readEn))}</span>
            <button type="button" class="link-action" data-open-story="${st.id}">${t("افتح الإشارة ←", "Open the Signal →")}</button>
          </div>
        </article>`;
    }
    const wideCls = idx === 0 && gridList.length >= 3 ? "story-wide" : "";
    return `
    <article class="story-card ${wideCls}">
      <div class="story-card-img-wrap">
        ${st.motionLoopUrl
          ? `<video class="story-card-img" src="${assetUrl(st.motionLoopUrl)}" poster="${assetUrl(st.image)}" autoplay muted loop playsinline data-open-story="${st.id}"></video>`
          : `<img class="story-card-img ishara-print-photo" src="${assetUrl(st.image)}" alt="${esc(t(st.titleAr, st.titleEn))}" data-open-story="${st.id}" />`}
        <div class="low-bw-note">${t("[وضع الباقة الخفيفة: صورة القصة]", "[Lite Mode: Story image hidden]")}</div>
        ${st.creditAr ? `<div class="photo-credit"><span>${esc(t(st.creditAr, st.creditEn))}</span></div>` : ""}
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-start;width:100%;">
        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.25rem;">
          ${formatSignalBadge(st.signal)}
          ${st.datelineAr ? `<span class="dateline-chip">${esc(t(st.datelineAr, st.datelineEn))}</span>` : ""}
        </div>
        <h3 data-open-story="${st.id}" style="margin-top:0.35rem;">${esc(t(st.titleAr, st.titleEn))}</h3>
        <p>${esc(t(st.dekAr, st.dekEn))}</p>
        <div class="story-card-foot">
          <span class="story-meta" style="margin:0;">${esc(t(st.readAr, st.readEn))}</span>
          <button type="button" class="link-action" data-open-story="${st.id}">${t("افتح الإشارة ←", "Open the Signal →")}</button>
        </div>
      </div>
    </article>`;
  }).join("") + (remainingCount > 0 ? `
    <div style="grid-column:1/-1;text-align:center;padding-top:1.25rem;">
      <button type="button" id="loadMoreStoriesBtn" class="solid-btn">
        ${t(`افتح باقي إشارات الأرشيف (${remainingCount} ملفًا إضافيًا) ↓`, `Load Remaining Signals (${remainingCount} More Dossiers) ↓`)}
      </button>
    </div>` : "");

  const lmBtn = $("loadMoreStoriesBtn");
  if (lmBtn) {
    lmBtn.addEventListener("click", () => {
      state.showAllGrid = true;
      renderFrontPage();
    });
  }

  bindStoryTriggers(leadWrap);
  bindStoryTriggers(gridWrap);
  renderV27Mosaic(stories);
}

function renderV27Mosaic(stories) {
  const wrap = $("v27MosaicGrid");
  if (!wrap) return;
  if (!stories || !stories.length) {
    wrap.innerHTML = `<div style="grid-column:1/-1;padding:3rem;text-align:center;color:#B5B1A6;">
      <p>${t("لا توجد إشارات مطابقة لهذا البحث أو التصفية.", "No matching signals for this filter.")}</p>
      <button type="button" class="v27-btn-signal" id="v27EmptyReset">${t("عرض كل الإشارات الـ 26", "Show All 26 Signals")}</button>
    </div>`;
    const rb = $("v27EmptyReset");
    if (rb) rb.addEventListener("click", resetFilters);
    return;
  }

  // V43: Diversify the top 7 homepage mosaic tiles across ALL worlds of life (sports, cinema, women, mental health, media, street music, global alternatives)
  const isFiltered = state.activeSignal !== "all" || state.activeScope !== "all" || Boolean(($("globalSearch")?.value || "").trim());
  let orderedStories = stories;
  if (!isFiltered) {
    const curatedTop7 = [
      "stadium-tickets",
      "downtown-cinemas-streaming",
      "unpaid-care-work-women",
      "luxury-of-failure",
      "national-tv",
      "street-music-mahraganat-rai",
      "housing-barcelona-vienna"
    ];
    const byId = new Map(stories.map((s) => [s.id, s]));
    const picked = curatedTop7.map((id) => byId.get(id)).filter(Boolean);
    const pickedIds = new Set(picked.map((s) => s.id));
    orderedStories = [...picked, ...stories.filter((s) => !pickedIds.has(s.id))];
  }

  // First 7 stories render as an Asymmetric Full-Bleed Photo Mosaic using real <a href> links!
  const mosaicItems = orderedStories.slice(0, 7);
  const restItems = orderedStories.slice(7);
  const spans = ["span-7", "span-5", "", "", "", "span-6", "span-6"];

  const mosaicHtml = mosaicItems.map((st, i) => {
    const sig = getSignalObj(st.signal);
    return `
      <a class="v27-tile ${spans[i] || ""}" href="/stories/${encodeURIComponent(st.id)}/">
        <img src="${assetUrl(st.image)}" alt="${esc(t(st.titleAr, st.titleEn))}" loading="lazy" />
        <div class="v27-tile-scrim"></div>
        <div class="v27-tile-body">
          <div class="v27-tile-kicker">${sig.svg}<span>${esc(isEn() ? sig.en : sig.ar)}</span>${st.datelineAr ? ` · <span>${esc(t(st.datelineAr, st.datelineEn))}</span>` : ""}</div>
          <h3>${esc(t(st.titleAr, st.titleEn))}</h3>
          ${st.creditAr ? `<div class="v27-tile-credit">${esc(t(st.creditAr, st.creditEn))}</div>` : ""}
        </div>
      </a>`;
  }).join("");

  const indexHtml = restItems.length ? `
    <div class="v41-archive-wrap">
      ${!isFiltered && !state.showAllGrid ? `
        <div class="v41-archive-bar">
          <button type="button" id="v41ExpandArchiveBtn" class="v27-btn-outline">
            ${t(`اعرض باقي الأرشيف (${restItems.length} إشارة) ↓`, `Show Remaining Archive (${restItems.length} Signals) ↓`)}
          </button>
        </div>` : `
        <div class="v27-index-list">
          ${restItems.map((st) => {
            const sig = getSignalObj(st.signal);
            return `
              <a class="v27-index-row" href="/stories/${encodeURIComponent(st.id)}/">
                <span class="v27-idx-sig">${esc(isEn() ? sig.en : sig.ar)}</span>
                <h4 class="v27-idx-title">${esc(t(st.titleAr, st.titleEn))}</h4>
                <span class="v27-idx-city">${esc(t(st.datelineAr || st.domainAr, st.datelineEn || st.domainEn))}</span>
              </a>`;
          }).join("")}
        </div>
        ${!isFiltered ? `
          <div class="v41-archive-bar">
            <button type="button" id="v41CollapseArchiveBtn" class="v27-btn-outline">
              ${t("طي الأرشيف ↑", "Collapse Archive ↑")}
            </button>
          </div>` : ""}`}
    </div>` : "";

  wrap.innerHTML = mosaicHtml + indexHtml;
  const expBtn = $("v41ExpandArchiveBtn");
  if (expBtn) expBtn.addEventListener("click", () => { state.showAllGrid = true; renderV27Mosaic(stories); });
  const colBtn = $("v41CollapseArchiveBtn");
  if (colBtn) colBtn.addEventListener("click", () => { state.showAllGrid = false; renderV27Mosaic(stories); });
  bindStoryTriggers(wrap);
}

function renderV27Mural() {
  const stage = $("v27MuralStage");
  if (!stage) return;
  const d = NUMBERS_DATA[state.activeNumTab] || NUMBERS_DATA.food;
  const kpiText = d.kpiAr ? t(d.kpiAr, d.kpiEn) : d.kpi;
  const srcLinkHtml = d.sourceUrl
    ? `<a class="v27-mural-link" href="${esc(d.sourceUrl)}" target="_blank" rel="noopener">${esc(t(d.sourceAr, d.sourceEn))} ↗</a>`
    : esc(t(d.sourceAr, d.sourceEn));
  const secHtml = d.secondaryUrl
    ? ` · <a class="v27-mural-link" href="${esc(d.secondaryUrl)}" target="_blank" rel="noopener">${esc(t(d.secondaryLabelAr, d.secondaryLabelEn))} ↗</a>`
    : "";
  stage.innerHTML = `
    <div class="v27-mural-num" dir="ltr">${esc(kpiText)}</div>
    <div class="v27-mural-copy">
      <div class="v27-mural-badge"><i class="vdot g"></i> ${t("موثّق بالمصدر · آخر مراجعة", "Verified · Reviewed")} <span class="num" dir="ltr">${esc(d.verifiedDate || "2026-12-31")}</span></div>
      <h3>${esc(t(d.titleAr, d.titleEn))}</h3>
      <p>${esc(t(d.noteAr, d.noteEn))}</p>
      <div class="v27-mural-src">${srcLinkHtml}${secHtml}</div>
    </div>`;
}

/* ---------- V27 Full-Screen Interactive 12-Sign Crossroads Map ---------- */
function openStreetMap() {
  const ov = $("streetMapOverlay");
  const nodesWrap = $("streetMapNodes");
  const readout = $("streetMapReadout");
  if (!ov || !nodesWrap) return;
  const sigs = SIGNALS.filter((s) => s.id !== "all");
  const allStories = getAllStories();
  nodesWrap.innerHTML = sigs.map((s, i) => {
    const cnt = allStories.filter((st) => st.signal === s.id).length;
    return `
    <button type="button" class="v27-map-node c-${s.color}" data-map-sig="${s.id}" data-idx="${i}">
      <span class="v27-map-icon">${s.svg}</span>
      <span class="v27-map-label">${esc(isEn() ? s.en : s.ar)}</span>
      <span class="num" style="font-size:0.72rem;color:#E9C46A;opacity:0.9;">${cnt} ${isEn() ? "files" : "ملف"}</span>
    </button>
  `;
  }).join("");
  nodesWrap.querySelectorAll(".v27-map-node").forEach((btn) => {
    const s = getSignalObj(btn.dataset.mapSig);
    btn.addEventListener("mouseenter", () => {
      if (readout) readout.innerHTML = `<strong>${esc(isEn() ? s.en : s.ar)}:</strong> ${esc(isEn() ? s.descEn : s.descAr)}`;
    });
    btn.addEventListener("click", () => {
      state.activeSignal = s.id;
      state.activeScope = "all";
      state.searchQuery = "";
      ov.classList.add("hidden");
      renderFrontPage();
      updateContextBar();
      const mosaic = $("street-mosaic");
      if (mosaic) mosaic.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  ov.classList.remove("hidden");
}

function closeStreetMap() {
  const ov = $("streetMapOverlay");
  if (ov) ov.classList.add("hidden");
}

/* ---------- Street Culture & Proven Solutions Band (ZERO Internal Jargon or Percentages!) ---------- */
function renderBalanceBand() {
  const wrap = $("balanceGrid");
  if (!wrap) return;
  const culture = BASE_STORIES.find((s) => s.id === "stadium-tickets");
  const green = BASE_STORIES.find((s) => s.id === "green-coops");
  wrap.innerHTML = `
    <article class="mood-col indigo-top">
      <span class="kicker indigo">${t("تقاطع طرق · ثقافة وكورة", "CROSSROADS · CULTURE & FOOTBALL")}</span>
      <h3 data-open-story="${culture.id}">${esc(t(culture.titleAr, culture.titleEn))}</h3>
      <p>${esc(t(culture.dekAr, culture.dekEn))}</p>
      <blockquote class="mood-quote"><small style="display:block;opacity:.65;font-size:.72rem;">${t("رأي التحرير", "Editorial view")}</small>${esc(t(culture.quoteAr, culture.quoteEn))}</blockquote>
      <button type="button" class="link-action" data-open-story="${culture.id}">${t("اقرأ القصة كاملة ←", "Read Full Story →")}</button>
    </article>
    <article class="mood-col green-top">
      <span class="kicker green">${t("إشارة خضراء · تجارب نجحت", "GREEN LIGHT · WHAT WORKED")}</span>
      <h3 data-open-story="${green.id}">${esc(t(green.titleAr, green.titleEn))}</h3>
      <p>${esc(t(green.dekAr, green.dekEn))}</p>
      <blockquote class="mood-quote"><small style="display:block;opacity:.65;font-size:.72rem;">${t("رأي التحرير", "Editorial view")}</small>${esc(t(green.quoteAr, green.quoteEn))}</blockquote>
      <button type="button" class="link-action" data-open-story="${green.id}">${t("اقرأ التجربة كاملة ←", "Read Full Case Study →")}</button>
    </article>
  `;
  bindStoryTriggers(wrap);
}

/* ---------- Story By The Numbers (RTL-Safe Numeric Ranges + Direct Verified Source Links!) ---------- */
let showAllReels = false;
function renderV30CinemaReels() {
  const grid = $("v30CinemaGrid");
  if (!grid) return;
  const all = getAllStories();
  // V45: Show ONLY our Remotion-built bilingual motion reel (hide all old FFmpeg slideshow reels!)
  const voicedIds = ["national-tv"];
  const ordered = voicedIds.map((id) => all.find((s) => s.id === id)).filter(Boolean);
  const visible = showAllReels ? ordered : ordered.slice(0, 6);
  grid.innerHTML = visible.map((st, i) => {
    const rUrl = st.embedReelUrl || `assets/video/reel_${st.id}.mp4`;
    return `
      <article class="v27-reel">
        <div class="v27-reel-frame">
          <video controls playsinline preload="metadata" poster="${assetUrl(st.image)}" src="${assetUrl(rUrl)}"></video>
          <div class="low-bw-note">${t("[وضع الباقة الخفيفة: الريل متوقف]", "[Lite Mode: Reel paused]")}</div>
        </div>
        <h3>${esc(t(st.titleAr, st.titleEn))}</h3>
        <a class="v27-reel-link" href="/stories/${encodeURIComponent(st.id)}/">${t("افتح الإشارة ←", "Open Signal →")}</a>
      </article>
    `;
  }).join("");
  bindStoryTriggers(grid);
  const toggleBtn = $("toggleAllReelsBtn");
  if (toggleBtn) {
    if (ordered.length <= 6) {
      toggleBtn.style.display = "none";
    } else {
      toggleBtn.style.display = "";
      toggleBtn.textContent = showAllReels
        ? t("عرض أبرز 6 ريلز فقط", "Show Top 6 Reels")
        : t(`اعرض كل الـ ${ordered.length} ريل (${ordered.length - 6}+ ريل إضافي) ↓`, `Show All ${ordered.length} Reels (+${ordered.length - 6}) ↓`);
      toggleBtn.onclick = () => { showAllReels = !showAllReels; renderV30CinemaReels(); };
    }
  }
}

function renderNumbersStage() {
  renderV27Mural();
  renderV30CinemaReels();
  const stage = $("numbersStage");
  if (!stage) return;
  const d = NUMBERS_DATA[state.activeNumTab] || NUMBERS_DATA.food;
  const kpiText = d.kpiAr ? t(d.kpiAr, d.kpiEn) : d.kpi;
  const srcLinkHtml = d.sourceUrl
    ? `<a class="verified-src-link" href="${esc(d.sourceUrl)}" target="_blank" rel="noopener">${esc(t(d.sourceAr, d.sourceEn))} ↗</a>`
    : esc(t(d.sourceAr, d.sourceEn));
  const secLinkHtml = d.secondaryUrl
    ? ` · <a class="verified-src-link" href="${esc(d.secondaryUrl)}" target="_blank" rel="noopener">${esc(t(d.secondaryLabelAr, d.secondaryLabelEn))} ↗</a>`
    : "";
  stage.innerHTML = `
    <div class="radar-kpi-panel">
      <div class="radar-verify-pill">
        <span class="rv-dot" aria-hidden="true"></span>
        <span>${t("موثّق بالمصدر · آخر مراجعة", "Source-Verified · Reviewed")} <span class="num" dir="ltr">${esc(d.verifiedDate || "2026-12-31")}</span></span>
      </div>
      <span class="num-kpi" ${d.kpiAr && !isEn() ? "" : 'dir="ltr"'}>${esc(kpiText)}</span>
      <h3 class="h-milan" style="margin-top:0.3rem;">${esc(t(d.titleAr, d.titleEn))}</h3>
      <p style="margin:0;font-size:0.96rem;color:var(--ink-soft);line-height:1.82;">${esc(t(d.noteAr, d.noteEn))}</p>
      <p class="source-citation-line">${srcLinkHtml}${secLinkHtml}</p>
    </div>
    <div class="num-bars">
      ${d.bars.map((b) => {
        const valText = b.valAr ? t(b.valAr, b.valEn) : b.val;
        return `
        <div class="nbar-row">
          <div class="nbar-label">
            <span>${esc(t(b.labelAr, b.labelEn))}</span>
            <span class="num" ${b.valAr && !isEn() ? "" : 'dir="ltr"'}>${esc(valText)}</span>
          </div>
          <div class="nbar-track"><div class="nbar-fill ${b.cls}" style="width:${b.pct}%;"></div></div>
        </div>
      `;
      }).join("")}
    </div>
  `;
}

/* ---------- Follow Living Dossiers ---------- */
function toggleFollow(id) {
  const idx = state.followed.indexOf(id);
  if (idx >= 0) {
    state.followed.splice(idx, 1);
    showToast(t("تمت إزالة الملف من قائمة المتابعة.", "Removed dossier from Saved list."));
  } else {
    state.followed.push(id);
    showToast(t("تمت إضافة الملف إلى «ملفات تتابعها».", "Saved dossier to your Following list."));
  }
  localStorage.setItem("ishara_followed", JSON.stringify(state.followed));
  updateFollowedUI();
  renderFrontPage();
  updateReaderFollowBtn();
}

function updateFollowedUI() {
  const c = $("followedCount");
  if (c) c.textContent = String(state.followed.length);
}

function updateReaderFollowBtn() {
  const btn = $("readerFollowBtn");
  if (!btn || !state.activeStoryId) return;
  const isF = state.followed.includes(state.activeStoryId);
  btn.classList.toggle("following", isF);
  btn.textContent = isF ? t("✓ تتابع الملف", "✓ Following") : t("+ تابع الملف", "+ Follow");
}

/* ---------- Full Magazine Reader Modal (Audio + Scrollytelling + Autopsy + Layer-2 Data) ---------- */
function openStory(id) {
  const st = getAllStories().find((s) => s.id === id);
  if (!st) return;
  stopSpeech();
  state.activeStoryId = id;
  state.activeStep = 0;

  const sig = getSignalObj(st.signal);
  const badge = $("readerBadge");
  badge.className = `kicker ${sig.color}`;
  badge.textContent = isEn() ? sig.en : sig.ar;
  updateReaderFollowBtn();
  const waBtn = $("waStoryShare");
  if (waBtn) {
    const shareUrl = `${location.origin}/stories/${st.id}/`;
    const shareTxt = `${t(st.titleAr, st.titleEn)} — إشارة | ISHARA\n${shareUrl}`;
    waBtn.href = `https://wa.me/?text=${encodeURIComponent(shareTxt)}`;
  }

  const bodyParagraphs = isEn() ? st.bodyEn : st.bodyAr;

  const scrollyHtml = st.hasScrolly ? `
    <section class="scrolly-box">
      <span class="kicker amber">${t("قراءة تفاعلية · مرّر للأسفل لتتغيّر البيانات", "INTERACTIVE SCROLLYTELLING · SCROLL TO EXPLORE")}</span>
      <h3 class="h-milan" style="margin-top:0.5rem;">${t("كيف يبتلع الانكماش الخفي وتضخم الأساسيات راتب الشهر؟", "How Shrinkflation & Essential Costs Drain a Monthly Paycheck")}</h3>
      <div class="scrolly-grid">
        <div class="step-list" id="scrollySteps">
          <button type="button" class="step-card active" data-step="0">
            <strong>${t("1. وهم السعر الثابت", "1. The Sticker-Price Illusion")}</strong>
            <span>${t("تقليص وزن العبوة 20% مع ثبات السعر يرفع السعر الحقيقي للوحدة فورًا بمقدار 25%.", "Shrinking a package by 20% at the same sticker price immediately raises real unit cost by 25%.")}</span>
          </button>
          <button type="button" class="step-card" data-step="1">
            <strong>${t("2. فجوة الأجر مقابل السلة", "2. Wage vs. Basket Gap")}</strong>
            <span>${t("مقارنة نمو سلة الغذاء والطاقة مقابل ثبات متوسط الأجر النقدي للغالبية.", "Comparing essential basket growth against flat nominal take-home wages.")}</span>
          </button>
          <button type="button" class="step-card" data-step="2">
            <strong>${t("3. محاكي ميزانية البيت", "3. Household Budget Calculator")}</strong>
            <span>${t("حرّك مؤشر الدخل الشهري لترى كيف تتوزع البنود الأساسية تلقائيًا وفق نسب مسح CAPMAS.", "Move the monthly income slider to see how essential costs absorb the budget.")}</span>
          </button>
        </div>
        <div class="visual-stage" id="scrollyVisualStage"></div>
      </div>
    </section>
  ` : "";

  const reelUrl = st.embedReelUrl || `assets/video/reel_${st.id}.mp4`;
  const embedVideoHtml = `
    <section class="crossmedia-video-band">
      <video data-reel-id="${esc(st.embedReelId || "reel_" + st.id)}" controls playsinline preload="metadata" poster="${assetUrl(st.image)}" src="${assetUrl(reelUrl)}"></video>
      <div>
        <span class="kicker red-light">${t("ريل هذا التحقيق · ع الماشي", "DOSSIER REEL · ON THE MOVE")}</span>
        <h3 class="h-milan" style="color:#F7F5EF;margin-top:0.35rem;">${esc(t(st.titleAr, st.titleEn))}</h3>
        <p style="margin:0;color:#C9C5BB;font-size:0.92rem;line-height:1.7;">${esc(t("شاهد الريل المصاحب لهذا الملف بالعربي والإنجليزي وبفيديو الشارع الحيّ.", "Watch the bilingual street-video Reel for this dossier."))}</p>
      </div>
    </section>
  `;

  const autopsyHtml = st.autopsy ? `
    <section class="autopsy-box">
      <span class="kicker red">${t("تشريح الوثيقة التفاعلي", "INTERACTIVE DOCUMENT AUTOPSY")}</span>
      <h3 class="h-milan" style="margin-top:0.5rem;">${esc(t(st.autopsy.titleAr, st.autopsy.titleEn))}</h3>
      <div class="autopsy-grid">
        <div class="doc-excerpt-sheet" id="autopsyExcerpt">${isEn() ? st.autopsy.excerptEn : st.autopsy.excerptAr}</div>
        <div class="margin-note" id="autopsyNote">
          <h4>${esc(t(st.autopsy.notes[0].titleAr, st.autopsy.notes[0].titleEn))}</h4>
          <p>${esc(t(st.autopsy.notes[0].textAr, st.autopsy.notes[0].textEn))}</p>
        </div>
      </div>
    </section>
  ` : "";

  const baHtml = st.beforeAfter ? `
    <section class="ba-box">
      <span class="kicker red">${t("مقارنة تفاعلية · قبل / بعد", "INTERACTIVE BEFORE / AFTER")}</span>
      <h3 class="h-milan" style="margin-top:0.5rem;">${esc(t(st.beforeAfter.titleAr, st.beforeAfter.titleEn))}</h3>
      <div class="ba-stage">
        <div class="ba-panel ba-after">
          <span class="ba-tag">${esc(t(st.beforeAfter.afterTagAr, st.beforeAfter.afterTagEn))}</span>
          <span class="ba-big" dir="ltr">${esc(st.beforeAfter.afterBig)}</span>
          <p style="margin:0;font-size:0.86rem;opacity:0.9;">${esc(t(st.beforeAfter.afterDescAr, st.beforeAfter.afterDescEn))}</p>
        </div>
        <div class="ba-panel ba-before" id="baBeforePanel">
          <span class="ba-tag">${esc(t(st.beforeAfter.beforeTagAr, st.beforeAfter.beforeTagEn))}</span>
          <span class="ba-big" dir="ltr">${esc(st.beforeAfter.beforeBig)}</span>
          <p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">${esc(t(st.beforeAfter.beforeDescAr, st.beforeAfter.beforeDescEn))}</p>
        </div>
      </div>
      <input type="range" id="baRange" class="ba-range" min="10" max="90" value="50" aria-label="${t("شريط المقارنة قبل وبعد", "Before and after comparison slider")}" />
    </section>
  ` : "";

  const timelineHtml = st.timeline ? `
    <section class="street-timeline">
      <span class="kicker amber">${t("الخط الزمني بالمحطات", "STREET-SIGN TIMELINE")}</span>
      <ul class="timeline-list">
        ${st.timeline.map((item) => `
          <li class="timeline-item">
            <span class="timeline-year" dir="ltr">${esc(item.year)}</span>
            <p>${esc(t(item.ar, item.en))}</p>
          </li>
        `).join("")}
      </ul>
    </section>
  ` : "";

  const formatDropCap = (text) => {
    if (isEn()) return esc(text);
    const nonJoiners = new Set(["أ", "إ", "ا", "آ", "د", "ذ", "ر", "ز", "و", "ؤ"]);
    if (nonJoiners.has(text[0])) {
      return `<span class="ar-mag-initial">${esc(text[0])}</span>${esc(text.slice(1))}`;
    }
    const sp = text.indexOf(" ");
    if (sp > 0 && sp <= 6) {
      return `<span class="ar-mag-initial">${esc(text.slice(0, sp))}</span> ${esc(text.slice(sp + 1))}`;
    }
    return esc(text);
  };

  const reader = $("readerContent");
  reader.className = `reader-article mood-${sig.color || "red"}`;
  reader.style.fontSize = `${state.fontScale}rem`;
  const chapters = [];
  let quoteInserted = false;
  let paraCount = 0;
  const totalParas = bodyParagraphs.filter((x) => !x.startsWith("## ")).length;
  const quoteAfterPara = Math.max(2, Math.floor(totalParas / 2));

  const renderedBody = bodyParagraphs.map((p, idx) => {
    if (p.startsWith("## ")) {
      const chIdx = chapters.length + 1;
      const chId = `ch-${st.id}-${chIdx}`;
      const chTitle = p.slice(3);
      chapters.push({ id: chId, num: String(chIdx).padStart(2, "0"), title: chTitle });
      return `<h2 class="reader-chapter-h2" id="${chId}"><span class="ch-num">${String(chIdx).padStart(2, "0")}</span>${esc(chTitle)}</h2>`;
    }
    paraCount++;
    const pHtml = idx === 0
      ? `<p class="drop-cap">${formatDropCap(p)}</p>`
      : `<p>${esc(p)}</p>`;
    if (!quoteInserted && paraCount === quoteAfterPara) {
      quoteInserted = true;
      const qTxt = t(st.quoteAr, st.quoteEn);
      const qUrl = `https://ishara.media/stories/${st.id}/`;
      const qWa = `https://wa.me/?text=${encodeURIComponent(qTxt + "\n— رأي تحرير إشارة\n" + qUrl)}`;
      const qX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(qTxt + " — رأي تحرير إشارة")}&url=${encodeURIComponent(qUrl)}`;
      return pHtml + `<blockquote class="magazine-ribbon-quote">
        <div><small style="display:block;opacity:.65;font-size:.72rem;">${t("رأي التحرير", "Editorial view")}</small>${esc(qTxt)}</div>
        <div class="quote-share-bar">
          <a class="quote-share-btn wa" href="${qWa}" target="_blank" rel="noopener">${t("شارك على واتساب ↗", "Share WhatsApp ↗")}</a>
          <a class="quote-share-btn" href="${qX}" target="_blank" rel="noopener">${t("شارك على X ↗", "Share on X ↗")}</a>
          <button type="button" class="quote-share-btn" onclick="navigator.clipboard&&navigator.clipboard.writeText(${JSON.stringify(qTxt + ' — ' + qUrl)});this.textContent='${t("تم النسخ ✓", "Copied ✓")}'">${t("نسخ السطر", "Copy Line")}</button>
        </div>
      </blockquote>`;
    }
    return pHtml;
  }).join("");

  const chapterTocHtml = chapters.length >= 2 ? `
    <nav class="reader-toc" aria-label="${t("فهرس فصول التحقيق", "Investigation Chapters")}">
      <div class="reader-toc-head">${t("محطات هذا التحقيق", "CHAPTER STOPS")}</div>
      <div class="reader-toc-list">
        ${chapters.map((c) => `<a href="#${c.id}" class="toc-chip"><span>${c.num}</span>${esc(c.title)}</a>`).join("")}
      </div>
    </nav>` : "";

  const summaryAudioHtml = st.summaryAudioUrl ? `
    <div class="inline-audio-quote" id="summaryAudioBox">
      <button type="button" class="play-btn" id="audioPlayBtn" aria-label="${t("استمع للملخص", "Listen to summary")}">▶</button>
      <div class="wave-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <div style="flex:1;min-width:180px;">
        <div style="font-size:0.82rem;font-weight:700;color:var(--sig-green);margin-bottom:0.2rem;">${t("استمع للملخص", "Listen to Summary")}</div>
        <div style="font-size:0.88rem;color:var(--ink-soft);margin-bottom:0.5rem;">${esc(t("خلاصة صوتية مكثّفة لهذا الملف بالصوت والرقم (دقيقة واحدة).", "Concise 1-minute audio briefing of this investigation."))}</div>
        <div class="audio-prog"><div class="audio-prog-fill" id="audioProgFill" style="background:var(--sig-green);"></div></div>
      </div>
      <audio id="summaryAudio" preload="none" src="${assetUrl(st.summaryAudioUrl)}"></audio>
    </div>
  ` : "";

  const marginNoteHtml = `
    <aside class="editor-margin-note">
      <span class="emn-tag">${t("هامش المحرر · من كواليس التغطية", "EDITOR'S MARGIN NOTE")}</span>
      <p>${esc(t(
        st.id === "shrinkflation"
          ? "ملحوظة من غرفة التحرير: قارن سعر الكيلو أو اللتر، لا سعر العبوة."
          : st.id === "national-tv"
          ? "ملحوظة من غرفة التحرير: الأرشيف الدرامي والموسيقي داخل ماسبيرو ثروة عامة لا تُقدّر بثمن — المشكلة ليست في وجود الإعلام العام بل في غياب الشفافية والمحاسبة."
          : "ملحوظة من غرفة التحرير: كل تفصيلة في هذا الملف قابلة للتحديث المستمر بمشاركات القراء والشهود عبر قناة «ابعتلنا إشارة».",
        st.id === "shrinkflation"
          ? "Newsroom note: compare the price per kilo or litre, not the price of the pack."
          : "Newsroom note: This is a living dossier—readers and witnesses can submit updates safely via 'Send a Tip'."
      ))}</p>
    </aside>`;

  const docClippings = {
    shrinkflation: {
      headAr: "ملخص التحرير لأرقام CAPMAS HIECS 2023/2024",
      headEn: "NEWSROOM SUMMARY · CAPMAS HIECS 2023/2024",
      textAr: "يستحوذ بند الطعام والشراب على <mark>40.2%</mark> من إجمالي إنفاق الأسرة المصرية بالمتوسط، وترتفع النسبة إلى <mark>49.8%</mark> لدى أقل 10% من الأفراد إنفاقًا مقابل <mark>31.6%</mark> فقط لدى الشريحة الأعلى إنفاقًا، بينما تلتهم بنود الغذاء والسكن والصحة مجتمعة <mark>69.7%</mark> من الإنفاق.",
      textEn: "Food & beverages absorb <mark>40.2%</mark> of average Egyptian household spending, climbing to <mark>49.8%</mark> for the lowest-spending 10% versus <mark>31.6%</mark> for the top tier—with food, housing & health combined reaching <mark>69.7%</mark>."
    },
    "national-tv": {
      headAr: "ملخص التحرير لبيانات التسوية · الهيئة الوطنية للإعلام وبنك الاستثمار القومي",
      headEn: "NEWSROOM SUMMARY · NMA & NATIONAL INVESTMENT BANK",
      textAr: "قيمة تسوية مديونيات الهيئة الوطنية للإعلام (ماسبيرو) مع بنك الاستثمار القومي <mark>88.3 مليار جنيه</mark>، سُدِّدت بمبادلة <mark>أصول من أراضٍ ومبانٍ</mark>، بعد إعفاء 51.4 مليار من الفوائد والغرامات.",
      textEn: "Maspero's settlement with the National Investment Bank is worth <mark>EGP 88.3 billion</mark>, paid through a <mark>land-and-buildings asset swap</mark> after EGP 51.4 billion in interest and penalties was waived."
    },
    "delivery-riders": {
      headAr: "ملخص التحرير لتقرير · Fairwork Egypt (أكسفورد / AUC 2022–2023)",
      headEn: "NEWSROOM SUMMARY · FAIRWORK EGYPT (OXFORD / AUC 2022–2023)",
      textAr: "على معايير العمل العادل الخمسة حصلت <mark>«طلبات» على 4 من 10</mark> و<mark>«المنيوز» على 1 من 10</mark>. والمنصات تتعامل مع السائقين غالبًا كـ<mark>متعاقدين مستقلين</mark>.",
      textEn: "Across five fair-work principles, <mark>Talabat scored 4 out of 10</mark> and <mark>Elmenus 1 out of 10</mark>. Platforms mostly treat riders as <mark>independent contractors</mark>."
    }
  };
  const dc = docClippings[st.id];
  const docClippingHtml = dc ? `
    <div class="doc-clipping">
      <div class="doc-clipping-head">
        <span>${t(dc.headAr, dc.headEn)}</span>
      </div>
      <p style="margin:0;font-size:0.92rem;line-height:1.78;">${t(dc.textAr, dc.textEn)}</p>
      ${st.id === "shrinkflation" ? `
        <table class="doc-table">
          <thead><tr><th>${t("الشريحة / البند (CAPMAS 2023/24)", "Bracket / Category (CAPMAS 2023/24)")}</th><th dir="ltr">%</th></tr></thead>
          <tbody>
            <tr><td>${t("حصة الغذاء لدى الشريحة الأقل إنفاقًا (أدنى 10%)", "Food share — lowest-spending 10%")}</td><td class="num" dir="ltr"><mark>49.8%</mark></td></tr>
            <tr><td>${t("المتوسط الوطني للغذاء والشراب", "National average — Food & Beverage")}</td><td class="num" dir="ltr"><mark>40.2%</mark></td></tr>
            <tr><td>${t("حصة الغذاء لدى الشريحة الأعلى إنفاقًا", "Food share — Highest-spending tier")}</td><td class="num" dir="ltr">31.6%</td></tr>
            <tr><td>${t("إجمالي الأساسيات (غذاء + سكن + صحة)", "Combined essentials (Food + Housing + Health)")}</td><td class="num" dir="ltr"><mark>69.7%</mark></td></tr>
          </tbody>
        </table>` : ""}
    </div>` : "";

  const wireBannerHtml = st.datelineAr ? `
    <div class="wire-banner">
      <span>${t("مكتب إشارة الأممي · ملف عابر للحدود", "ISHARA GLOBAL WIRE · CROSS-BORDER DOSSIER")}</span>
      <span class="wire-cities">${esc(t(st.datelineAr, st.datelineEn))}</span>
    </div>` : "";

  const relatedStories = getAllStories().filter((x) => x.id !== st.id).slice(0, 3);
  const briefHtml = `
    <section class="v32-brief-box">
      <div class="v32-brief-head"><span class="vdot r"></span><span class="vdot a"></span><span class="vdot g"></span> ${t("ملخص الإشارة في 30 ثانية", "30-SECOND STREET BRIEF")}</div>
      <ul class="v32-brief-list">
        <li><i class="r"></i><span><strong>${t("ما الذي يحدث؟", "The Issue:")}</strong> ${esc(t(st.dekAr, st.dekEn))}</span></li>
        <li><i class="a"></i><span><strong>${t("كيف وثّقناه؟", "The Evidence:")}</strong> ${esc(t(st.methodAr, st.methodEn))}</span></li>
        <li><i class="g"></i><span><strong>${t("جوهر الإشارة:", "Key Takeaway:")}</strong> ${esc(t(st.quoteAr, st.quoteEn))}</span></li>
      </ul>
    </section>`;

  const compassRailHtml = `
    <aside class="v32-rail">
      ${chapters.length ? `
      <div class="v32-rail-card">
        <div class="v32-rail-title">${t("بوصلة فصول التحقيق", "CHAPTER COMPASS")}</div>
        <ul class="v32-compass-list">
          ${chapters.map((c) => `<li><a href="#${c.id}" class="v32-compass-link"><span class="v32-compass-num">${c.num}</span><span>${esc(c.title)}</span></a></li>`).join("")}
        </ul>
      </div>` : ""}
      ${marginNoteHtml}
      <div class="v32-rail-card">
        <div class="v32-rail-title">${t("تفاعل وشارك", "SHARE & VERIFY")}</div>
        <div style="display:flex;flex-direction:column;gap:0.45rem;">
          <a class="tool-btn" href="https://wa.me/?text=${encodeURIComponent(t(st.titleAr, st.titleEn) + ' — إشارة\nhttps://ishara.media/stories/' + st.id + '/')}" target="_blank" rel="noopener">${t("شارك التحقيق على واتساب ↗", "Share on WhatsApp ↗")}</a>
          <a class="tool-btn" href="/stories/${esc(st.id)}/" target="_blank" rel="noopener">${t("افتح الرابط المستقل ↗", "Open Permalink ↗")}</a>
        </div>
      </div>
    </aside>`;

  const nextStopsHtml = `
    <section class="v32-next-band">
      <h3 class="v32-next-head">${t("المحطة التالية في شارع إشارة", "NEXT STOPS ON ISHARA STREET")}</h3>
      <div class="v32-next-grid">
        ${relatedStories.map((r) => `
          <div class="v32-next-card" data-open-story="${esc(r.id)}">
            <img src="${assetUrl(r.image)}" alt="${esc(t(r.titleAr, r.titleEn))}" loading="lazy" />
            <div class="v32-next-body">
              <span>${esc(t(r.domainAr, r.domainEn))}</span>
              <strong>${esc(t(r.titleAr, r.titleEn))}</strong>
            </div>
          </div>
        `).join("")}
      </div>
    </section>`;

  reader.innerHTML = `
    <div class="v32-read-bar">
      <span>${esc(isEn() ? sig.en : sig.ar)}</span>
      <div class="v32-read-track"><div class="v32-read-fill" id="v32ReadFill"></div></div>
      <span class="v32-read-eta" id="v32ReadEta">${esc(t(st.readAr, st.readEn))}</span>
    </div>
    <header class="v31-article-hero">
      <img class="v31-article-hero-bg" src="${assetUrl(st.image)}" alt="${esc(t(st.titleAr, st.titleEn))}" />
      <div class="v31-article-hero-scrim" aria-hidden="true"></div>
      <div class="v31-article-hero-inner">
        <div class="v28-street-plaque"><i></i><span>${esc(isEn() ? sig.en : sig.ar)} · ${esc(t(st.domainAr, st.domainEn))}</span></div>
        <h1>${esc(t(st.titleAr, st.titleEn))}</h1>
        <p class="v31-hero-dek">${esc(t(st.dekAr, st.dekEn))}</p>
        <div class="v31-hero-meta">
          <span>${t("كتب:", "By")} <strong>${t("محمود هاشم · غرفة تحرير إشارة", "Mahmoud Hashem · ISHARA Newsroom")}</strong></span> ·
          <span>${esc(t(st.datelineAr || "القاهرة ↔ العالم", st.datelineEn || "CAIRO ↔ GLOBAL"))}</span> ·
          <span>${esc(t(st.dateAr, st.dateEn))}</span> ·
          <span>${esc(t(st.readAr, st.readEn))}</span>
        </div>
        <div class="v31-hero-credit">${esc(t(st.creditAr || "أرشيف إشارة", st.creditEn || "ISHARA Archive"))}</div>
      </div>
    </header>
    <div class="v31-road-crossing" aria-hidden="true"></div>

    <div class="v31-paper-col">
      <div class="v32-spread">
        <div class="v32-main-col">
          ${briefHtml}
          ${summaryAudioHtml}
          ${renderedBody}
          ${docClippingHtml}
          ${baHtml}
          ${scrollyHtml}
          ${embedVideoHtml}
          ${timelineHtml}
          ${autopsyHtml}

          <details class="layer2-drawer" open>
            <summary>${t("وراء الإشارة · المنهجية والمصادر", "Behind the Signal · Methodology & Sources")}</summary>
            <div class="layer2-inner">
              <p style="margin-top:0;"><strong>${t("كيف وصلنا لهذه الإشارة؟", "How We Traced This Signal:")}</strong> ${esc(t(st.methodAr, st.methodEn))}</p>
              ${st.sources && st.sources.length ? `
                <div style="margin-top:0.85rem;">
                <strong>${t("قائمة المصادر والمراجع:", "Primary Sources & References:")}</strong>
                <ol class="sources-list">
                  ${st.sources.map((src) => `
                    <li>
                      ${esc(t(src.ar, src.en))}
                      ${src.url ? ` — <a href="${esc(src.url)}" target="_blank" rel="noopener">${t("رابط المصدر ↗", "Source Link ↗")}</a>` : ""}
                    </li>
                  `).join("")}
                </ol>
              </div>
            ` : ""}
          </div>
        </details>
        </div>
        ${compassRailHtml}
      </div>
      ${nextStopsHtml}
    </div>
  `;
  bindStoryTriggers(reader);
  // Live Article Reading Progress & Chapter Compass Sync
  reader.onscroll = () => {
    const h = reader.scrollHeight - reader.clientHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (reader.scrollTop / h) * 100)) : 0;
    const rf = $("v32ReadFill");
    if (rf) rf.style.width = `${pct}%`;
    const eta = $("v32ReadEta");
    if (eta) {
      const mins = Math.max(1, Math.round(14 * (1 - pct / 100)));
      eta.textContent = pct > 95 ? t("اكتملت القراءة ✓", "Finished ✓") : t(`باقي ${mins} د · ${Math.round(pct)}%`, `${mins}m left · ${Math.round(pct)}%`);
    }
  };
  // V32 Highlight-to-Share Text Selection Popover
  reader.onmouseup = () => {
    const old = document.getElementById("v32SelectPop");
    if (old) old.remove();
    const sel = window.getSelection();
    const txt = sel ? sel.toString().trim() : "";
    if (txt.length < 18 || txt.length > 260) return;
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    const pop = document.createElement("div");
    pop.id = "v32SelectPop";
    pop.className = "v32-select-pop";
    pop.style.left = `${Math.max(120, Math.min(window.innerWidth - 120, rect.left + rect.width / 2))}px`;
    pop.style.top = `${Math.max(84, rect.top - 10)}px`;
    const url = `https://ishara.media/stories/${st.id}/`;
    pop.innerHTML = `
      <a href="https://wa.me/?text=${encodeURIComponent('«' + txt + '»\n— إشارة | الشارع لنا\n' + url)}" target="_blank" rel="noopener">${t("واتساب", "WhatsApp")}</a>
      <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent('«' + txt + '» — إشارة')}&url=${encodeURIComponent(url)}" target="_blank" rel="noopener">X</a>
      <button type="button" id="v32CopySel">${t("نسخ", "Copy")}</button>
    `;
    document.body.appendChild(pop);
    pop.querySelector("#v32CopySel").onclick = () => {
      navigator.clipboard && navigator.clipboard.writeText(`«${txt}» — ${url}`);
      pop.remove();
      showToast(t("تم نسخ الاقتباس ✓", "Quote copied ✓"));
    };
  };

  $("readerModal").classList.remove("hidden");
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  const sheet = $("readerModal").querySelector(".reader-sheet");
  if (sheet) sheet.scrollTop = 0;
  attachReelSubtitles();

  // Bind single unified green-waveform Summary Audio (#summaryAudio)
  const sumAudio = $("summaryAudio");
  const sumBtn = $("audioPlayBtn");
  const sumBox = $("summaryAudioBox");
  if (sumAudio && sumBtn) {
    sumBtn.addEventListener("click", () => {
      if (sumAudio.paused) {
        sumAudio.play().then(() => {
          sumBtn.textContent = "❚❚";
          if (sumBox) sumBox.classList.add("playing");
        }).catch(() => {});
      } else {
        sumAudio.pause();
        sumBtn.textContent = "▶";
        if (sumBox) sumBox.classList.remove("playing");
      }
    });
    sumAudio.addEventListener("timeupdate", () => {
      if (sumAudio.duration && $("audioProgFill")) {
        $("audioProgFill").style.width = `${(sumAudio.currentTime / sumAudio.duration) * 100}%`;
      }
    });
    sumAudio.addEventListener("ended", () => {
      sumBtn.textContent = "▶";
      if (sumBox) sumBox.classList.remove("playing");
    });
  }

  // Bind Before / After Slider
  const baRange = $("baRange");
  const baBefore = $("baBeforePanel");
  if (baRange && baBefore) {
    const syncBa = (val) => {
      const pct = 100 - Number(val);
      baBefore.style.clipPath = isEn() ? `inset(0 ${pct}% 0 0)` : `inset(0 0 0 ${pct}%)`;
    };
    syncBa(baRange.value);
    baRange.addEventListener("input", (e) => syncBa(e.target.value));
  }

  // Bind TRUE Scroll-Driven Scrollytelling (IntersectionObserver + Click)
  if (st.hasScrolly) {
    const activateStep = (stepIdx) => {
      if (state.activeStep === stepIdx && $("scrollyVisualStage")?.children.length) return;
      document.querySelectorAll("#scrollySteps .step-card").forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.step) === stepIdx);
      });
      state.activeStep = stepIdx;
      renderScrollyStep(stepIdx);
    };
    document.querySelectorAll("#scrollySteps .step-card").forEach((btn) => {
      btn.addEventListener("click", () => activateStep(Number(btn.dataset.step)));
    });
    renderScrollyStep(0);
    if ("IntersectionObserver" in window) {
      const scObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) activateStep(Number(en.target.dataset.step));
        });
      }, { root: $("readerModal").querySelector(".reader-sheet"), rootMargin: "-28% 0px -42% 0px", threshold: 0.25 });
      document.querySelectorAll("#scrollySteps .step-card").forEach((el) => scObserver.observe(el));
    }
  }

  // Bind Document Autopsy
  if (st.autopsy) {
    document.querySelectorAll("#autopsyExcerpt .hl-span").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#autopsyExcerpt .hl-span").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const note = st.autopsy.notes[Number(btn.dataset.note)] || st.autopsy.notes[0];
        $("autopsyNote").innerHTML = `
          <h4>${esc(t(note.titleAr, note.titleEn))}</h4>
          <p>${esc(t(note.textAr, note.textEn))}</p>
        `;
      });
    });
  }

  // Note: Full CSV/JSON open data exports remain available in the footer "المصادر والأرقام" modal
}

function renderScrollyStep(step) {
  const stage = $("scrollyVisualStage");
  if (!stage) return;
  if (state.scrollyChart) {
    state.scrollyChart.destroy();
    state.scrollyChart = null;
  }

  if (step === 2) {
    stage.innerHTML = `
      <div style="font-weight:700;font-size:0.9rem;margin-bottom:0.5rem;">${t("محاكي ميزانية الأسرة الشهرية (نموذج استرشادي بالجنيه)", "Monthly Household Budget Simulator (Illustrative Model)")}</div>
      <label style="display:flex;justify-content:space-between;font-size:0.86rem;margin-bottom:0.4rem;">
        <span>${t("الدخل الشهري الافتراضي:", "Simulated Monthly Income:")}</span>
        <strong class="num" dir="ltr" id="simIncVal">10,000 EGP</strong>
      </label>
      <input type="range" id="simIncRange" min="5000" max="25000" step="500" value="10000" style="width:100%;margin-bottom:0.9rem;" />
      <div id="simReceipt"></div>
    `;
    const renderSim = (inc) => {
      $("simIncVal").textContent = `${inc.toLocaleString("en-US")} EGP`;
      const food = Math.round(inc * 0.52);
      const housing = Math.round(inc * 0.24);
      const transit = Math.round(inc * 0.14);
      const rest = Math.max(0, inc - food - housing - transit);
      $("simReceipt").innerHTML = `
        <div class="receipt-line"><span>${t("الغذاء والاحتياجات اليومية (~52%)", "Food & Groceries (~52%)")}</span><span class="num" dir="ltr">${food.toLocaleString("en-US")} EGP</span></div>
        <div class="receipt-line"><span>${t("السكن والكهرباء والمياه (~24%)", "Rent & Utilities (~24%)")}</span><span class="num" dir="ltr">${housing.toLocaleString("en-US")} EGP</span></div>
        <div class="receipt-line"><span>${t("المواصلات والاتصالات (~14%)", "Transit & Comms (~14%)")}</span><span class="num" dir="ltr">${transit.toLocaleString("en-US")} EGP</span></div>
        <div class="receipt-total"><span>${t("المتبقي للصحة والتعليم والترفيه (10%)", "Remaining for Health, Study & Leisure (10%)")}</span><span class="num" dir="ltr" style="color:var(--sig-red-text);">${rest.toLocaleString("en-US")} EGP</span></div>
      `;
    };
    renderSim(10000);
    $("simIncRange").addEventListener("input", (e) => renderSim(Number(e.target.value)));
    return;
  }

  stage.innerHTML = `<div class="chart-wrap"><canvas id="scrollyCanvas"></canvas></div>`;
  const ctx = $("scrollyCanvas");
  if (!ctx || typeof Chart === "undefined") return;

  const isDark = state.theme === "obsidian";
  const tickColor = isDark ? "#C5C1B7" : "#4F4E48";
  const gridColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(20,20,19,0.1)";

  const cfg = step === 0 ? {
    type: "bar",
    data: {
      labels: isEn() ? ["500g Pack (Old)", "400g Pack (Same Price)"] : ["عبوة 500 جم (سابقًا)", "عبوة 400 جم (نفس السعر)"],
      datasets: [{
        label: isEn() ? "Effective Price Index per Kg" : "مؤشر السعر الفعلي لكل كجم",
        data: [100, 125],
        backgroundColor: ["#4F4E48", "#C82828"]
      }]
    }
  } : {
    type: "line",
    data: {
      labels: ["Y1", "Y2", "Y3", "Y4"],
      datasets: [
        { label: isEn() ? "Essential Basket Index" : "مؤشر السلة الأساسية", data: [100, 132, 174, 210], borderColor: "#C82828", backgroundColor: "rgba(200,40,40,0.15)", fill: true, tension: 0.3 },
        { label: isEn() ? "Nominal Wage Index" : "مؤشر الأجر النقدي", data: [100, 112, 124, 136], borderColor: "#1E7E34", backgroundColor: "transparent", tension: 0.3 }
      ]
    }
  };

  state.scrollyChart = new Chart(ctx, {
    type: cfg.type,
    data: cfg.data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: tickColor } } },
      scales: {
        x: { ticks: { color: tickColor }, grid: { color: gridColor } },
        y: { beginAtZero: true, ticks: { color: tickColor }, grid: { color: gridColor } }
      }
    }
  });
}

/* ---------- Built-In Audio Narration (Web Speech API) ---------- */
function toggleSpeech(st) {
  if (state.speaking) {
    stopSpeech();
    return;
  }
  if (!("speechSynthesis" in window)) {
    showToast(t("المتصفح لا يدعم القراءة الصوتية المباشرة.", "Speech synthesis not supported in this browser."));
    return;
  }
  const text = [t(st.titleAr, st.titleEn), t(st.dekAr, st.dekEn), ...(isEn() ? st.bodyEn : st.bodyAr)].join(". ");
  const u = new SpeechSynthesisUtterance(text);
  u.lang = isEn() ? "en-US" : "ar-EG";
  u.rate = 0.98;
  state.speaking = true;
  if ($("audioPlayBtn")) $("audioPlayBtn").textContent = "❚❚";
  if ($("audioStatus")) $("audioStatus").textContent = t("جاري القراءة الصوتية...", "Playing audio narration...");

  let prog = 0;
  state.speechTimer = setInterval(() => {
    prog = Math.min(96, prog + 2);
    if ($("audioProgFill")) $("audioProgFill").style.width = `${prog}%`;
  }, 500);

  u.onend = () => {
    stopSpeech();
    if ($("audioProgFill")) $("audioProgFill").style.width = "100%";
  };
  u.onerror = () => stopSpeech();
  window.speechSynthesis.speak(u);
}

function stopSpeech() {
  state.speaking = false;
  clearInterval(state.speechTimer);
  const sumEl = $("summaryAudio");
  if (sumEl && !sumEl.paused) sumEl.pause();
  const audioEl = $("inlineQuoteAudio");
  if (audioEl && !audioEl.paused) audioEl.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if ($("audioPlayBtn")) $("audioPlayBtn").textContent = "▶";
}

/* ---------- Bilingual Art-Directed 1080x1350 Story Card Generator (ALWAYS AR + EN!) ---------- */
function openStoryCardModal(quoteAr, badgeText, quoteEn) {
  state.cardQuoteAr = quoteAr;
  state.cardQuoteEn = quoteEn || "The market shields those who set prices and crushes those who sell their time.";
  state.cardBadge = badgeText || "إشارة | ISHARA";
  state.cardDark = state.theme === "obsidian";
  $("cardModal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  drawStoryCard();
}

function drawStoryCard() {
  const canvas = $("storyCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = 1080, H = 1350;
  const bg = state.cardDark ? "#121316" : "#F6F4EE";
  const fg = state.cardDark ? "#F3F1EA" : "#141413";
  const mute = state.cardDark ? "#B5B1A6" : "#4F4E48";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Editorial diagonal street tape accent in top corner
  ctx.fillStyle = "#C82828";
  ctx.fillRect(0, 0, W, 22);
  ctx.fillStyle = "#E9C46A";
  ctx.fillRect(0, H - 22, W, 22);

  // Crisp double print frame
  ctx.strokeStyle = state.cardDark ? "rgba(243,241,234,0.22)" : "rgba(20,20,19,0.22)";
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 62, W - 104, H - 124);

  // Concept C Diamond Traffic-Sign Emblem
  ctx.save();
  ctx.translate(W / 2, 175);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#E9C46A";
  ctx.fillRect(-46, -46, 92, 92);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(-46, -46, 92, 92);
  ctx.restore();
  [["#C82828", 148], ["#F6F4EE", 175], ["#1E7E34", 202]].forEach(([c, y]) => {
    ctx.beginPath();
    ctx.arc(W / 2, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // Signal Kicker
  ctx.fillStyle = "#C82828";
  ctx.font = "700 28px 'Readex Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`●  ${state.cardBadge}  ●`, W / 2, 286);

  // Helper to wrap text cleanly
  const drawWrapped = (text, startY, maxW, lineH, maxLines) => {
    const words = String(text || "").split(" ");
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    let y = startY;
    lines.slice(0, maxLines).forEach((ln) => {
      ctx.fillText(ln, W / 2, y);
      y += lineH;
    });
    return y;
  };

  // Arabic Quote (Primary, Expressive)
  ctx.fillStyle = fg;
  ctx.font = "700 56px 'Palestine', 'Readex Pro', serif";
  const nextY = drawWrapped(state.cardQuoteAr, 400, W - 190, 84, 5);

  // Subtle red divider
  ctx.fillStyle = "#C82828";
  ctx.fillRect(W / 2 - 70, nextY + 12, 140, 4);

  // English Quote (Always Included — Bilingual Card!)
  ctx.fillStyle = mute;
  ctx.font = "italic 600 34px 'Newsreader', Georgia, serif";
  drawWrapped(state.cardQuoteEn, nextY + 78, W - 210, 50, 4);

  // Footer Masthead + Bilingual Slogan
  ctx.fillStyle = mute;
  ctx.fillRect(120, H - 255, W - 240, 2);
  ctx.fillStyle = fg;
  ctx.font = "700 44px 'Milan Display', 'Readex Pro', sans-serif";
  ctx.fillText("إشارة · الشارع لنا", W / 2, H - 175);
  ctx.fillStyle = "#C82828";
  ctx.font = "italic 600 28px 'Newsreader', Georgia, serif";
  ctx.fillText("ISHARA — The Street Is Ours", W / 2, H - 120);
  ctx.fillStyle = mute;
  ctx.font = "600 22px 'IBM Plex Mono', monospace";
  ctx.fillText("ISHARA-MEDIA.PAGES.DEV", W / 2, H - 76);
}

/* ---------- Layer-2 Utility Modals (Atlas / Evidence / Charter / Changelog / Support / Saved / CMS) ---------- */
function openUtilityModal(title, html) {
  $("utilityTitle").textContent = title;
  $("utilityBody").innerHTML = html;
  $("utilityModal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function openAtlasModal() {
  const groups = [
    { key: "structural", ar: "إشارات التحقيق والبيانات والمدينة", en: "Investigative, Data & City Signals" },
    { key: "culture", ar: "إشارات الثقافة والشارع والمرآة العالمية", en: "Street Culture, Cinema, Football & Global Mirror" },
    { key: "green", ar: "إشارة خضراء · بدائل وتجارب نجحت", en: "Green Light · Proven Collective Alternatives" }
  ];
  const intro = `<p class="atlas-intro">${esc(t(
    "كل إشارة هنا هي قسم صحفي مستقل — اضغط على أي إشارة لعرض قصص هذا القسم فورًا:",
    "Every traffic sign below is an editorial section — click any sign to filter and browse its stories:"
  ))}</p>`;
  const html = intro + groups.map((g) => `
    <h3 class="h-milan" style="margin-top:0.5rem;">${esc(t(g.ar, g.en))}</h3>
    <div class="atlas-grid">
      ${SIGNALS.filter((s) => s.group === g.key).map((s) => `
        <button type="button" class="atlas-card" data-atlas-sig="${s.id}" style="width:100%;">
          ${s.svg}
          <div>
            <strong>${esc(t(s.ar, s.en))}</strong>
            <p>${esc(t(s.descAr, s.descEn))}</p>
            <span class="atlas-cta">${esc(t("افتح هذا المسار ←", "Open This Lane →"))}</span>
          </div>
        </button>
      `).join("")}
    </div>
  `).join("");
  openUtilityModal(t("أقسام ودليل الإشارات المرورية الـ 12", "ISHARA 12-Traffic-Sign Sections & Atlas"), html);
  $("utilityBody").querySelectorAll("[data-atlas-sig]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeSignal = btn.dataset.atlasSig;
      closeAllModals();
      renderSignalsBar();
      renderFrontPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function openEvidenceModal() {
  const rows = state.liveEvidence.length ? state.liveEvidence : FALLBACK_EVIDENCE;
  const html = `
    <p style="margin-top:0;color:var(--ink-soft);">${t("طبقة البيانات المفتوحة للباحثين والصحفيين والمانحين (رخصة CC-BY-4.0) — متصلة حيًا بقاعدة Supabase ومستودع GitHub.", "Open data layer for researchers, journalists, and donors (CC-BY-4.0)—live-synced with Supabase and GitHub.")}</p>
    <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:1rem;">
      <button type="button" class="solid-btn" id="evDlAllCsv">${t("تنزيل السجل الكامل CSV", "Download Full CSV")}</button>
      <button type="button" class="tool-btn" id="evDlAllJson">${t("تنزيل السجل الكامل JSON", "Download Full JSON")}</button>
      <a class="tool-btn" style="text-decoration:none;" href="https://github.com/mahmoudhashem89-collab/ishara-open-evidence" target="_blank" rel="noopener">${t("مستودع GitHub المفتوح", "Open GitHub Repo")}</a>
    </div>
    <table class="ev-table">
      <thead>
        <tr>
          <th>${t("الكود", "ID")}</th>
          <th>${t("الملف / البيانات", "Dataset / File")}</th>
          <th>${t("المصدر", "Source")}</th>
          <th>${t("التحديث", "Updated")}</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((r) => `
          <tr>
            <td class="num" dir="ltr"><strong>${esc(r.code || r.evidence_code || "EV")}</strong></td>
            <td>${esc(t(r.title_ar || r.title, r.title_en || r.title_ar || r.title))}</td>
            <td>${esc(r.source_name || r.source || "ISHARA")}</td>
            <td class="num" dir="ltr">${esc((r.updated || r.created_at || "2026-12-26").slice(0, 10))}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
  openUtilityModal(t("مصادرنا وبياناتنا المفتوحة", "Our Open Sources & Data"), html);
  $("evDlAllCsv").addEventListener("click", () => {
    const csv = ["code,title_ar,title_en,source,updated", ...rows.map((r) => `"${r.code || "EV"}","${(r.title_ar || "").replace(/"/g, '""')}","${(r.title_en || "").replace(/"/g, '""')}","${(r.source_name || "").replace(/"/g, '""')}","${(r.updated || "").slice(0, 10)}"`)].join("\n");
    triggerBlobDownload("ishara-open-evidence.csv", csv, "text/csv;charset=utf-8;");
  });
  $("evDlAllJson").addEventListener("click", () => {
    const payload = {
      publisher: "ISHARA | إشارة",
      license: "CC-BY-4.0",
      exported_at_utc: new Date().toISOString(),
      items: rows
    };
    triggerBlobDownload("ishara-open-evidence.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8;");
  });
}

function openCharterModal() {
  const html = `
    <h3 class="h-milan" style="margin-top:0;">${t("إشارة.. الشارع لنا", "ISHARA — The Street Is Ours")}</h3>
    <p>${t("منصة صحفية شعبية مستقلة تلتزم بصحافة المصلحة العامة والعدالة الاجتماعية والاقتصادية، وتقرأ الحياة اليومية عبر الشغل والمدينة والثقافة والبيئة والبدائل الجماعية — بلغة الشارع وتوثيق الباحثين.", "An independent public-interest journalism platform dedicated to socio-economic justice, covering work, cities, culture, climate, and proven alternatives—in accessible street language backed by open data.")}</p>
    <h4>${t("استقلالنا التحريري وميثاق العمل", "Editorial Independence & Charter")}</h4>
    <ul>
      <li>${t("التمويل مستقل تمامًا عن القرار التحريري؛ لا نقبل تمويلًا مشروطًا بتوجيه التغطية أو حجب وثيقة.", "Funding is strictly independent from editorial decisions; zero conditioned grants or sponsored reporting.")}</li>
      <li>${t("كل رقم ومنحنى قابل للتنزيل والتحقق في قائمة مصادرنا وبياناتنا المفتوحة، ونفصل بوضوح بين الحقيقة الموثقة والرأي التحليلي.", "Every figure is verifiable in our open sources and data log, with strict separation between verified facts and analysis.")}</li>
      <li>${t("حق الرد والتصحيح العلني الفوري جزء لا يتجزأ من ميثاقنا قبل وأثناء وبعد النشر.", "Pre-publication Right of Reply and immediate public corrections are non-negotiable.")}</li>
    </ul>
  `;
  openUtilityModal(t("عن إشارة · استقلالنا التحريري", "About ISHARA · Editorial Independence"), html);
}

function openChangelogModal() {
  const items = state.liveChangelog.length ? state.liveChangelog : FALLBACK_CHANGELOG;
  const html = `
    <p style="margin-top:0;color:var(--ink-soft);">${t("سجل علني شفاف لكل تحديث أو تصحيح أو حق رد منشور على المنصة.", "A public transparent record of every update, correction, and right of reply.")}</p>
    <table class="ev-table">
      <thead><tr><th>${t("التاريخ", "Date")}</th><th>${t("النوع", "Type")}</th><th>${t("التفاصيل", "Details")}</th></tr></thead>
      <tbody>
        ${items.map((c) => `
          <tr>
            <td class="num" dir="ltr">${esc((c.date || c.created_at || "2026-12-26").slice(0, 10))}</td>
            <td><strong>${esc(c.type || c.change_type || "Update")}</strong></td>
            <td>${esc(t(c.ar || c.description_ar || c.summary, c.en || c.description_en || c.ar || c.summary))}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
  openUtilityModal(t("سجل التصحيحات وحق الرد", "Public Changelog & Corrections"), html);
}

function openSupportModal() {
  const html = `
    <p style="margin-top:0;line-height:1.8;">${t("تعمل «إشارة» كمبادرة صحفية مستقلة تلتزم بصحافة المصلحة العامة دون إعلانات تجارية موجّهة أو تمويل حكومي أو مؤسسي حتى الآن.", "ISHARA operates as an independent public-interest journalism initiative with zero commercial ad pressure and no institutional or government funding to date.")}</p>
    <p style="line-height:1.8;">${t("للاستفسار عن سبل المساندة أو الشراكات التحريرية أو الاطلاع على ملف الميزانية والشفافية، يسعدنا تواصلك المباشر معنا:", "To inquire about supporting ISHARA, editorial collaborations, or reviewing our transparency budget, please contact us directly:")}</p>
    <div style="padding:1rem 1.15rem;background:#111214;color:#F7F5EF;margin:1rem 0;border-inline-start:4px solid #E9C46A;">
      <div style="font-size:0.84rem;color:#E9C46A;font-weight:700;margin-bottom:0.35rem;">${t("التواصل المباشر للشراكات والمساندة", "Direct Contact for Support & Partnerships")}</div>
      <div style="font-family:'IBM Plex Mono',monospace;direction:ltr;font-size:0.95rem;">press@ishara.media</div>
    </div>
    <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:1rem;">
      <a href="/contact/" class="solid-btn">${t("صفحة تواصل معنا", "Contact Page")}</a>
      <a href="/about/" class="tool-btn">${t("عن إشارة واستقلالنا التحريري", "About & Independence")}</a>
    </div>
  `;
  openUtilityModal(t("ادعم إشارة · التواصل والشفافية", "Support ISHARA · Contact & Transparency"), html);
}

function openSavedModal() {
  const list = getAllStories().filter((s) => state.followed.includes(s.id));
  const html = list.length ? list.map((s) => `
    <div class="receipt-line" style="align-items:center;gap:0.8rem;padding:0.75rem 0;">
      <div>
        ${formatSignalBadge(s.signal)}
        <div style="font-weight:700;margin-top:0.35rem;">${esc(t(s.titleAr, s.titleEn))}</div>
      </div>
      <div style="display:flex;gap:0.45rem;flex-shrink:0;">
        <button type="button" class="tool-btn" data-open-story="${s.id}">${t("افتح", "Open")}</button>
        <button type="button" class="tool-btn" data-unfollow="${s.id}">${t("إزالة", "Remove")}</button>
      </div>
    </div>
  `).join("") : `<p style="color:var(--ink-soft);">${t("لم تتابع أي ملف بعد. اضغط «+ تابع هذا الملف» على أي قصة لحفظها هنا.", "You haven't saved any dossiers yet. Click '+ Follow Dossier' on any story to keep it here.")}</p>`;

  openUtilityModal(t("ملفات تتابعها", "Saved Living Dossiers"), html);
  bindStoryTriggers($("utilityBody"));
  $("utilityBody").querySelectorAll("[data-unfollow]").forEach((b) => {
    b.addEventListener("click", () => {
      toggleFollow(b.dataset.unfollow);
      openSavedModal();
    });
  });
}

/* ---------- Live Editorial CMS + WordPress REST Bridge ---------- */
function openCmsModal() {
  const html = `
    <div class="cms-tabs">
      <button type="button" class="ntab active" data-cmstab="publish">${t("نشر قصة جديدة (Supabase)", "Publish Story (Supabase)")}</button>
      <button type="button" class="ntab" data-cmstab="wp">${t("جسر WordPress REST API", "WordPress REST Bridge")}</button>
    </div>
    <div id="cmsPanePublish">
      <form id="cmsForm" class="clean-form">
        <div class="cms-grid-2">
          <label>
            <span>${t("الإشارة المرورية", "Traffic Signal")}</span>
            <select name="signal" required>
              ${SIGNALS.filter((s) => s.id !== "all").map((s) => `<option value="${s.id}">${esc(t(s.ar, s.en))}</option>`).join("")}
            </select>
          </label>
          <label>
            <span>${t("المجال (عربي)", "Domain / Beat")}</span>
            <input type="text" name="domain" required value="${t("المدينة والمواصلات", "City & Transit")}" />
          </label>
        </div>
        <label>
          <span>${t("العنوان بالعربية", "Arabic Headline")}</span>
          <input type="text" name="title_ar" required placeholder="${t("اكتب عنوانًا شعبيًا واضحًا...", "Enter Arabic headline...")}" />
        </label>
        <label>
          <span>${t("العنوان بالإنجليزية (اختياري)", "English Headline (Optional)")}</span>
          <input type="text" name="title_en" dir="ltr" placeholder="English headline..." />
        </label>
        <label>
          <span>${t("المقدمة (Dek)", "Summary / Dek")}</span>
          <textarea name="dek_ar" rows="2" required placeholder="${t("سطران يلخصان زاوية القصة...", "Two-line story summary...")}"></textarea>
        </label>
        <label>
          <span>${t("نص القصة", "Full Story Body")}</span>
          <textarea name="body_ar" rows="4" required placeholder="${t("اكتب فقرات القصة هنا...", "Write full story paragraphs...")}"></textarea>
        </label>
        <button type="submit" class="solid-btn">${t("نشر فوري في عدد إشارة", "Publish Immediately to ISHARA")}</button>
        <p id="cmsMsg" class="form-msg"></p>
      </form>
    </div>
    <div id="cmsPaneWp" class="hidden">
      <div class="clean-form">
        <label>
          <span>${t("رابط موقع WordPress (يُقرأ عبر WP REST API)", "WordPress Site URL (via WP REST API)")}</span>
          <input type="url" id="wpUrlInput" dir="ltr" placeholder="https://your-wordpress-site.com" value="https://ishara.wordpress.com" />
        </label>
        <button type="button" class="solid-btn" id="wpFetchBtn">${t("جلب أحدث المقالات من ووردبريس", "Fetch Latest WordPress Posts")}</button>
        <div id="wpResultBox" style="font-size:0.88rem;color:var(--ink-soft);"></div>
      </div>
    </div>
  `;
  openUtilityModal(t("لوحة التحرير والنشر · Supabase + WordPress", "Editorial CMS · Supabase + WordPress"), html);

  document.querySelectorAll("[data-cmstab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-cmstab]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      $("cmsPanePublish").classList.toggle("hidden", btn.dataset.cmstab !== "publish");
      $("cmsPaneWp").classList.toggle("hidden", btn.dataset.cmstab !== "wp");
    });
  });

  $("cmsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const titleAr = fd.get("title_ar").trim();
    const titleEn = (fd.get("title_en") || titleAr).trim();
    const dekAr = fd.get("dek_ar").trim();
    const bodyAr = fd.get("body_ar").trim();
    const sig = fd.get("signal");
    const domain = fd.get("domain").trim();

    const newStory = {
      id: "live-" + Date.now(),
      signal: sig,
      domainAr: domain,
      domainEn: domain,
      titleAr,
      titleEn,
      dekAr,
      dekEn: dekAr,
      dateAr: "الآن",
      dateEn: "Just now",
      readAr: "3 دقائق قراءة",
      readEn: "3 min read",
      image: "assets/art_traffic_signal.jpg",
      quoteAr: `«${titleAr}»`,
      quoteEn: `“${titleEn}”`,
      bodyAr: bodyAr.split(/\n+/).filter(Boolean),
      bodyEn: bodyAr.split(/\n+/).filter(Boolean),
      evidenceId: "EV-LIVE",
      methodAr: "منشور مباشرة عبر لوحة تحرير إشارة.",
      methodEn: "Published live via ISHARA Editorial CMS."
    };

    state.liveArticles.unshift(newStory);
    renderFrontPage();
    $("cmsMsg").textContent = t("تم النشر في الواجهة بنجاح! جاري المزامنة مع Supabase...", "Published to front page! Syncing with Supabase...");

    try {
      await fetch(`${SUPABASE_URL}/rest/v1/articles`, {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify({
          slug: newStory.id,
          signal_code: sig,
          title_ar: titleAr,
          title_en: titleEn,
          summary_ar: dekAr,
          body_ar: bodyAr,
          status: "published"
        })
      });
      $("cmsMsg").textContent = t("✓ تم نشر القصة ومزامنتها مع غرفة تحرير Supabase.", "✓ Story published and synced with Supabase.");
    } catch {
      $("cmsMsg").textContent = t("✓ تم نشر القصة في الجلسة الحالية (تعذّر الوصول لقاعدة البيانات الآن).", "✓ Published locally for this session (database unreachable).");
    }
    e.target.reset();
  });

  $("wpFetchBtn").addEventListener("click", async () => {
    const raw = $("wpUrlInput").value.trim().replace(/\/$/, "");
    const box = $("wpResultBox");
    if (!raw) return;
    box.textContent = t("جاري الاتصال بـ WordPress REST API...", "Connecting to WordPress REST API...");
    try {
      const res = await fetch(`${raw}/wp-json/wp/v2/posts?per_page=3`);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const posts = await res.json();
      if (!Array.isArray(posts) || !posts.length) {
        box.textContent = t("لم يتم العثور على مقالات عامة في هذا الرابط.", "No public posts found at that endpoint.");
        return;
      }
      box.innerHTML = posts.map((p) => `
        <div class="receipt-line">
          <span>${esc((p.title && p.title.rendered || "Post").replace(/<[^>]+>/g, ""))}</span>
          <a href="${esc(p.link)}" target="_blank" rel="noopener">${t("فتح", "Open")}</a>
        </div>
      `).join("");
    } catch {
      box.textContent = t("تعذّر الجلب المباشر (تأكد أن الموقع عام ومفعّل عليه WP REST API مع CORS).", "Direct fetch blocked or unavailable—ensure the WordPress site is public with REST API enabled.");
    }
  });
}

/* ---------- Download Helper ---------- */
function downloadDataFile(st, fmt) {
  if (fmt === "json") {
    triggerBlobDownload(`${st.id}-${st.evidenceId}.json`, JSON.stringify({
      id: st.evidenceId, title_ar: st.titleAr, title_en: st.titleEn,
      date: st.dateEn, methodology: st.methodEn, url: `https://ishara.media/#${st.id}`
    }, null, 2), "application/json");
  } else {
    const csv = `evidence_id,title_ar,title_en,date,methodology\n"${st.evidenceId}","${st.titleAr.replace(/"/g, '""')}","${st.titleEn.replace(/"/g, '""')}","${st.dateEn}","${st.methodEn.replace(/"/g, '""')}"`;
    triggerBlobDownload(`${st.id}-${st.evidenceId}.csv`, csv, "text/csv;charset=utf-8;");
  }
  showToast(t("بدأ تنزيل ملف البيانات المفتوحة.", "Downloading open dataset."));
}

function triggerBlobDownload(filename, content, mime) {
  const blob = new Blob(["\uFEFF" + content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---------- Supabase Live Sync (Read-Only Evidence & Changelog) ---------- */
async function syncSupabase() {
  const headers = { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` };
  try {
    const [evRes, chRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/evidence_items?select=*&limit=20`, { headers }),
      fetch(`${SUPABASE_URL}/rest/v1/changelog_entries?select=*&order=created_at.desc&limit=10`, { headers })
    ]);
    if (evRes.ok) {
      const ev = await evRes.json();
      if (Array.isArray(ev) && ev.length) state.liveEvidence = ev;
    }
    if (chRes.ok) {
      const ch = await chRes.json();
      if (Array.isArray(ch) && ch.length) state.liveChangelog = ch;
    }
  } catch {
    // Graceful fallback to embedded verified records
  }
}

/* ---------- Living-Street Interactive Scrollytelling Band (6 Traffic-Sign Stops!) ---------- */
function renderStreetWalk(idx) {
  state.streetWalkIdx = idx;
  const stage = $("streetWalkStage");
  if (!stage) return;
  if (state.streetChart) {
    state.streetChart.destroy();
    state.streetChart = null;
  }

  document.querySelectorAll("#streetWalkStops .sw-stop").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.sw) === idx);
  });
  const colors = ["red", "amber", "amber", "amber", "green", "green"];
  const activeCol = colors[idx] || "red";
  if ($("swLampRed")) $("swLampRed").classList.toggle("active", activeCol === "red");
  if ($("swLampAmber")) $("swLampAmber").classList.toggle("active", activeCol === "amber");
  if ($("swLampGreen")) $("swLampGreen").classList.toggle("active", activeCol === "green");

  const visualStops = {
    1: { id: "national-tv", badge: t("محطة 02 · إشارة صفراء · ماسبيرو", "STOP 02 · AMBER LIGHT · MASPERO"), title: t("تسوية بـ88.3 مليار جنيه مقابل أصول عامة", "An EGP 88.3B Settlement Paid in Public Assets"), img: "assets/art_tv_remote.jpg", text: t("المصدر: تسوية الهيئة الوطنية للإعلام وبنك الاستثمار القومي.", "Source: NMA & National Investment Bank debt swap."), btn: t("افتح تحقيق ماسبيرو ←", "Open Maspero Dossier →") },
    2: { id: "delivery-riders", badge: t("محطة 03 · منطقة عمل · Fairwork Egypt", "STOP 03 · WORK ZONE · FAIRWORK EGYPT"), title: t("طلبات: 4 من 10 في معايير العمل العادل", "Talabat: 4/10 on Fairwork Egypt"), img: "assets/photos/cairo_delivery_rider.jpg", text: t("المصدر: تقرير Fairwork Egypt (جامعة أكسفورد والجامعة الأمريكية بالقاهرة 2022–2023).", "Source: Fairwork Egypt (Oxford / AUC 2022–2023)."), btn: t("افتح ملف عمال التوصيل ←", "Open Delivery Riders Dossier →") },
    4: { id: "stadium-tickets", badge: t("محطة 05 · تقاطع طرق · الكورة والشارع", "STOP 05 · CROSSROADS · STREET & FOOTBALL"), title: t("تذكرة الدرجة التالتة ومقاهي الأحياء", "Third-Tier Tickets & Neighborhood Cafés"), img: "assets/photos/cairo_football.jpg", text: t("المصدر: رصد أسعار التذاكر المعلنة وباقات البث الرياضي + تصوير Realman208 (CC BY-SA 3.0).", "Source: Published ticket tiers & sports packages + Photo by Realman208 (CC BY-SA 3.0)."), btn: t("افتح قصة المدرجات ←", "Open Stadium Story →") },
    5: { id: "green-coops", badge: t("محطة 06 · إشارة خضراء · بدائل نجحت", "STOP 06 · GREEN LIGHT · PROVEN ALTERNATIVES"), title: t("تعاونيات الأحياء: من الغيط للبيت مباشرة", "Neighborhood Co-ops: Direct Farm-to-Block"), img: "assets/photos/cairo_market.jpg", text: t("المصدر: دراسة مقارنة لـ 4 تعاونيات شراء مباشر + أرشيف MIT Libraries (CC BY-NC 2.0).", "Source: 4 documented neighborhood co-ops + MIT Libraries Archive (CC BY-NC 2.0)."), btn: t("افتح ملف البدائل الخضراء ←", "Open Green Co-ops Dossier →") }
  };

  if (visualStops[idx]) {
    const v = visualStops[idx];
    stage.innerHTML = `
      <span class="kicker ${activeCol === "green" ? "green" : "amber"}">${v.badge}</span>
      <h3 class="h-milan" style="margin:0;">${v.title}</h3>
      <img class="ishara-print-photo" src="${assetUrl(v.img)}" alt="${v.title}" style="width:100%;height:200px;object-fit:cover;border:1px solid var(--rule-hair);" />
      <p style="margin:0;font-size:0.88rem;color:var(--ink-soft);line-height:1.7;">${v.text}</p>
      <button type="button" class="link-action" data-open-story="${v.id}">${v.btn}</button>
    `;
    bindStoryTriggers(stage);
    return;
  }

  stage.innerHTML = `
    <span class="kicker ${idx === 0 ? "red" : "amber"}">${idx === 0 ? t("محطة 01 · بيانات CAPMAS 2023/24", "STOP 01 · CAPMAS 2023/24 DATA") : t("محطة 04 · دراسة البنك الدولي لزحام القاهرة", "STOP 04 · WORLD BANK CAIRO STUDY")}</span>
    <div class="street-chart-box"><canvas id="streetWalkCanvas"></canvas></div>
    <button type="button" class="link-action" data-open-story="${idx === 0 ? "shrinkflation" : "commute-hours"}">${idx === 0 ? t("افتح تحقيق الغلاء الكامل ←", "Open Full Cost-of-Living Dossier →") : t("افتح ملف ساعات الطريق ←", "Open Full Commute Dossier →")}</button>
  `;
  bindStoryTriggers(stage);

  const ctx = $("streetWalkCanvas");
  if (!ctx || typeof Chart === "undefined") return;
  const isDark = state.theme === "obsidian";
  const swTick = isDark ? "#ECE9E1" : "#1A1A18";
  const swGrid = isDark ? "rgba(255,255,255,0.1)" : "rgba(18,18,17,0.1)";
  const cfg = idx === 0 ? {
    labels: isEn() ? ["Lowest-spending 10%", "National Avg", "Top Bracket"] : ["أقل 10% إنفاقًا", "المتوسط الوطني", "الشريحة الأعلى"],
    data: [49.8, 40.2, 31.6],
    label: isEn() ? "Food as % of Spending (CAPMAS 2023/24)" : "نصيب الغذاء من إجمالي الإنفاق (CAPMAS 2023/2024)",
    colors: ["#C82828", "#C98A1B", "#52524E"]
  } : {
    labels: isEn() ? ["Delay & Unreliability", "Health & Environment", "Fuel", "Other"] : ["تأخير وعدم انتظام", "صحة وبيئة", "وقود", "بنود أخرى"],
    data: [50, 19, 14, 17],
    label: isEn() ? "Cairo Congestion Cost Breakdown (%, 2010 — World Bank)" : "توزيع كلفة زحام القاهرة (%، بيانات 2010 — البنك الدولي)",
    colors: ["#C98A1B", "#C82828", "#52524E", "#8A8A84"]
  };

  state.streetChart = new Chart(ctx, {
    type: "bar",
    data: { labels: cfg.labels, datasets: [{ label: cfg.label, data: cfg.data, backgroundColor: cfg.colors }] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: swTick } } },
      scales: {
        x: { ticks: { color: swTick }, grid: { color: swGrid } },
        y: { beginAtZero: true, max: 60, ticks: { color: swTick }, grid: { color: swGrid } }
      }
    }
  });
}

/* ---------- Synchronized English WebVTT Subtitles for All Reels (CORS-Free Blob Tracks) ---------- */
const REEL_EN_VTT = {
  reel_national_tv: `WEBVTT

00:00.000 --> 00:04.500
Hold the remote for one second—when did you last actually watch public TV?

00:04.500 --> 00:09.500
Behind that silent screen sits an EGP 88.3 billion settlement with the National Investment Bank.

00:09.500 --> 00:15.000
Settled not in cash, but via a massive public real-estate asset-for-debt swap of land and buildings.

00:15.000 --> 00:21.500
Independent public media is a right—the question is when it serves people transparently. ISHARA: Who owns the street?
`,
  reel_12_signs: `WEBVTT

00:00.000 --> 00:04.500
Welcome to ISHARA—here is how to read our journalism in one second through 12 road signs.

00:04.500 --> 00:09.500
Red Light stops you for urgent investigations; Amber Light checks official numbers against daily life.

00:09.500 --> 00:15.000
Work Zone tracks wages and labor; Crossroads celebrates street culture, cinema, and football.

00:15.000 --> 00:21.000
And Green Light spotlights cooperatives and real solutions that worked. ISHARA—Who owns the street?
`,
  reel_shrinkflation: `WEBVTT

00:00.000 --> 00:05.000
Same box, same colors—flip it over and you will see the grams quietly disappeared.

00:05.000 --> 00:10.500
According to CAPMAS 2023/2024, Egypt's lowest-spending 10% put 49.8% of their spending into food.

00:10.500 --> 00:16.000
Shrinking a 500g pack to 400g at the same price is a hidden 25% price hike per kilogram.

00:16.000 --> 00:22.000
Always check unit price per kilo—and explore our interactive budget simulator on ISHARA.
`
};

function attachReelSubtitles() {
  document.querySelectorAll("video[data-reel-id]").forEach((vid) => {
    const id = vid.getAttribute("data-reel-id");
    const vtt = REEL_EN_VTT[id];
    if (!vtt || vid.querySelector("track[srclang='en']")) return;
    const blob = new Blob([vtt], { type: "text/vtt;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const tr = document.createElement("track");
    tr.kind = "subtitles";
    tr.label = "English";
    tr.srclang = "en";
    tr.src = url;
    vid.appendChild(tr);
  });
  syncReelSubtitles();
}

function syncReelSubtitles() {
  const showEn = isEn();
  document.querySelectorAll("video[data-reel-id]").forEach((vid) => {
    const id = vid.getAttribute("data-reel-id");
    if (!vid.textTracks) return;
    for (let i = 0; i < vid.textTracks.length; i++) {
      // Bilingual AR+EN kinetic captions are burned directly into reel_shrinkflation (Egyptian voiceover)
      vid.textTracks[i].mode = (showEn && id !== "reel_shrinkflation") ? "showing" : "hidden";
    }
  });
}

/* ---------- Event Binding ---------- */
function bindStoryTriggers(root) {
  root.querySelectorAll("[data-open-story]").forEach((el) => {
    if (el.dataset.v35Bound) return;
    el.dataset.v35Bound = "1";
    el.addEventListener("click", (ev) => {
      // Allow native links inside cards (e.g. external links) to work normally
      if (ev.target && ev.target.closest("a[href^='http']")) return;
      const id = el.dataset.openStory;
      if (!id) return;
      // V35: Navigate directly to the standalone SEO permalink (/stories/<id>/) for real back-button & sharing!
      window.location.href = `/stories/${encodeURIComponent(id)}/`;
    });
  });
  root.querySelectorAll("[data-follow-id]").forEach((el) => {
    el.addEventListener("click", () => toggleFollow(el.dataset.followId));
  });
}

function closeAllModals() {
  stopSpeech();
  ["readerModal", "utilityModal", "cardModal"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.add("hidden");
  });
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
}

function resetFilters() {
  state.activeSignal = "all";
  state.searchQuery = "";
  if ($("globalSearch")) $("globalSearch").value = "";
  renderSignalsBar();
  renderFrontPage();
}

function init() {
  // Resolve static <img> and <video> paths cleanly for CDN hosting
  document.querySelectorAll("img[src^='assets/']").forEach((img) => {
    img.src = assetUrl(img.getAttribute("src"));
  });
  document.querySelectorAll("video[src^='assets/']").forEach((v) => {
    v.src = assetUrl(v.getAttribute("src"));
    if (v.getAttribute("poster")) v.setAttribute("poster", assetUrl(v.getAttribute("poster")));
  });

  // Homepage Before/After Slider binding
  const homeBaRange = $("homeBaRange");
  const homeBaBefore = $("homeBaBefore");
  if (homeBaRange && homeBaBefore) {
    const syncHomeBa = (val) => {
      const pct = 100 - Number(val);
      homeBaBefore.style.clipPath = isEn() ? `inset(0 ${pct}% 0 0)` : `inset(0 0 0 ${pct}%)`;
    };
    syncHomeBa(homeBaRange.value);
    homeBaRange.addEventListener("input", (e) => syncHomeBa(e.target.value));
  }

  const atlasMasthead = $("openAtlasMasthead");
  if (atlasMasthead) atlasMasthead.addEventListener("click", openAtlasModal);

  applyTheme();
  applyLowBw();
  renderSignalsBar();
  renderFrontPage();
  renderNumbersStage();
  renderStreetWalk(state.streetWalkIdx || 0);
  attachReelSubtitles();
  updateFollowedUI();
  if ($("homeBaRange") && $("homeBaBefore")) {
    const pct = 100 - Number($("homeBaRange").value);
    $("homeBaBefore").style.clipPath = isEn() ? `inset(0 ${pct}% 0 0)` : `inset(0 0 0 ${pct}%)`;
  }
  bindStoryTriggers(document);
  syncSupabase();

  // V36: Redirect legacy ?story=<id> directly to the clean standalone page
  const urlStory = new URLSearchParams(location.search).get("story");
  if (urlStory) {
    window.location.replace(`/stories/${encodeURIComponent(urlStory)}/`);
    return;
  }

  // V37: Default homepage to Night Asphalt (obsidian) unless user explicitly saved Day (paper)
  const savedTheme = localStorage.getItem("ishara_theme");
  document.documentElement.dataset.theme = (savedTheme === "paper" || savedTheme === "obsidian") ? savedTheme : "obsidian";
  const themeBtn = $("themeToggle");
  const syncThemeLabel = () => {
    if (!themeBtn) return;
    const isDay = document.documentElement.dataset.theme === "paper";
    themeBtn.textContent = isDay ? t("ليلي", "Night") : t("نهاري", "Day");
  };
  syncThemeLabel();
  if (themeBtn) themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "paper" ? "obsidian" : "paper";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("ishara_theme", next);
    syncThemeLabel();
  });

  // Road-line scroll progress + Living-Street Traffic-Light Rail sync
  const railStops = Array.from(document.querySelectorAll(".rail-stop"));
  const updateRoadProgress = () => {
    const fill = $("roadProgressFill");
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    if (fill) fill.style.width = `${pct}%`;
    const pR = $("poleR"), pA = $("poleA"), pG = $("poleG");
    if (pR && pA && pG) {
      pR.classList.toggle("on", pct < 34);
      pA.classList.toggle("on", pct >= 34 && pct < 72);
      pG.classList.toggle("on", pct >= 72);
    }
    if (railStops.length) {
      let current = railStops[0];
      for (const link of railStops) {
        const sec = document.getElementById(link.dataset.stop);
        if (sec && sec.getBoundingClientRect().top <= 240) current = link;
      }
      railStops.forEach((l) => l.classList.toggle("active", l === current));
      const lamp = current.dataset.lamp || "red";
      if ($("lampRed")) $("lampRed").classList.toggle("active", lamp === "red");
      if ($("lampAmber")) $("lampAmber").classList.toggle("active", lamp === "amber");
      if ($("lampGreen")) $("lampGreen").classList.toggle("active", lamp === "green");
    }
  };
  window.addEventListener("scroll", updateRoadProgress, { passive: true });
  updateRoadProgress();

  // Living-Street TRUE Scroll-Driven Scrollytelling Band (IntersectionObserver + Click)
  renderStreetWalk(0);
  document.querySelectorAll("#streetWalkStops .sw-stop").forEach((btn) => {
    btn.addEventListener("click", () => renderStreetWalk(Number(btn.dataset.sw)));
  });
  if ("IntersectionObserver" in window) {
    const swObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const idx = Number(en.target.dataset.sw);
          if (state.streetWalkIdx !== idx) renderStreetWalk(idx);
        }
      });
    }, { rootMargin: "-32% 0px -45% 0px", threshold: 0.25 });
    document.querySelectorAll("#streetWalkStops .sw-stop").forEach((el) => swObserver.observe(el));
  }

  // Top strip tools (null-safe for V27 Living-Street header)
  if ($("themeToggle")) $("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "obsidian" ? "paper" : "obsidian";
    applyTheme();
  });
  if ($("langToggle")) $("langToggle").addEventListener("click", () => {
    state.lang = isEn() ? "ar" : "en";
    applyLanguage();
  });
  if ($("lbwToggle")) $("lbwToggle").addEventListener("click", () => {
    state.lowBw = !state.lowBw;
    applyLowBw();
    showToast(state.lowBw ? t("تم تفعيل وضع الباقة الخفيفة.", "Lite Data Mode enabled.") : t("تم استعادة الصور بالكامل.", "Full media restored."));
  });
  if ($("exitLbwBtn")) $("exitLbwBtn").addEventListener("click", () => {
    state.lowBw = false;
    applyLowBw();
  });
  if ($("searchToggle")) $("searchToggle").addEventListener("click", () => {
    $("searchBar").classList.toggle("hidden");
    if (!$("searchBar").classList.contains("hidden")) $("globalSearch").focus();
  });
  if ($("globalSearch")) $("globalSearch").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderFrontPage();
    updateContextBar();
  });
  if ($("clearSearch")) $("clearSearch").addEventListener("click", () => {
    resetFilters();
    $("searchBar").classList.add("hidden");
  });
  if ($("clearFilterBtn")) $("clearFilterBtn").addEventListener("click", resetFilters);
  if ($("resetFilterBtn")) $("resetFilterBtn").addEventListener("click", resetFilters);

  // V27 5 Vertical Gatefold Strips + Stencil Mural Tabs + Scope Switcher
  document.querySelectorAll(".v27-strip[data-sig-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeSignal = btn.dataset.sigJump;
      renderSignalsBar();
      renderFrontPage();
      updateContextBar();
      const arch = $("street-mosaic") || $("streetArchive");
      if (arch) arch.scrollIntoView({ behavior: "smooth" });
    });
  });
  if ($("openStreetMapBtn")) $("openStreetMapBtn").addEventListener("click", openStreetMap);
  if ($("heroMapBtn")) $("heroMapBtn").addEventListener("click", (e) => { e.stopPropagation(); openStreetMap(); });
  if ($("closeStreetMapBtn")) $("closeStreetMapBtn").addEventListener("click", closeStreetMap);
  if ($("openGuideModalBtn")) $("openGuideModalBtn").addEventListener("click", openStreetMap);
  if ($("openGuideFooterBtn")) $("openGuideFooterBtn").addEventListener("click", openStreetMap);
  document.querySelectorAll(".v27-mtab[data-num]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".v27-mtab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeNumTab = btn.dataset.num;
      renderNumbersStage();
    });
  });
  document.querySelectorAll("#scopeTabs .v27-sbtn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#scopeTabs .v27-sbtn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeScope = btn.dataset.scope;
      renderFrontPage();
    });
  });
  if ($("openAtlasFromReel")) $("openAtlasFromReel").addEventListener("click", openAtlasModal);
  $("logoHome").addEventListener("click", (e) => {
    e.preventDefault();
    closeAllModals();
    resetFilters();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  if ($("miniHome")) $("miniHome").addEventListener("click", (e) => {
    e.preventDefault();
    closeAllModals();
    resetFilters();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.querySelectorAll(".rail-stops a.rail-stop").forEach((a) => {
    a.addEventListener("click", () => closeAllModals());
  });

  // Scope switcher tabs (All / Egypt & MENA / Global Wire)
  document.querySelectorAll("#scopeTabs .scope-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#scopeTabs .scope-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeScope = btn.dataset.scope;
      renderFrontPage();
    });
  });

  // Republish Free (CC-BY-4.0 Syndication Wire Modal)
  const repBtn = $("republishStoryBtn");
  if (repBtn) {
    repBtn.addEventListener("click", () => {
      const st = getAllStories().find((s) => s.id === state.activeStoryId);
      if (!st) return;
      const url = `${location.origin}/stories/${st.id}/`;
      const creditHtml = `<p><em>${t("نُشرت هذه المادة أصلًا في منصة ووكالة «إشارة | ISHARA» برخصة المشاع الإبداعي (CC-BY-4.0) — المصدر الأصلي:", "Originally published by ISHARA | إشارة under CC-BY-4.0 open license — Original dossier:")} <a href="${url}">${url}</a></em></p>`;
      const fullSnippet = `<h1>${esc(t(st.titleAr, st.titleEn))}</h1>\n${(isEn() ? st.bodyEn : st.bodyAr).map((p) => `<p>${esc(p)}</p>`).join("\n")}\n${creditHtml}`;
      openUtilityModal(
        t("أعد النشر مجانًا · وكالة إشارة المفتوحة (CC-BY-4.0)", "Republish Free · ISHARA Open Wire (CC-BY-4.0)"),
        `<p style="margin-top:0;">${t("يمكن لأي صحيفة مستقلة أو موقع نقابي أو مدونة في أي بلد إعادة نشر هذا التحقيق مجانًا بشرط ذكر «إشارة | ISHARA» ووضع الرابط الأصلي دون تحريف:", "Any independent outlet, union site, or publication worldwide may republish this dossier for free under CC-BY-4.0 with attribution and link back to ISHARA:")}</p>
         <textarea id="repubCode" rows="8" style="width:100%;font-family:var(--font-mono);font-size:0.78rem;padding:0.75rem;border:1px solid var(--rule-hair);background:var(--paper-card);color:var(--ink);" readonly>${esc(fullSnippet)}</textarea>
         <button type="button" class="solid-btn" id="copyRepubBtn" style="margin-top:0.85rem;">${t("نسخ كود إعادة النشر (HTML)", "Copy Republish HTML")}</button>`
      );
      $("copyRepubBtn").addEventListener("click", () => {
        navigator.clipboard.writeText(fullSnippet);
        showToast(t("تم نسخ كود إعادة النشر بنجاح.", "Republish HTML copied."));
      });
    });
  }

  // Numbers tabs
  document.querySelectorAll("#numTabs .ntab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#numTabs .ntab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeNumTab = btn.dataset.key;
      renderNumbersStage();
    });
  });

  // Modals triggers
  if ($("railSignsBtn")) $("railSignsBtn").addEventListener("click", openAtlasModal);
  if ($("openGuideNavBtn")) $("openGuideNavBtn").addEventListener("click", openAtlasModal);
  if ($("openGuideModalBtn")) $("openGuideModalBtn").addEventListener("click", openAtlasModal);
  if ($("openGuideFooterBtn")) $("openGuideFooterBtn").addEventListener("click", openAtlasModal);
  if ($("openAtlasFromBar")) $("openAtlasFromBar").addEventListener("click", openAtlasModal);
  if ($("openEvidenceDrawer")) $("openEvidenceDrawer").addEventListener("click", openEvidenceModal);
  if ($("openTransparencyDrawer")) $("openTransparencyDrawer").addEventListener("click", openCharterModal);
  if ($("openChangelogDrawer")) $("openChangelogDrawer").addEventListener("click", openChangelogModal);
  if ($("openSupportBtn")) $("openSupportBtn").addEventListener("click", openSupportModal);
  if ($("openSupportFooterBtn")) $("openSupportFooterBtn").addEventListener("click", openSupportModal);
  // V39 Mobile Drawer bindings
  const mobBtn = $("mobileMenuBtn"), mobDrawer = $("mobileDrawer");
  if (mobBtn && mobDrawer) {
    mobBtn.addEventListener("click", () => {
      const hidden = mobDrawer.classList.toggle("hidden");
      mobBtn.setAttribute("aria-expanded", String(!hidden));
    });
    mobDrawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => mobDrawer.classList.add("hidden")));
  }
  if ($("mobLiteBtn")) $("mobLiteBtn").addEventListener("click", () => {
    if ($("lbwToggle")) $("lbwToggle").click();
    if (mobDrawer) mobDrawer.classList.add("hidden");
  });
  if ($("mobSupportBtn")) $("mobSupportBtn").addEventListener("click", () => {
    if (mobDrawer) mobDrawer.classList.add("hidden");
    openSupportModal();
  });
  if ($("followedOpenBtn")) $("followedOpenBtn").addEventListener("click", openSavedModal);
  if ($("openCmsBtn")) $("openCmsBtn").addEventListener("click", openCmsModal);

  // Footer section jumps
  document.querySelectorAll("[data-sec-jump]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      state.activeSignal = a.dataset.secJump;
      renderSignalsBar();
      renderFrontPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // Reader modal controls (guarded against null in V37)
  if ($("fontUp")) $("fontUp").addEventListener("click", () => {
    state.fontScale = Math.min(1.42, +(state.fontScale + 0.08).toFixed(2));
    $("readerContent").style.fontSize = `${state.fontScale}rem`;
  });
  if ($("fontDown")) $("fontDown").addEventListener("click", () => {
    state.fontScale = Math.max(0.92, +(state.fontScale - 0.08).toFixed(2));
    $("readerContent").style.fontSize = `${state.fontScale}rem`;
  });
  if ($("readerFollowBtn")) $("readerFollowBtn").addEventListener("click", () => {
    if (state.activeStoryId) toggleFollow(state.activeStoryId);
  });
  if ($("readerCardBtn")) $("readerCardBtn").addEventListener("click", () => {
    const st = getAllStories().find((s) => s.id === state.activeStoryId);
    if (st) openStoryCardModal(st.quoteAr, `${getSignalObj(st.signal).ar} · ${getSignalObj(st.signal).en}`, st.quoteEn);
  });
  if ($("copyStoryLink")) $("copyStoryLink").addEventListener("click", () => {
    const shareUrl = state.activeStoryId
      ? `${location.origin}/stories/${state.activeStoryId}/`
      : `${location.origin}${location.pathname}`;
    navigator.clipboard.writeText(shareUrl);
    showToast(t("تم نسخ الرابط المستقل للملف.", "Standalone story link copied."));
  });

  // Hero quote story card button (ALWAYS Bilingual AR + EN!)
  if ($("heroQuoteCardBtn")) $("heroQuoteCardBtn").addEventListener("click", () => {
    openStoryCardModal(
      "السوق تحمي من يملك التسعير، وتطحن من يبيع وقته.",
      "إشارة | ISHARA",
      "The market shields those who set prices and crushes those who sell their time."
    );
  });
  $("flipCardBg").addEventListener("click", () => {
    state.cardDark = !state.cardDark;
    drawStoryCard();
  });
  $("dlCardPng").addEventListener("click", () => {
    const a = document.createElement("a");
    a.download = "ishara-story-card-1080x1350.png";
    a.href = $("storyCanvas").toDataURL("image/png");
    a.click();
    showToast(t("تم تحميل البطاقة بدقة 1080×1350.", "Downloaded 1080×1350 PNG card."));
  });

  // Close buttons & ESC + Mobile Pocket Dock
  const dockSigns = $("dockSignsBtn");
  if (dockSigns) dockSigns.addEventListener("click", openAtlasModal);
  const dockHome = $("dockHome");
  if (dockHome) dockHome.addEventListener("click", (e) => {
    e.preventDefault();
    closeAllModals();
    resetFilters();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.querySelectorAll("[data-close-modal], [data-close-utility], [data-close-card]").forEach((el) => {
    el.addEventListener("click", closeAllModals);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllModals();
      closeStreetMap();
      const sb = $("searchBar");
      if (sb && !sb.classList.contains("hidden")) sb.classList.add("hidden");
    }
  });

  // Newsletter form (V35: Real Supabase newsletter_subscribers table with RLS)
  if ($("nlForm")) $("nlForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("nlEmail").value.trim().toLowerCase();
    const fb = $("nlFeedback");
    if (!email) return;
    if (fb) fb.textContent = t("جاري تسجيل بريدك في نشرة «دوس فرامل»...", "Subscribing to Hit the Brakes...");
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/newsletter_subscribers`, {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify({
          email,
          lang: state.lang === "en" ? "en" : "ar",
          source: "homepage_brakes"
        })
      });
      if (res.status === 409) {
        const msg = t("أنت مشترك بالفعل في نشرة «دوس فرامل» — شكرًا لمتابعتك!", "You are already subscribed to Hit the Brakes—thank you!");
        if (fb) fb.textContent = msg;
        showToast(msg);
        e.target.reset();
        return;
      }
      if (!res.ok) throw new Error("HTTP " + res.status);
      const okMsg = t("✓ تم تسجيل بريدك بنجاح في نشرة «دوس فرامل» الأسبوعية. يمكنك إلغاء الاشتراك في أي وقت عبر editorial@ishara.media.", "✓ Subscribed to Hit the Brakes! Unsubscribe anytime via editorial@ishara.media.");
      if (fb) fb.textContent = okMsg;
      showToast(okMsg);
      e.target.reset();
    } catch {
      const errMsg = t("تعذّر التسجيل مؤقتًا — جرّب مرة أخرى بعد قليل أو راسلنا على editorial@ishara.media.", "Temporary error—please try again shortly or email editorial@ishara.media.");
      if (fb) fb.textContent = errMsg;
    }
  });

  // Citizen Tip Form (Live Supabase RLS insert-only — 100% honest OPSEC messaging)
  if ($("tipForm")) $("tipForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fb = $("formFeedback");
    const fd = new FormData(e.target);
    fb.textContent = t("جاري حفظ إشارتك في صندوق غرفة التحرير...", "Submitting your signal to the newsroom inbox...");
    try {
      let attachmentName = null;
      let attachmentUrl = null;
      const fileInput = $("tipAttachment");
      const file = fileInput && fileInput.files && fileInput.files[0];
      if (file) {
        if (file.size > 10 * 1024 * 1024) {
          fb.textContent = t("حجم الملف أكبر من 10 ميجا. يرجى اختيار ملف أصغر.", "File exceeds 10MB limit.");
          return;
        }
        fb.textContent = t("جاري رفع الملف المرفق بأمان...", "Uploading attachment securely...");
        const safeExt = (file.name.split(".").pop() || "bin").replace(/[^a-z0-9]/gi, "").slice(0, 8);
        const objPath = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
        const upRes = await fetch(`${SUPABASE_URL}/storage/v1/object/citizen-uploads/${objPath}`, {
          method: "POST",
          headers: {
            "apikey": SUPABASE_KEY,
            "Authorization": `Bearer ${SUPABASE_KEY}`,
            "Content-Type": file.type || "application/octet-stream"
          },
          body: file
        });
        if (!upRes.ok) throw new Error("Upload HTTP " + upRes.status);
        attachmentName = file.name.slice(0, 120);
        attachmentUrl = `citizen-uploads/${objPath}`;
      }
      const res = await fetch(`${SUPABASE_URL}/rest/v1/citizen_submissions`, {
        method: "POST",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify({
          category: fd.get("category"),
          city_region: fd.get("city_region") || null,
          submission_text: fd.get("submission_text"),
          metadata_scrubbed_confirmed: Boolean(fd.get("metadata_scrubbed")),
          attachment_name: attachmentName,
          attachment_url: attachmentUrl
        })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      fb.textContent = t("✓ وصلت إشارتك إلى صندوق غرفة التحرير بنجاح. شكرًا لمشاركتك!", "✓ Your note reached the newsroom inbox. Thank you!");
      e.target.reset();
    } catch {
      fb.textContent = t("حدث خطأ مؤقت في الاتصال — يرجى المحاولة مرة أخرى بعد قليل.", "Temporary connection error—please try again shortly.");
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
