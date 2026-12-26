// ISHARA | إشارة — Broadsheet Editorial Engine + Live Supabase Open Evidence Lab

const SUPABASE_URL = "https://ruhivzdmtguzthjzlhqc.supabase.co";
const SUPABASE_KEY = "sb_publishable_lY6zbb7EkS9MkEiCcKqAeQ_nsIQm_dB";

async function sbFetch(table, query = "select=*") {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

async function sbInsertTip(payload) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/citizen_submissions`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
}

const DISPUTES = {
  food: {
    image: "assets/ISHARA_Slide_03_Final_IG.png",
    bigNum: "45–65%",
    headlineAr: "من إنفاق الأسر الأقل دخلًا يلتهمه الغذاء والطاقة وحدهما",
    headlineEn: "of low-income household spending goes directly to food & energy",
    noteAr: "حين يُقاس التضخم على سلة عامة تضم سلعًا كمالية، تبدو النسبة أقل؛ بينما تدفع الأسر محدودة الدخل الصدمة مضاعفة لأن الغذاء والطاقة يمثلان ثلثي مصروفها الشهري.",
    noteEn: "General CPI baskets dilute the shock with non-essentials, while lower-income households absorb price hikes across two-thirds of their monthly budget.",
    bars: [
      { labelAr: "الأسر الأقل دخلًا (حصة الغذاء والطاقة)", labelEn: "Low-income households", val: "45–65%", filled: 7, cls: "fill-red" },
      { labelAr: "الأسر الأكثر ثراءً (حصة الغذاء والطاقة)", labelEn: "Wealthier households", val: "15–25%", filled: 2, cls: "fill-ink" }
    ],
    source: "المصدر: تقارير البنك الدولي (World Bank) ومنظمة العمل الدولية (ILO) — قيد التدقيق الميداني EV-001"
  },
  shrinkflation: {
    image: "assets/ISHARA_Slide_02_Shrinkflation_Accessible.png",
    bigNum: "-18%",
    headlineAr: "نفس الغلاف ونفس السعر المعلن.. لكن الوزن داخل العبوة ينكمش بصمت",
    headlineEn: "Same wrapper and shelf price—quietly lighter weight inside",
    noteAr: "الانكماش الخفي للكمية (Shrinkflation) لا يظهر دائمًا في نشرات التضخم السعرية البسيطة، لكنه يقلّص القوة الشرائية للراتب أسبوعًا بعد أسبوع.",
    noteEn: "Shrinkflation often slips past simple shelf-price tracking while silently eroding real weekly purchasing power.",
    bars: [
      { labelAr: "الوزن القياسي قبل موجة التسعير", labelEn: "Standard weight before repricing", val: "100%", filled: 10, cls: "fill-ink" },
      { labelAr: "الوزن الفعلي المرصود في عبوات متداولة", labelEn: "Observed actual weight in market", val: "75–85%", filled: 8, cls: "fill-amber" }
    ],
    source: "المصدر: ملف الاقتصاد اليومي (الشريحة 02) — مفتوح لمساهمات فواتير وأوزان القراء عبر بوابة إشارة"
  },
  broadcast: {
    image: "assets/art_tv_remote.jpg",
    bigNum: "2×",
    headlineAr: "أنت تدفع فاتورة الشاشة مرتين: ضرائب ورسوم كهرباء + اشتراكات منصات تجارية",
    headlineEn: "You pay twice: public budget & utility levies + rising commercial subscriptions",
    noteAr: "ملف الحلقة 01 (SIG-09): مقارنة التمويل العام للقنوات الوطنية مقابل عزوف الجمهور وتحوّل المشاهدة إلى خوارزميات تجارية مدفوعة.",
    noteEn: "Episode 01 (SIG-09): Contrasting public broadcast funding via taxes and utility levies against commercial streaming paywalls.",
    bars: [
      { labelAr: "التمويل العام غير المباشر (الموازنة + رسوم الكهرباء)", labelEn: "Indirect public funding", val: "مستمر", filled: 9, cls: "fill-red" },
      { labelAr: "مساحة الاستقلال التحريري والمساءلة العامة", labelEn: "Editorial independence & accountability", val: "محدودة", filled: 2, cls: "fill-amber" }
    ],
    source: "المصدر: قيد التوثيق EV-002 وEV-003 (الحساب الختامي للموازنة + قوانين رسوم الإذاعة والتلفزيون)"
  }
};

const SIGNS_ATLAS = [
  { code: "RED-STOP", cat: "traffic_light", fontCls: "display-milan", fontName: "Milan Display Black", icon: "red", color: "#D62828", ar: "إشارة حمراء — قِف", en: "Red Light — Structural Crisis", meaningAr: "خط أحمر مادي أو أزمة معيشية واحتكارية فادحة لا تحتمل التبرير.", meaningEn: "Hard material shock, monopoly abuse, or public budget gap.", exAr: "فاتورة السوق: ليه الراتب بيخلص في أول أسبوع؟" },
  { code: "AMBER-CHECK", cat: "traffic_light", fontCls: "display-badeen", fontName: "Badeen Display", icon: "amber", color: "#E9C46A", ar: "إشارة صفراء — تدقيق", en: "Amber Light — Statistical Dispute", meaningAr: "هدّي السرعة ودقّق: فجوة منهجية بين الرقم الرسمي والدولي وفاتورتك.", meaningEn: "Conflicting official vs. international vs. field reality.", exAr: "التضخم الرسمي 25%.. طب ليه فاتورتك زادت الضعف؟" },
  { code: "GREEN-GO", cat: "traffic_light", fontCls: "display-palestine", fontName: "Palestine Display", icon: "green", color: "#1E7E34", ar: "إشارة خضراء — بدائل", en: "Green Light — Collective Alternatives", meaningAr: "تعاونيات شراء ونقابات ومبادرات تضامن نجحت على الأرض (صفر وعظ فردي).", meaningEn: "Proven collective & cooperative models—zero self-help.", exAr: "تعاونيات الغذاء: إزاي أحياء كسرت حلقات الوسطاء؟" },
  { code: "TURN-LEFT", cat: "directional", fontCls: "display-lifta", fontName: "Elgharib Lifta", icon: "left", color: "#D62828", ar: "انعطف يسارًا", en: "Turn Left — Labor & Class Lens", meaningAr: "إعادة قراءة الخبر من زاوية العمال والأجور بدل دعاية السوق.", meaningEn: "Reframing headlines through workers, wages, and class power.", exAr: "العمل المرن في تطبيقات التوصيل: حرية ولا أجر بلا تأمين؟" },
  { code: "TURN-RIGHT", cat: "directional", fontCls: "display-kafa", fontName: "Kafa Black", icon: "right", color: "#F5F3EC", ar: "انعطف يمينًا", en: "Turn Right — Market Rhetoric Audit", meaningAr: "تشريح خطاب الخصخصة واليمين الاقتصادي بأرقام أرباح الشركات نفسها.", meaningEn: "Auditing privatization pitches using corporate profit filings.", exAr: "أرباح قياسية في عام التقشف: مين دفع ثمن تحرير السوق؟" },
  { code: "NO-ENTRY", cat: "regulatory", fontCls: "display-zain", fontName: "Zain Long 800", icon: "noentry", color: "#D62828", ar: "ممنوع الدخول", en: "No Entry — Commons Enclosure", meaningAr: "تسوير الحدائق والشواطئ وتشفير الكرة والثقافة وحجب المعلومات.", meaningEn: "Privatized public space, paywalled culture, and blocked data.", exAr: "تشفير المتعة: ليه الكورة والحديقة بقوا بتذكرة؟" },
  { code: "DETOUR", cat: "directional", fontCls: "display-filmfarsi", fontName: "Filmfarsi Display", icon: "detour", color: "#E9C46A", ar: "تحويلة", en: "Detour — Manufactured Distraction", meaningAr: "الترند الصاخب اللي بيتصنع عشان ما تاخدش بالك من القرار الصامت النهارده.", meaningEn: "Exposing viral distractions hiding quiet same-day decrees.", exAr: "بينما الكل مشغول بالترند.. إيه القرار اللي صدر في الجريدة الرسمية؟" },
  { code: "DEAD-END", cat: "regulatory", fontCls: "display-milan", fontName: "Milan Display Black", icon: "deadend", color: "#D62828", ar: "طريق مغلق", en: "Dead End — Limits of Self-Help", meaningAr: "إثبات بالحساب ليه مواعظ الترشيد الفردي مسدودة أمام أزمة هيكلية.", meaningEn: "Proving with household math why individual fixes fail.", exAr: "حتى لو بطلت تشرب قهوة طول عمرك.. هل هتقدر تشتري شقة؟" },
  { code: "SHARP-CURVE", cat: "warning", fontCls: "display-alyamama", fontName: "Alyamama Bold", icon: "curve", color: "#E9C46A", ar: "منحنى خطر", en: "Sharp Curve — Climate & Risk Alert", meaningAr: "إنذار بيئي ومناخي: تلوث المصانع وموجات الحر على الأحياء المهمشة أولًا.", meaningEn: "Climate inequality, factory emissions, and environmental risk.", exAr: "الهواء الملوث: مين بيتنفس دخان المصانع خلف الأسوار؟" },
  { code: "SPEED-BUMP", cat: "warning", fontCls: "display-zain", fontName: "Zain Long 800", icon: "bump", color: "#E9C46A", ar: "مطب صناعي", en: "Speed Bump — Time Poverty", meaningAr: "الساعات المنهوبة في المواصلات والطوابير والعمل المنزلي غير المدفوع.", meaningEn: "Stolen hours in broken transit, queues, and unpaid care.", exAr: "ساعات الطريق: إزاي المواصلات بتسرق 3 سنين من عمر العامل؟" },
  { code: "INTERSECTION", cat: "warning", fontCls: "display-kafa", fontName: "Kafa Black", icon: "cross", color: "#E9C46A", ar: "تقاطع طرق", en: "Intersection — Transnational Echo", meaningAr: "المرآة الأممية: نفس الآلية من القاهرة إلى لندن وساو باولو وجاكرتا.", meaningEn: "Shared global extraction mechanics across borders.", exAr: "أزمة الإيجارات ليست محلية: نفس المضاربة من القاهرة لبرلين." },
  { code: "WORK-ZONE", cat: "warning", fontCls: "display-panorama", fontName: "Panorama Naskh", icon: "work", color: "#E9C46A", ar: "منطقة عمل", en: "Under Construction — Living Dossier", meaningAr: "ملف حي مفتوح يستقبل فواتير وشهادات القراء ويُحدَّث علنًا في السجل.", meaningEn: "Living investigation open to verified reader receipts.", exAr: "ملف الغلاء المفتوح v1.1: شاركنا فاتورتك المحجوبة الهوية." }
];

const EVIDENCE = [
  { code: "EV-001", sign: "RED-STOP", dossier: "ملف الغلاء والتضخم الانكماشي (الشريحة 03)", claimAr: "تلتهم فاتورة الغذاء والطاقة 45–65% من إنفاق الأسر الأقل دخلًا في الاقتصادات النامية", claimEn: "Food and energy consume 45–65% of low-income household spending in developing economies", official: "نشرة التضخم العام (CAPMAS — قيد الربط)", independent: "World Bank & ILO", field: "مسح أوزان وأسعار العبوات (مفتوح)", source: "World Bank & ILO + مسح ميداني مقارن", status: "pending", date: "2026-12-24" },
  { code: "EV-002", sign: "NO-ENTRY", dossier: "الحلقة 01 — التلفزيون الوطني (SIG-09)", claimAr: "تمويل القنوات الوطنية عبر الموازنة العامة والضرائب ورسوم الكهرباء دون ضمان الاستقلال التحريري", claimEn: "Public broadcasters funded via national budgets, taxes, and utility levies without editorial independence", official: "بنود الحساب الختامي للموازنة (قيد الأرشفة)", independent: "تحليلات ميزانيات الإعلام العام", field: "بند رسم الإذاعة والتلفزيون بفاتورة الكهرباء", source: "الحساب الختامي + قوانين رسوم البث", status: "pending", date: "2026-12-24" },
  { code: "EV-003", sign: "WORK-ZONE", dossier: "الحلقة 01 — التلفزيون الوطني (SIG-09)", claimAr: "عزوف الجمهور عن القنوات الوطنية لصالح شاشات الهواتف والمنصات التجارية", claimEn: "Audience migration from national TV to mobile screens and commercial platforms", official: "تقديرات نسب المشاهدة التلفزيونية", independent: "DataReportal / Reuters Institute", field: "استطلاع شهادات الجمهور المفتوح", source: "شهادات ميدانية + تقارير استخدام الفيديو الرقمي", status: "estimate", date: "2026-12-24" }
];

const CHANGELOG = [
  { date: "2026-12-26", type: "ترقية معمارية وهوية", target: "منصة إشارة ومستودع الأدلة المفتوح", text: "اعتماد منظومة إشارات المرور الصحفية الـ 12، وإطلاق مستودع البيانات المفتوح على Supabase (RLS)، وإعادة بناء الموقع بخطوط إشارة الحقيقية (Milan، Zain، Lifta، Palestine، Badeen، Kafa، Panorama)." },
  { date: "2026-12-24", type: "تصحيح رقمي / تدقيق", target: "ملف الغلاء (الشريحة 03 — EV-001)", text: "فتح قيد تدقيق رسمي لمطابقة نسبة 45–65% وربطها المباشر ببيانات سلة الإنفاق الرسمية والميدانية قبل النشر." },
  { date: "2026-12-24", type: "تعديل لغوي / معجمي", target: "دليل الأسلوب (Style Guide)", text: "توحيد صياغة «السوق تحمي» معجميًا ونحويًا عبر كافة الأدلة التحريرية." }
];

const FULL_DOSSIERS = {
  shrinkflation: {
    signal: "إشارة حمراء — قِف · SIG-01",
    htmlAr: `
      <h2 class="display-milan" style="font-size:2.1rem;margin:0 0 0.5rem;">لماذا لم يعد الغلاء موجة أسعار.. بل نظام حياة؟</h2>
      <p style="font-family:var(--en-serif);font-style:italic;color:var(--sig-red);direction:ltr;text-align:left;margin:0 0 1.2rem;">When Did Rising Prices Stop Being a "Wave" and Become the System?</p>
      <p><span class="tag-inline">[إحصاء]</span> حين يلتهم الغذاء والطاقة ما بين <strong>45% إلى 65%</strong> من دخل الأسر الأقل دخلًا، بينما تتحول العبوة نفسها إلى وزن أخف بسعر أعلى، فإن «التصحيح الاقتصادي» يعيد توزيع الفاتورة على حساب من يبيع وقته.</p>
      <div class="modal-slides">
        <img src="assets/ISHARA_Slide_01_Cover_Accessible.png" alt="الشريحة 01 — الغلاف" />
        <img src="assets/ISHARA_Slide_02_Shrinkflation_Accessible.png" alt="الشريحة 02 — الانكماش الخفي للوزن" />
        <img src="assets/ISHARA_Slide_03_Final_IG.png" alt="الشريحة 03 — عدالة التوزيع" />
      </div>
      <p><span class="tag-inline">[منطقة عمل]</span> هذا الملف مفتوح في غرفة الأدلة (<a href="#evidence-room" style="color:var(--sig-red);font-weight:700;">EV-001</a>) بانتظار استكمال ربط أرقام سلة الإنفاق الرسمية وفواتير الجمهور قبل الإطلاق النهائي.</p>
    `
  },
  "national-tv": {
    signal: "ممنوع الدخول · SIG-09",
    htmlAr: `
      <h2 class="display-zain" style="font-size:2.1rem;margin:0 0 0.5rem;">لماذا يطفئ الناس جهاز التحكم؟ التلفزيون الذي لم يعد يراه أحد</h2>
      <p style="font-family:var(--en-serif);font-style:italic;color:var(--sig-red);direction:ltr;text-align:left;margin:0 0 1.2rem;">Why Do People Turn Off the Remote? The National TV Nobody Watches</p>
      <p><span class="tag-inline">[وثيقة]</span> القنوات العامة تُموَّل من الموازنة العامة والضرائب ورسوم الكهرباء — لكن التمويل لا يضمن جودة الإنتاج ولا استقلالية التحرير. ومع هروب الجمهور للموبايل، لم ننتقل إلى «حرية رقمية» بل من بيروقراطية بطيئة إلى خوارزمية تجارية تبيع الانتباه وتفرض اشتراكات متصاعدة.</p>
      <p><span class="tag-inline">[سكريبت الريل — 50 ثانية]</span> «أنت مش فاكر آخر مرة فتحت فيها التلفزيون الوطني.. صح؟ بس الحقيقة إنك لسه بتدفع تمنه. الفلوس بتطلع من الموازنة والضرائب، لكن القرار بعيد عنك.. والمشكلة مش في ذوق الجمهور، المشكلة إن غرف الأخبار متآكلة أجورها، والشاشات الجديدة بتنافس على ساعات نومك.»</p>
      <p><span class="tag-inline">[قيد تدقيق]</span> راجع قيدي الأدلة <strong>EV-002</strong> و<strong>EV-003</strong> في غرفة الأدلة المفتوحة.</p>
    `
  }
};

let currentLang = "ar";
let currentDispute = "food";

function signSvg(i) {
  const s = {
    red: '<rect x="11" y="3" width="22" height="38" rx="5" fill="#0B0B0A" stroke="#F5F3EC" stroke-width="1.5"/><circle cx="22" cy="12" r="5" fill="#D62828"/><circle cx="22" cy="22" r="3.8" fill="#333"/><circle cx="22" cy="32" r="3.8" fill="#333"/>',
    amber: '<rect x="11" y="3" width="22" height="38" rx="5" fill="#0B0B0A" stroke="#F5F3EC" stroke-width="1.5"/><circle cx="22" cy="12" r="3.8" fill="#333"/><circle cx="22" cy="22" r="5" fill="#E9C46A"/><circle cx="22" cy="32" r="3.8" fill="#333"/>',
    green: '<rect x="11" y="3" width="22" height="38" rx="5" fill="#0B0B0A" stroke="#F5F3EC" stroke-width="1.5"/><circle cx="22" cy="12" r="3.8" fill="#333"/><circle cx="22" cy="22" r="3.8" fill="#333"/><circle cx="22" cy="32" r="5" fill="#1E7E34"/>',
    left: '<circle cx="22" cy="22" r="19" fill="#D62828"/><path d="M28 31V20H15m0 0l5-5m-5 5l5 5" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    right: '<circle cx="22" cy="22" r="19" fill="#2A2A27" stroke="#F5F3EC" stroke-width="1.8"/><path d="M16 31V20h13m0 0l-5-5m5 5l-5 5" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    noentry: '<circle cx="22" cy="22" r="19" fill="#D62828"/><rect x="10" y="18.5" width="24" height="7" rx="1.5" fill="#fff"/>',
    detour: '<rect x="4" y="9" width="36" height="26" rx="3" fill="#E9C46A"/><path d="M11 22h19m0 0l-6-6m6 6l-6 6" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    deadend: '<rect x="5" y="5" width="34" height="34" rx="3" fill="#222" stroke="#F5F3EC" stroke-width="1.8"/><path d="M22 33V15" stroke="#fff" stroke-width="4"/><rect x="12" y="11" width="20" height="5" fill="#D62828"/>',
    curve: '<polygon points="22,4 41,38 3,38" fill="#E9C46A"/><path d="M18 33v-7l8-6v-5m0 0l-4 3m4-3l4 3" stroke="#111" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    bump: '<polygon points="22,4 41,38 3,38" fill="#E9C46A"/><path d="M11 32h5c2-7 10-7 12 0h5" stroke="#111" stroke-width="2.8" fill="none" stroke-linecap="round"/>',
    cross: '<polygon points="22,3 41,22 22,41 3,22" fill="#222" stroke="#E9C46A" stroke-width="2"/><path d="M22 11v22M11 22h22" stroke="#E9C46A" stroke-width="3.5" stroke-linecap="round"/>',
    work: '<polygon points="22,4 41,38 3,38" fill="#E9C46A"/><circle cx="22" cy="18" r="2.8" fill="#111"/><path d="M16 33l6-11 6 11" stroke="#111" stroke-width="2.5" fill="none"/>'
  };
  return `<svg class="atlas-svg" viewBox="0 0 44 44" aria-hidden="true">${s[i] || s.red}</svg>`;
}

function renderDispute(key = currentDispute) {
  currentDispute = key;
  const d = DISPUTES[key];
  const stage = document.getElementById("discrepancyStage");
  const barsHtml = d.bars.map(b => {
    let segs = "";
    for (let i = 0; i < 10; i++) segs += `<span class="${i < b.filled ? b.cls : ""}"></span>`;
    return `
      <div>
        <div class="meter-row-top">
          <span>${currentLang === "ar" ? b.labelAr : b.labelEn}</span>
          <span style="font-family:var(--mono);color:var(--sig-red);">${b.val}</span>
        </div>
        <div class="seg-bar">${segs}</div>
      </div>
    `;
  }).join("");

  stage.innerHTML = `
    <div class="dispute-visual"><img src="${d.image}" alt="${d.headlineAr}" /></div>
    <div>
      <div class="big-figure">${d.bigNum}</div>
      <h3 class="dispute-headline display-milan">${currentLang === "ar" ? d.headlineAr : d.headlineEn}</h3>
      <p style="margin:0;color:var(--ink-soft);">${currentLang === "ar" ? d.noteAr : d.noteEn}</p>
      <div class="meter-group">${barsHtml}</div>
      <p class="dispute-source">${d.source}</p>
    </div>
  `;
}

function renderAtlas(cat = "all") {
  const list = cat === "all" ? SIGNS_ATLAS : SIGNS_ATLAS.filter(s => s.cat === cat);
  document.getElementById("atlasGrid").innerHTML = list.map(s => `
    <article class="atlas-cell">
      <div class="atlas-top">
        ${signSvg(s.icon)}
        <span class="atlas-font-tag">${s.code} · ${s.fontName}</span>
      </div>
      <h3 class="atlas-title ${s.fontCls}">${currentLang === "ar" ? s.ar : s.en}</h3>
      <div class="atlas-en">${currentLang === "ar" ? s.en : s.ar}</div>
      <p class="atlas-meaning">${currentLang === "ar" ? s.meaningAr : s.meaningEn}</p>
      <div class="atlas-example">${s.exAr}</div>
    </article>
  `).join("");
}

function renderEvidence() {
  const q = (document.getElementById("evidenceSearch").value || "").toLowerCase();
  const st = document.getElementById("statusFilter").value;
  const labels = {
    verified: currentLang === "ar" ? "مؤكد بالوثيقة" : "Verified",
    pending: currentLang === "ar" ? "قيد التحقق" : "Pending",
    estimate: currentLang === "ar" ? "تقدير أولي" : "Estimate"
  };
  const rows = EVIDENCE.filter(e =>
    (st === "ALL" || e.status === st) &&
    (!q || `${e.code} ${e.sign} ${e.dossier} ${e.claimAr} ${e.claimEn} ${e.source}`.toLowerCase().includes(q))
  );
  document.getElementById("evidenceLedger").innerHTML = rows.map(e => `
    <article class="ev-row">
      <div>
        <div class="ev-code">${e.code}</div>
        <div class="ev-date">${e.sign} · ${e.date}</div>
      </div>
      <div>
        <div class="ev-dossier">${e.dossier}</div>
        <p class="ev-claim">${currentLang === "ar" ? e.claimAr : e.claimEn}</p>
        <div class="ev-source">${e.source}</div>
      </div>
      <div class="ev-compare">
        <div><strong>رسمي:</strong> ${e.official}</div>
        <div><strong>مستقل:</strong> ${e.independent}</div>
        <div><strong>ميداني:</strong> ${e.field}</div>
      </div>
      <div><span class="st-tag st-${e.status}">${labels[e.status] || e.status}</span></div>
    </article>
  `).join("");
}

function renderChangelog() {
  document.getElementById("changelogList").innerHTML = CHANGELOG.map(c => `
    <article class="ledger-entry">
      <div class="ledger-entry-meta">${c.date} — ${c.type} — ${c.target}</div>
      <div>${c.text}</div>
    </article>
  `).join("");
}

function openDossier(id) {
  const d = FULL_DOSSIERS[id];
  if (!d) return;
  document.getElementById("modalSignal").textContent = d.signal;
  document.getElementById("modalBody").innerHTML = d.htmlAr;
  document.getElementById("dossierModal").classList.remove("hidden");
}

document.querySelectorAll("[data-open-dossier]").forEach(btn => {
  btn.addEventListener("click", () => openDossier(btn.dataset.openDossier));
});
document.getElementById("closeModal").addEventListener("click", () => document.getElementById("dossierModal").classList.add("hidden"));
document.getElementById("modalBackdrop").addEventListener("click", () => document.getElementById("dossierModal").classList.add("hidden"));

document.getElementById("disputeTabs").addEventListener("click", e => {
  if (!e.target.classList.contains("tab-btn")) return;
  document.querySelectorAll("#disputeTabs .tab-btn").forEach(b => b.classList.remove("active"));
  e.target.classList.add("active");
  renderDispute(e.target.dataset.dispute);
});

document.getElementById("atlasFilter").addEventListener("click", e => {
  if (!e.target.classList.contains("filter-link")) return;
  document.querySelectorAll("#atlasFilter .filter-link").forEach(b => b.classList.remove("active"));
  e.target.classList.add("active");
  renderAtlas(e.target.dataset.cat);
});

document.getElementById("evidenceSearch").addEventListener("input", renderEvidence);
document.getElementById("statusFilter").addEventListener("change", renderEvidence);

function dlFile(name, content, mime) {
  const b = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
document.getElementById("downloadCsvBtn").addEventListener("click", () => {
  const h = "evidence_code,sign_code,dossier,claim_ar,claim_en,official,independent,field,source,status,date";
  const lines = EVIDENCE.map(e => [e.code, e.sign, e.dossier, e.claimAr, e.claimEn, e.official, e.independent, e.field, e.source, e.status, e.date].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
  dlFile("ishara-open-evidence.csv", "\uFEFF" + [h, ...lines].join("\n"), "text/csv;charset=utf-8");
});
document.getElementById("downloadJsonBtn").addEventListener("click", () => {
  dlFile("ishara-open-evidence.json", JSON.stringify({ lab: "ISHARA | إشارة", license: "CC-BY-4.0", evidence: EVIDENCE }, null, 2), "application/json");
});
document.getElementById("citeBtn").addEventListener("click", () => {
  const cite = `APA:\nISHARA Investigative Media Lab. (2026). ISHARA Open Evidence & Living Dossiers Dataset. https://ishara-media.pages.dev\n\nBibTeX:\n@dataset{ishara_open_evidence_2026,\n  author = {{ISHARA Investigative Media Lab}},\n  title  = {ISHARA Open Evidence & Statistical Discrepancy Dataset},\n  year   = {2026},\n  url    = {https://ishara-media.pages.dev}\n}`;
  document.getElementById("citeText").textContent = cite;
  document.getElementById("citePanel").classList.remove("hidden");
  if (navigator.clipboard) navigator.clipboard.writeText(cite).catch(() => {});
});
document.getElementById("closeCite").addEventListener("click", () => document.getElementById("citePanel").classList.add("hidden"));

document.getElementById("themeToggle").addEventListener("click", () => {
  const html = document.documentElement;
  const next = html.dataset.theme === "paper" ? "obsidian" : "paper";
  html.dataset.theme = next;
  const btn = document.getElementById("themeToggle");
  btn.textContent = next === "obsidian"
    ? (currentLang === "ar" ? "الوضع الورقي" : "Paper Mode")
    : (currentLang === "ar" ? "وضع الحبر الداكن" : "Obsidian Mode");
});

document.getElementById("langToggle").addEventListener("click", () => {
  currentLang = currentLang === "ar" ? "en" : "ar";
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-ar][data-en]").forEach(el => {
    el.textContent = el.dataset[currentLang];
  });
  renderDispute(currentDispute);
  renderAtlas(document.querySelector("#atlasFilter .filter-link.active")?.dataset.cat || "all");
  renderEvidence();
});

document.getElementById("tipForm").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const fb = document.getElementById("formFeedback");
  fb.textContent = currentLang === "ar" ? "جاري الإرسال المشفر إلى غرفة الأدلة..." : "Submitting safely to Open Evidence Lab...";
  try {
    await sbInsertTip({
      category: fd.get("category"),
      city_region: fd.get("city_region") || null,
      submission_text: fd.get("submission_text"),
      metadata_scrubbed_confirmed: Boolean(fd.get("metadata_scrubbed"))
    });
    fb.textContent = currentLang === "ar"
      ? "تم استلام المساهمة وحفظها بنجاح في قاعدة بيانات Supabase المحمية (RLS). شكرًا لمشاركتك!"
      : "Submission saved securely to our RLS-protected Supabase table. Thank you!";
    e.target.reset();
  } catch (_) {
    fb.textContent = currentLang === "ar" ? "تعذر الوصول لقاعدة البيانات الآن — حاول مرة أخرى." : "Could not reach database — please retry.";
  }
});

async function hydrateFromSupabase() {
  try {
    const [liveEv, liveCh] = await Promise.all([
      sbFetch("evidence_items", "select=*&order=evidence_code.asc"),
      sbFetch("changelog_entries", "select=*&order=entry_date.desc")
    ]);
    if (Array.isArray(liveEv) && liveEv.length) {
      EVIDENCE.length = 0;
      for (const r of liveEv) {
        EVIDENCE.push({
          code: r.evidence_code,
          sign: r.sign_code || "RED-STOP",
          dossier: r.dossier_label,
          claimAr: r.claim_ar,
          claimEn: r.claim_en || r.claim_ar,
          official: r.official_figure || "—",
          independent: r.independent_figure || "—",
          field: r.field_figure || "—",
          source: r.primary_source,
          status: r.verification_status,
          date: r.captured_at
        });
      }
      renderEvidence();
    }
    if (Array.isArray(liveCh) && liveCh.length) {
      CHANGELOG.length = 0;
      for (const c of liveCh) {
        CHANGELOG.push({ date: c.entry_date, type: c.change_type, target: c.target_label, text: c.updated_text });
      }
      renderChangelog();
    }
  } catch (_) {}
}

renderDispute("food");
renderAtlas("all");
renderEvidence();
renderChangelog();
hydrateFromSupabase();
