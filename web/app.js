// ISHARA | إشارة — V3 Street-First Editorial Engine + Live Supabase CMS + WordPress Bridge

const ASSET_BASE = (document.currentScript && document.currentScript.src) ? new URL(".", document.currentScript.src).href : "";
const assetUrl = (p) => /^https?:\/\//.test(p) ? p : ASSET_BASE + p;
const SUPABASE_URL = "https://ruhivzdmtguzthjzlhqc.supabase.co";
const SUPABASE_KEY = "sb_publishable_lY6zbb7EkS9MkEiCcKqAeQ_nsIQm_dB";

async function sbFetch(table, query = "select=*") {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

async function sbInsert(table, payload) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

const SECTION_META = {
  red_urgent: { ar: "🔴 إشارة حمراء — قضايا لا تنتظر", en: "Red Light — Urgent Stories", descAr: "قضايا معيشة وشغل وخدمات لا تحتمل التبرير أو التأجيل.", descEn: "Material stories affecting work, wages, and daily life." },
  amber_numbers: { ar: "🟡 إشارة صفراء — الحكاية بالأرقام", en: "Amber Light — By the Numbers", descAr: "مقارنة هادئة وموثقة بين الأرقام الرسمية وواقع الشارع.", descEn: "Comparing official claims with ground reality." },
  noentry_culture_city: { ar: "⛔ ممنوع الدخول — ثقافة ورياضة ومدينة", en: "No Entry — Culture, Sports & City", descAr: "عن الشارع والسينما والكورة والتلفزيون والمساحات العامة.", descEn: "Public space, football, cinema, television, and urban life." },
  green_alternatives: { ar: "🟢 إشارة خضراء — تجارب نجحت", en: "Green Light — What Works", descAr: "تعاونيات ومبادرات شعبية وتجارب عملية نجحت على الأرض (صفر وعظ فردي).", descEn: "Proven collective and community initiatives." },
  video_audio: { ar: "🎬 فيديو وصوت", en: "Video & Audio", descAr: "ريلز قصيرة وحكايات مسموعة بالعامية المصرية وترجمة إنجليزية.", descEn: "Short vertical Reels and spoken stories." }
};

// Balanced multi-domain stories (Economy, TV/Media, Football/Culture, Time/City, Environment, Alternatives)
let STORIES = [
  {
    slug: "shrinkflation",
    section: "red_urgent",
    badgeCls: "red",
    badgeAr: "إشارة حمراء · معيشة",
    badgeEn: "RED LIGHT · LIVING",
    titleAr: "لماذا لم يعد الغلاء موجة أسعار.. بل نظام حياة؟",
    titleEn: "WHEN DID RISING PRICES STOP BEING A \"WAVE\" AND BECOME <em>the system?</em>",
    standfirstAr: "الموجة تمرّ ثم تستقر الأسعار. حين يقفز الرقم كل شهر ولا يعود أبدًا، ويصغر حجم العبوة داخل نفس الغلاف، فنحن أمام إعادة هندسة كاملة لقواعد البقاء اليومي.",
    standfirstEn: "A wave passes and prices settle. When numbers climb every month and never retreat while portions shrink inside the same wrapper, everyday survival is being redesigned.",
    image: assetUrl("assets/art_receipt_loupe.jpg"),
    slides: [assetUrl("assets/ISHARA_Slide_01_Cover_Accessible.png"), assetUrl("assets/ISHARA_Slide_02_Shrinkflation_Accessible.png"), assetUrl("assets/ISHARA_Slide_03_Final_IG.png")],
    quoteAr: "«قبل أن يرتفع الرقم في الفاتورة، تصغر الحصة داخل نفس الغلاف.»",
    quoteEn: "“Before the price climbs on the receipt, the portion shrinks inside the same wrapper.”",
    bodyAr: [
      "قبل أن تنتبه للرقم الجديد على الكاشير، تلاحظ أن عبوة الغذاء أو المنظفات نفسها صارت أخف أو أصغر. هذا ما يُعرف بالانكماش الخفي للكمية: السلة تصغر أسبوعًا بعد أسبوع بينما يظل الدخل مكانه.",
      "مع تقليص الدعم وتوسّع ضرائب الاستهلاك غير المباشرة، يمتص أصحاب الأجور الثابتة والعمالة اليومية الصدمة فورًا، بينما تعيد الشركات الكبرى التسعير خلال ساعات قليلة.",
      "التعامل مع هذه التحولات بوعظ «ترشيد المصروف» وتوفير كوب القهوة يعفي سلاسل التسعير والسياسات المالية من المساءلة، ويضع اللوم على المواطن وحده."
    ],
    evidence: ["EV-001"],
    readMin: 4,
    featured: true
  },
  {
    slug: "national-tv",
    section: "noentry_culture_city",
    badgeCls: "dark",
    badgeAr: "ممنوع الدخول · إعلام وثقافة",
    badgeEn: "NO ENTRY · MEDIA",
    titleAr: "لماذا يطفئ الناس جهاز التحكم؟ التلفزيون الذي لم يعد يراه أحد",
    titleEn: "WHY DO PEOPLE TURN OFF THE REMOTE? <em>the national TV nobody watches</em>",
    standfirstAr: "أنت لم تقاطع القنوات الوطنية بقرار سياسي؛ أنت فقط أطفأت الشاشة لأنها لم تعد تشرح لك يومك — ومع ذلك ما زلت تدفع فاتورتها مرتين.",
    standfirstEn: "You didn't boycott public television with a political statement; you turned it off because your day disappeared from the screen.",
    image: assetUrl("assets/art_tv_remote.jpg"),
    slides: [],
    quoteAr: "«الجمهور لا يهجر الشاشة لأنه ملّ الأخبار؛ يهجرها حين يرى أن يومه غير موجود فيها.»",
    quoteEn: "“Audiences don't abandon screens out of boredom—they leave when their own lives vanish from them.”",
    bodyAr: [
      "جهاز التلفزيون يعمل في الخلفية كديكور صوتي بينما تلتف العائلة حول شاشات الهواتف الصغيرة بحثًا عن معلومة أو ضحكة أو حكاية حقيقية.",
      "القنوات العامة تُموَّل من الموازنة العامة والضرائب ورسوم الكهرباء، لكن التمويل وحده لا يصنع جودة أو استقلالًا تحريريًا. ومع الهروب للمنصات التجارية، لم ننتقل إلى حرية محايدة بل إلى خوارزمية تبيع الانتباه وتغلق الدراما والرياضة خلف اشتراكات متصاعدة.",
      "إصلاح المجال العام لا يبدأ بلوم «ذوق الجمهور»، بل بحماية استقلال غرف الأخبار، وعدالة أجور العاملين فيها، وشفافية التمويل العام."
    ],
    evidence: ["EV-002", "EV-003"],
    readMin: 5
  },
  {
    slug: "encrypted-football",
    section: "noentry_culture_city",
    badgeCls: "red",
    badgeAr: "ممنوع الدخول · رياضة وشارع",
    badgeEn: "NO ENTRY · FOOTBALL",
    titleAr: "تشفير المتعة: لماذا لم تعد مباريات كرة القدم متاحة للفقراء؟",
    titleEn: "ENCRYPTED JOY: <em>how football moved behind a paywall</em>",
    standfirstAr: "من مقاعد الدرجة الثالثة وشاشات البث المفتوح إلى اشتراكات سنوية تفوق دخل أسرة كاملة: كيف تحولت أكثر لعبة شعبية في العالم إلى سلعة مشفّرة؟",
    standfirstEn: "From open broadcasts to escalating subscription packages: how the world's working-class game became a paywalled luxury.",
    image: assetUrl("assets/art_traffic_signal.jpg"),
    slides: [],
    quoteAr: "«حين تُغلق حتى الفرجة بتذكرة واشتراك، يصبح الفضاء العام امتيازًا لمن يدفع أكثر.»",
    quoteEn: "“When even joy is paywalled, the public square becomes a toll zone.”",
    bodyAr: [
      "كانت كرة القدم طقسًا جماعيًا يجمع الشارع والمقهى والبيت بلا حواجز. اليوم، تتوزع البطولات على شبكات بث حصرية ترفع أسعار اشتراكاتها عامًا بعد عام.",
      "تتقاطع احتكارات حقوق البث العالمية مع تراجع البث الأرضي المجاني، لتدفع الأسر الشابة إما إلى دفع فاتورة ترفيه لا تقدر عليها أو اللجوء لبث متقطع مزدحم بالإعلانات."
    ],
    evidence: [],
    readMin: 4
  },
  {
    slug: "right-to-rest",
    section: "amber_numbers",
    badgeCls: "amber",
    badgeAr: "مطب صناعي · الحياة والزمن",
    badgeEn: "SPEED BUMP · TIME",
    titleAr: "الحق في الكسل: لماذا تشعر بالذنب إذا نمت ثماني ساعات؟",
    titleEn: "THE RIGHT TO REST: <em>why sleeping 8 hours feels like guilt</em>",
    standfirstAr: "بين ساعات المواصلات المنهوبة، وثقافة «العمل الجانبي»، وإرهاق المتابعة الدائمة.. كيف تحوّلت الراحة الطبيعية إلى تهمة بالتقصير؟",
    standfirstEn: "Between stolen commute hours and hustle-culture pressure, how did ordinary human rest turn into guilt?",
    image: assetUrl("assets/art_traffic_signal.jpg"),
    slides: [],
    quoteAr: "«إقناع العامل أن الإرهاق دليل نجاح هو أرخص وسيلة لسرقة وقته.»",
    quoteEn: "“Convincing workers that exhaustion equals virtue is the cheapest way to steal their time.”",
    bodyAr: [
      "لا يُقاس ضغط الحياة اليومية بالجنيه والدولار فقط، بل بالساعات التي تضيع في المواصلات، والطوابير، والعمل المنزلي غير المدفوع، والعمل الإضافي لتغطية الأساسيات.",
      "الخطاب السائد يبيع للناس «تنظيم الوقت» كحل، بينما المشكلة الفعلية أن الوقت نفسه يُستنزف هيكليًا قبل أن يبدأ اليوم."
    ],
    evidence: [],
    readMin: 3
  },
  {
    slug: "toxic-air",
    section: "red_urgent",
    badgeCls: "amber",
    badgeAr: "منحنى خطر · بيئة ومدينة",
    badgeEn: "SHARP CURVE · CLIMATE",
    titleAr: "الهواء الملوث: من يختنق في الأحياء المهمشة خلف أسوار المصانع؟",
    titleEn: "TOXIC AIR: <em>who pays the climate bill first?</em>",
    standfirstAr: "موجات الحر والغبار الصناعي لا تتوزع بالتساوي على خريطة المدينة؛ الأحياء الأقل حظًا في الأشجار والخدمات تدفع الفاتورة الصحية أولًا.",
    standfirstEn: "Heatwaves and industrial emissions never fall evenly across the city map.",
    image: assetUrl("assets/art_receipt_loupe.jpg"),
    slides: [],
    quoteAr: "«العدالة البيئية تبدأ من سؤال بسيط: من يتنفس هواءً نظيفًا ومن يعيش بجوار المدخنة؟»",
    quoteEn: "“Environmental justice starts with one question: who breathes clean air and who lives beside the smokestack?”",
    bodyAr: [
      "في كل صيف تتكرر موجات الحر وانقطاعات المياه، لكن خريطة الضرر تكشف تفاوتًا طبقيًا واضحًا بين الأحياء المفتوحة الخضراء والأحياء المكدسة المجاورة للمناطق الصناعية."
    ],
    evidence: [],
    readMin: 4
  },
  {
    slug: "food-coops",
    section: "green_alternatives",
    badgeCls: "green",
    badgeAr: "إشارة خضراء · تجارب نجحت",
    badgeEn: "GREEN LIGHT · ALTERNATIVES",
    titleAr: "تعاونيات الشراء المباشر: كيف كسرت أحياء كاملة حلقات الوسطاء؟",
    titleEn: "DIRECT-BUY CO-OPS: <em>how neighborhoods broke middleman chains</em>",
    standfirstAr: "بعيدًا عن النصائح الفردية المستحيلة: تجارب حقيقية لتعاونيات استهلاكية وزراعية ربطت المزارع بالحي مباشرة وخفّضت الفاتورة.",
    standfirstEn: "Real cooperative supply experiments connecting small farmers directly with urban neighborhoods.",
    image: assetUrl("assets/art_receipt_loupe.jpg"),
    slides: [],
    quoteAr: "«التضامن المنظّم ليس شعارًا.. إنه آلية اقتصادية حقيقية تحمي الناس.»",
    quoteEn: "“Organized solidarity is not a slogan—it is a practical economic shield.”",
    bodyAr: [
      "في عدة مدن وتجارب عالمية وإقليمية، نجحت مجموعات من الجيران وصغار المنتجين في تأسيس نقاط شراء جماعي مباشر تختصر 3 إلى 4 حلقات وساطة تجارية.",
      "الدرس الأهم من هذه التجارب أن الحلول المستدامة تبدأ حين يتحول المستهلكون المعزولون إلى مجموعة منظّمة."
    ],
    evidence: [],
    readMin: 4
  }
];

const NUMBERS_DATA = {
  food: {
    img: assetUrl("assets/ISHARA_Slide_03_Final_IG.png"),
    big: "45–65%",
    headAr: "من مصروف الأسر الأقل دخلًا يذهب للغذاء والطاقة وحدهما",
    headEn: "of low-income household budgets go strictly to food & energy",
    descAr: "بينما تقيس المؤشرات العامة سلة واسعة، تدفع الأسر محدودة الدخل صدمة الأسعار مضاعفة لأن الضروريات تلتهم ثلثي دخلها.",
    bars: [
      { l: "الأسر الأقل دخلًا (غذاء وطاقة)", v: "45–65%", n: 7, c: "r" },
      { l: "الأسر الأكثر ثراءً", v: "15–25%", n: 2, c: "k" }
    ],
    src: "المصدر: تقارير البنك الدولي (World Bank) ومنظمة العمل الدولية (ILO) — قيد التدقيق الميداني EV-001"
  },
  broadcast: {
    img: assetUrl("assets/art_tv_remote.jpg"),
    big: "2×",
    headAr: "تدفع فاتورة الشاشة مرتين: رسوم عامة + اشتراكات منصات تجارية",
    headEn: "Paying twice: public levies plus commercial streaming subscriptions",
    descAr: "تمويل مستمر من الموازنة العامة وفواتير الكهرباء، بالتوازي مع انتقال الرياضة والدراما إلى منصات مدفوعة.",
    bars: [
      { l: "التمويل العام غير المباشر", v: "مستمر", n: 9, c: "r" },
      { l: "الشفافية والمساءلة العامة", v: "محدودة", n: 2, c: "a" }
    ],
    src: "المصدر: قيد التوثيق EV-002 وEV-003 في غرفة الأدلة المفتوحة"
  },
  commute: {
    img: assetUrl("assets/art_traffic_signal.jpg"),
    big: "3 س+",
    headAr: "متوسط ساعات يومية تضيع في الطريق لآلاف العاملين بالمدن الكبرى",
    headEn: "Hours lost daily in congested commutes across major cities",
    descAr: "التكلفة الحقيقية للمواصلات الرديئة ليست ثمن التذكرة فقط، بل سرقة ساعات النوم والراحة والعائلة.",
    bars: [
      { l: "وقت الطريق والانتظار", v: "مرتفع جدًا", n: 8, c: "a" },
      { l: "وقت الراحة اليومي المتبقي", v: "متآكل", n: 2, c: "r" }
    ],
    src: "المصدر: ملفات المدينة والزمن (قيد التوسيع بمشاركات القراء)"
  }
};

let EVIDENCE = [
  { code: "EV-001", sign: "RED-STOP", dossier: "ملف الغلاء (الشريحة 03)", claim: "حصة الغذاء والطاقة 45–65% من إنفاق الأسر الأقل دخلًا", source: "World Bank & ILO + مسح ميداني", status: "قيد التحقق", date: "2026-12-24" },
  { code: "EV-002", sign: "NO-ENTRY", dossier: "ملف التلفزيون الوطني", claim: "تمويل القنوات العامة من الموازنة والضرائب ورسوم الكهرباء", source: "الحساب الختامي + قوانين البث", status: "قيد التحقق", date: "2026-12-24" },
  { code: "EV-003", sign: "WORK-ZONE", dossier: "ملف التلفزيون الوطني", claim: "تحول المشاهدة نحو الهواتف والمنصات التجارية", source: "DataReportal / شهادات ميدانية", status: "تقدير أولي", date: "2026-12-24" }
];

let CHANGELOG = [
  { date: "2026-12-26", type: "إطلاق V3", target: "واجهة إشارة الشعبية ولوحة التحكم CMS", text: "توحيد خطوط الموقع (Milan Display + Readex Pro + Palestine)، اعتماد السلوغان «إشارة.. طريقك على فين؟» ولوجو اللافتة المعينة (Concept C)، وفتح لوحة النشر الحية على Supabase." },
  { date: "2026-12-24", type: "قيد تدقيق", target: "ملف الغلاء (EV-001)", text: "فتح قيد مطابقة رسمية للنسبة 45–65% وربطها بمصادر سلة الإنفاق قبل النشر النهائي." },
  { date: "2026-12-24", type: "معجم وأسلوب", target: "دليل التحرير", text: "توحيد صياغة «السوق تحمي» معجميًا عبر كافة الملفات." }
];

let currentLang = "ar";
let activeSection = "all";
let searchQuery = "";
let readerFontSize = 18.5;

function getFilteredStories() {
  return STORIES.filter(s => {
    const matchSec = activeSection === "all" || s.section === activeSection;
    const blob = `${s.titleAr} ${s.titleEn || ""} ${s.standfirstAr} ${s.badgeAr}`.toLowerCase();
    const matchQ = !searchQuery || blob.includes(searchQuery.toLowerCase());
    return matchSec && matchQ;
  });
}

function renderFrontPage() {
  const list = getFilteredStories();
  const leadBox = document.getElementById("frontLeadSpread");
  const gridBox = document.getElementById("storiesGrid");

  if (list.length === 0) {
    leadBox.innerHTML = `<p style="padding:2rem 0;">لا توجد موضوعات مطابقة لهذا البحث حاليًا.</p>`;
    gridBox.innerHTML = "";
    return;
  }

  const lead = list[0];
  const rail = list.slice(1, 3);
  const rest = list.slice(3);

  leadBox.innerHTML = `
    <article class="lead-main">
      <span class="sign-badge ${lead.badgeCls}">${currentLang === "ar" ? lead.badgeAr : lead.badgeEn}</span>
      <h1 class="h-milan">${currentLang === "ar" ? lead.titleAr : lead.titleEn.replace(/<[^>]+>/g, "")}</h1>
      <p class="en-subhead">${lead.titleEn || ""}</p>
      <img class="lead-img" src="${lead.image}" alt="${lead.titleAr}" />
      <p class="lead-excerpt">${currentLang === "ar" ? lead.standfirstAr : (lead.standfirstEn || lead.standfirstAr)}</p>
      <div class="lead-meta">${lead.readMin} دقائق قراءة · ${lead.evidence?.length ? "مرتبط بغرفة الأدلة (" + lead.evidence.join(", ") + ")" : "ملف حي مفتوح"}</div>
      <button class="solid-btn" type="button" data-open-story="${lead.slug}">${currentLang === "ar" ? "اقرأ التحقيق كاملًا" : "Read Full Story"}</button>
    </article>
    <aside class="lead-rail">
      ${rail.map(s => `
        <article class="rail-story">
          <img src="${s.image}" alt="${s.titleAr}" />
          <div>
            <span class="sign-badge ${s.badgeCls}">${currentLang === "ar" ? s.badgeAr : s.badgeEn}</span>
            <h2 class="h-milan">${currentLang === "ar" ? s.titleAr : s.titleEn.replace(/<[^>]+>/g, "")}</h2>
            <p>${currentLang === "ar" ? s.standfirstAr : (s.standfirstEn || s.standfirstAr)}</p>
            <button class="link-action" type="button" data-open-story="${s.slug}">${currentLang === "ar" ? "اقرأ القصة ←" : "Read Story →"}</button>
          </div>
        </article>
      `).join("")}
    </aside>
  `;

  gridBox.innerHTML = rest.map(s => `
    <article class="story-card">
      <img src="${s.image}" alt="${s.titleAr}" />
      <div><span class="sign-badge ${s.badgeCls}">${currentLang === "ar" ? s.badgeAr : s.badgeEn}</span></div>
      <h3 class="h-milan">${currentLang === "ar" ? s.titleAr : s.titleEn.replace(/<[^>]+>/g, "")}</h3>
      <p>${currentLang === "ar" ? s.standfirstAr : (s.standfirstEn || s.standfirstAr)}</p>
      <div class="card-foot">
        <span class="mono-dim">${s.readMin} min</span>
        <button class="link-action" type="button" data-open-story="${s.slug}">${currentLang === "ar" ? "اقرأ المزيد ←" : "Read →"}</button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll("[data-open-story]").forEach(btn => {
    btn.onclick = () => openStoryReader(btn.dataset.openStory);
  });
}

function renderNumbers(key = "food") {
  const d = NUMBERS_DATA[key];
  const bars = d.bars.map(b => {
    let segs = "";
    for (let i = 0; i < 10; i++) segs += `<span class="${i < b.n ? b.c : ""}"></span>`;
    return `<div style="margin:1rem 0;"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:0.9rem;"><span>${b.l}</span><span style="color:var(--sig-red)">${b.v}</span></div><div class="seg-meter">${segs}</div></div>`;
  }).join("");
  document.getElementById("numbersStage").innerHTML = `
    <div><img src="${d.img}" alt="" /></div>
    <div>
      <div class="big-num">${d.big}</div>
      <h3 class="h-milan" style="font-size:1.55rem;margin:0 0 0.6rem;">${currentLang === "ar" ? d.headAr : d.headEn}</h3>
      <p style="margin:0;color:var(--ink-soft);">${d.descAr}</p>
      ${bars}
      <p style="font-size:0.84rem;color:var(--ink-soft);border-top:1px solid var(--rule-hair);padding-top:0.7rem;margin:1rem 0 0;">${d.src}</p>
    </div>
  `;
}

function openStoryReader(slug) {
  const s = STORIES.find(x => x.slug === slug);
  if (!s) return;
  document.getElementById("readerBadge").textContent = currentLang === "ar" ? s.badgeAr : s.badgeEn;
  document.getElementById("readerBadge").className = `sign-badge ${s.badgeCls}`;
  const evItems = EVIDENCE.filter(e => (s.evidence || []).includes(e.code));
  const slidesHtml = (s.slides && s.slides.length)
    ? `<div class="reader-slides">${s.slides.map(u => `<img src="${u}" alt=""/>`).join("")}</div>`
    : `<img src="${s.image}" alt="" style="width:100%;max-height:420px;object-fit:cover;border:1px solid var(--rule);margin:1rem 0;"/>`;

  document.getElementById("readerContent").innerHTML = `
    <h1>${s.titleAr}</h1>
    <p class="en-subhead">${s.titleEn || ""}</p>
    <p style="font-weight:600;color:var(--ink-soft);">${s.standfirstAr}</p>
    ${slidesHtml}
    ${(s.bodyAr || []).map(p => `<p>${p}</p>`).join("")}
    ${s.quoteAr ? `<blockquote class="reader-quote">${s.quoteAr}<div style="font-family:var(--font-serif-en);font-style:italic;font-size:1rem;color:var(--ink-soft);direction:ltr;text-align:left;margin-top:0.35rem;">${s.quoteEn || ""}</div></blockquote>` : ""}
    <details class="layer2-box">
      <summary>مصادر وأرقام هذا الملف — للباحثين والصحفيين (الطبقة الثانية)</summary>
      <div style="margin-top:0.85rem;">
        ${evItems.length ? evItems.map(e => `<p style="margin:0.4rem 0;"><strong>${e.code}</strong> (${e.status}): ${e.claim} — <em>${e.source}</em></p>`).join("") : `<p style="margin:0.4rem 0;">ملف حي مفتوح — يمكنك المساهمة بمصادر أو وثائق عبر زر «ابعتلنا إشارة».</p>`}
        <p style="margin-top:0.75rem;"><button type="button" class="link-action" onclick="exportEvidenceCsv()">تنزيل بيانات الأدلة CSV ←</button></p>
      </div>
    </details>
  `;
  document.getElementById("readerModal").classList.remove("hidden");
}

function openUtility(title, html) {
  document.getElementById("utilityTitle").textContent = title;
  document.getElementById("utilityBody").innerHTML = html;
  document.getElementById("utilityModal").classList.remove("hidden");
}

window.exportEvidenceCsv = () => {
  const h = "evidence_code,sign,dossier,claim,source,status,date";
  const rows = EVIDENCE.map(e => [e.code, e.sign, e.dossier, e.claim, e.source, e.status, e.date].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
  const b = new Blob(["\uFEFF" + [h, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = "ishara-open-evidence.csv";
  a.click();
};

function openCmsDashboard() {
  openUtility("لوحة التحكم والنشر — إشارة CMS + جسر WordPress", `
    <div class="cms-tabs">
      <button type="button" class="ntab active" id="tabNewPost">نشر مقال / تحقيق جديد (Supabase)</button>
      <button type="button" class="ntab" id="tabWpBridge">ربط ومزامنة WordPress</button>
    </div>
    <div id="cmsPanelNew">
      <form id="cmsPublishForm" class="clean-form" style="border:none;padding:0;">
        <label><span>العنوان العربي</span><input name="title_ar" required placeholder="مثال: لماذا يختفي الرصيف من شوارع المدينة؟"/></label>
        <label><span>العنوان الإنجليزي (اختياري)</span><input name="title_en" placeholder="Why Are Sidewalks Disappearing?"/></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.8rem;">
          <label><span>القسم والإشارة</span>
            <select name="section">
              <option value="red_urgent">🔴 إشارة حمراء · قضايا لا تنتظر</option>
              <option value="amber_numbers">🟡 إشارة صفراء · الحكاية بالأرقام</option>
              <option value="noentry_culture_city">⛔ ممنوع الدخول · ثقافة ورياضة ومدينة</option>
              <option value="green_alternatives">🟢 إشارة خضراء · تجارب نجحت</option>
              <option value="video_audio">🎬 فيديو وصوت</option>
            </select>
          </label>
          <label><span>كود الإشارة</span>
            <select name="sign_code">
              <option value="RED-STOP">RED-STOP</option>
              <option value="AMBER-CHECK">AMBER-CHECK</option>
              <option value="NO-ENTRY">NO-ENTRY</option>
              <option value="GREEN-GO">GREEN-GO</option>
              <option value="TURN-LEFT">TURN-LEFT</option>
              <option value="DETOUR">DETOUR</option>
              <option value="SPEED-BUMP">SPEED-BUMP</option>
              <option value="SHARP-CURVE">SHARP-CURVE</option>
            </select>
          </label>
        </div>
        <label><span>مقدمة قصيرة (Standfirst)</span><textarea name="standfirst_ar" rows="2" required></textarea></label>
        <label><span>نص المقال الكامل (كل فقرة في سطر)</span><textarea name="body_ar" rows="5" required></textarea></label>
        <label><span>اقتباس بارز (اختياري)</span><input name="pull_quote_ar" placeholder="«جملة قوية قابلة للمشاركة»"/></label>
        <label><span>رابط صورة الغلاف (اختياري)</span><input name="cover_image_url" placeholder="https://... أو اتركه فارغًا للصورة الافتراضية"/></label>
        <button type="submit" class="solid-btn">نشر المقال فورًا على الموقع</button>
        <p id="cmsStatus" class="form-msg"></p>
      </form>
    </div>
    <div id="cmsPanelWp" class="hidden">
      <p style="margin-top:0;">اربط أي موقع <strong>WordPress</strong> عبر REST API (بمجرد إنشاء موقعك على WordPress.com أو استضافة خاصة) لسحب المقالات المنشورة وعرضها مباشرة داخل تصميم «إشارة» الموحّد:</p>
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:1rem;">
        <input id="wpUrlInput" type="url" placeholder="https://your-site.wordpress.com" style="flex:1;padding:0.65rem;border:1px solid var(--rule);background:var(--paper-card);color:var(--ink);"/>
        <button type="button" id="wpFetchBtn" class="solid-btn">سحب أحدث المقالات من WordPress</button>
      </div>
      <div id="wpResult" style="font-size:0.9rem;color:var(--ink-soft);">جاهز للربط عبر نقطة <code>/wp-json/wp/v2/posts</code> القياسية.</div>
    </div>
  `);

  document.getElementById("tabNewPost").onclick = () => {
    document.getElementById("cmsPanelNew").classList.remove("hidden");
    document.getElementById("cmsPanelWp").classList.add("hidden");
    document.getElementById("tabNewPost").classList.add("active");
    document.getElementById("tabWpBridge").classList.remove("active");
  };
  document.getElementById("tabWpBridge").onclick = () => {
    document.getElementById("cmsPanelWp").classList.remove("hidden");
    document.getElementById("cmsPanelNew").classList.add("hidden");
    document.getElementById("tabWpBridge").classList.add("active");
    document.getElementById("tabNewPost").classList.remove("active");
  };

  document.getElementById("cmsPublishForm").onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const st = document.getElementById("cmsStatus");
    st.textContent = "جاري النشر إلى قاعدة بيانات Supabase...";
    const slug = "story-" + Date.now();
    try {
      await sbInsert("articles", {
        slug,
        section: fd.get("section"),
        sign_code: fd.get("sign_code"),
        title_ar: fd.get("title_ar"),
        title_en: fd.get("title_en") || "",
        standfirst_ar: fd.get("standfirst_ar"),
        body_ar: fd.get("body_ar"),
        pull_quote_ar: fd.get("pull_quote_ar") || "",
        cover_image_url: fd.get("cover_image_url") || assetUrl("assets/art_traffic_signal.jpg"),
        status: "published"
      });
      STORIES.unshift({
        slug,
        section: fd.get("section"),
        badgeCls: fd.get("section") === "green_alternatives" ? "green" : (fd.get("section") === "amber_numbers" ? "amber" : "red"),
        badgeAr: SECTION_META[fd.get("section")]?.ar || "إشارة",
        badgeEn: SECTION_META[fd.get("section")]?.en || "ISHARA",
        titleAr: fd.get("title_ar"),
        titleEn: fd.get("title_en") || "",
        standfirstAr: fd.get("standfirst_ar"),
        bodyAr: String(fd.get("body_ar")).split(/\n+/).filter(Boolean),
        quoteAr: fd.get("pull_quote_ar") || "",
        image: fd.get("cover_image_url") || assetUrl("assets/art_traffic_signal.jpg"),
        readMin: 4
      });
      renderFrontPage();
      st.textContent = "تم النشر بنجاح! المقال ظهر الآن على الصفحة الأولى ومُحفوظ في Supabase.";
      e.target.reset();
    } catch (err) {
      st.textContent = "تعذر الحفظ المباشر: " + err.message;
    }
  };

  document.getElementById("wpFetchBtn").onclick = async () => {
    const base = (document.getElementById("wpUrlInput").value || "").replace(/\/+$/, "");
    const out = document.getElementById("wpResult");
    if (!base) { out.textContent = "أدخل رابط موقع WordPress أولًا."; return; }
    out.textContent = "جاري جلب المقالات من WordPress...";
    try {
      const r = await fetch(`${base}/wp-json/wp/v2/posts?per_page=5&_embed`);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const posts = await r.json();
      for (const p of posts) {
        const cleanText = (p.excerpt?.rendered || "").replace(/<[^>]+>/g, "").trim();
        STORIES.unshift({
          slug: "wp-" + p.id,
          section: "red_urgent",
          badgeCls: "red",
          badgeAr: "WordPress · منشور متزامن",
          badgeEn: "WORDPRESS SYNC",
          titleAr: (p.title?.rendered || "").replace(/<[^>]+>/g, ""),
          titleEn: "",
          standfirstAr: cleanText,
          bodyAr: [(p.content?.rendered || "").replace(/<[^>]+>/g, "").trim()],
          image: p._embedded?.["wp:featuredmedia"]?.[0]?.source_url || assetUrl("assets/art_traffic_signal.jpg"),
          readMin: 4
        });
      }
      renderFrontPage();
      out.textContent = `تم سحب ومزامنة ${posts.length} مقالات من WordPress بنجاح إلى الواجهة!`;
    } catch (e) {
      out.textContent = "لم نتمكن من القراءة من هذا الرابط (" + e.message + "). تأكد أن الموقع عام ويدعم WP REST API.";
    }
  };
}

// Section Navigation
function selectSection(sec) {
  activeSection = sec;
  document.querySelectorAll(".snav-item").forEach(b => b.classList.toggle("active", b.dataset.sec === sec));
  const bar = document.getElementById("sectionContextBar");
  if (sec === "all") {
    bar.classList.add("hidden");
  } else if (SECTION_META[sec]) {
    document.getElementById("contextTitle").textContent = currentLang === "ar" ? SECTION_META[sec].ar : SECTION_META[sec].en;
    document.getElementById("contextDesc").textContent = currentLang === "ar" ? SECTION_META[sec].descAr : SECTION_META[sec].descEn;
    bar.classList.remove("hidden");
  }
  if (sec === "video_audio") {
    document.getElementById("media-hub").scrollIntoView({ behavior: "smooth" });
  } else {
    renderFrontPage();
  }
}

document.getElementById("signalNav").addEventListener("click", e => {
  const btn = e.target.closest(".snav-item");
  if (btn) selectSection(btn.dataset.sec);
});
document.querySelectorAll("[data-sec-jump]").forEach(a => a.onclick = () => selectSection(a.dataset.secJump));
document.querySelector("[data-section-link='all']").onclick = () => selectSection("all");

document.getElementById("numTabs").addEventListener("click", e => {
  if (!e.target.classList.contains("ntab")) return;
  document.querySelectorAll("#numTabs .ntab").forEach(b => b.classList.remove("active"));
  e.target.classList.add("active");
  renderNumbers(e.target.dataset.key);
});

// Search, Theme, Language, Reader Controls
document.getElementById("searchToggle").onclick = () => document.getElementById("searchBar").classList.toggle("hidden");
document.getElementById("globalSearch").oninput = e => { searchQuery = e.target.value; renderFrontPage(); };
document.getElementById("clearSearch").onclick = () => { searchQuery = ""; document.getElementById("globalSearch").value = ""; renderFrontPage(); };
document.getElementById("themeToggle").onclick = () => {
  const h = document.documentElement;
  const next = h.dataset.theme === "paper" ? "obsidian" : "paper";
  h.dataset.theme = next;
  document.getElementById("themeToggle").textContent = next === "obsidian" ? (currentLang === "ar" ? "الوضع الورقي" : "Paper Mode") : (currentLang === "ar" ? "الوضع الداكن" : "Dark Mode");
};
document.getElementById("langToggle").onclick = () => {
  currentLang = currentLang === "ar" ? "en" : "ar";
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-ar][data-en]").forEach(el => { el.textContent = el.dataset[currentLang]; });
  renderFrontPage();
  renderNumbers(document.querySelector("#numTabs .ntab.active")?.dataset.key || "food");
};
document.getElementById("fontUp").onclick = () => { readerFontSize = Math.min(24, readerFontSize + 1.5); document.documentElement.style.setProperty("--reader-size", readerFontSize + "px"); };
document.getElementById("fontDown").onclick = () => { readerFontSize = Math.max(15, readerFontSize - 1.5); document.documentElement.style.setProperty("--reader-size", readerFontSize + "px"); };
document.getElementById("copyStoryLink").onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(location.href).catch(() => {}); };

document.querySelectorAll("[data-close-modal]").forEach(el => el.onclick = () => document.getElementById("readerModal").classList.add("hidden"));
document.querySelectorAll("[data-close-utility]").forEach(el => el.onclick = () => document.getElementById("utilityModal").classList.add("hidden"));

// Footer Layer 2 Modals
document.getElementById("openEvidenceDrawer").onclick = () => openUtility("غرفة الأدلة والبيانات المفتوحة (للباحثين والصحفيين)", `
  <p style="margin-top:0;">كل رقم منشور في إشارة مربوط بدليل مفتوح قابل للتدقيق والتنزيل والاقتباس:</p>
  <div style="margin-bottom:1rem;display:flex;gap:0.6rem;flex-wrap:wrap;">
    <button type="button" class="solid-btn" onclick="exportEvidenceCsv()">تنزيل CSV مفتوح</button>
    <a href="https://github.com/mahmoudhashem89-collab/ishara-open-evidence" target="_blank" rel="noopener" class="tool-btn" style="text-decoration:none;display:inline-flex;align-items:center;">مستودع GitHub الكامل</a>
  </div>
  ${EVIDENCE.map(e => `<div style="padding:0.9rem 0;border-top:1px solid var(--rule-hair);"><strong>${e.code} · ${e.dossier}</strong> (${e.status})<div style="margin:0.3rem 0;">${e.claim}</div><small style="color:var(--ink-soft);">${e.source} · ${e.date}</small></div>`).join("")}
`);

document.getElementById("openTransparencyDrawer").onclick = () => openUtility("من نحن · ميثاق الاستقلال والجدار الناري", `
  <p style="margin-top:0;"><strong>إشارة | ISHARA</strong> منصة صحفية استقصائية وتحليلية شعبية مستقلة، تنحاز للبشر وتوثيق الوقائع المادية في كل مجالات الحياة اليومية.</p>
  <ul style="line-height:1.9;">
    <li>استقلال تحريري كامل: لا يحق لأي مانح أو شريك مراجعة أي عنوان أو نص قبل النشر أو بعده.</li>
    <li>حظر التمويل المشروط أو الحكومي أو تبرعات الشركات الخاضعة لتحقيقات المنصة.</li>
    <li>سقف التنويع: لا تتجاوز جهة مانحة واحدة 40% من الميزانية السنوية بعد عام التأسيس.</li>
    <li>حق الرد مكفول وموثق علنًا متى استند لوثائق ملموسة.</li>
  </ul>
`);

document.getElementById("openChangelogDrawer").onclick = () => openUtility("سجل التصحيحات والتعديلات وحق الرد (لا محو صامت)", `
  ${CHANGELOG.map(c => `<div style="padding:0.9rem 0;border-bottom:1px solid var(--rule-hair);"><div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--sig-red);font-weight:700;">${c.date} — ${c.type} — ${c.target}</div><p style="margin:0.35rem 0 0;">${c.text}</p></div>`).join("")}
`);

const openGuide = () => openUtility("دليل إشارات المرور الصحفية الـ 12 — إزاي تقرأ إشارة؟", `
  <p style="margin-top:0;">كل موضوع في إشارة يحمل علامة مرور صحفية تقولك فورًا نوع القضية وزاوية القراءة:</p>
  <ul style="line-height:1.95;">
    <li>🔴 <strong>إشارة حمراء (قِف):</strong> أزمة معيشية أو احتكار أو قضية لا تحتمل التبرير.</li>
    <li>🟡 <strong>إشارة صفراء (تدقيق):</strong> مقارنة الأرقام الرسمية بالواقع الميداني.</li>
    <li>🟢 <strong>إشارة خضراء (انطلق):</strong> تجارب جماعية وتعاونيات وبدائل نجحت على الأرض.</li>
    <li>⬅️ <strong>انعطف يسارًا:</strong> قراءة الخبر من زاوية العمال والأجور والناس.</li>
    <li>➡️ <strong>انعطف يمينًا:</strong> تشريح خطاب السوق والخصخصة بأرقام أرباحهم.</li>
    <li>⛔ <strong>ممنوع الدخول:</strong> خصخصة الفضاء العام، السينما، الكورة، والمعلومات.</li>
    <li>↪️ <strong>تحويلة:</strong> الترند المصنوع الذي يصرف الأنظار عن قرار صامت.</li>
    <li>🛑 <strong>طريق مغلق:</strong> تفنيد مواعظ الحلول الفردية بالحساب والأرقام.</li>
    <li>⚠️ <strong>منحنى خطر:</strong> إنذار بيئي ومناخي وتلوث يضرب المهمشين أولًا.</li>
    <li>〰️ <strong>مطب صناعي:</strong> الساعات المنهوبة في المواصلات والطوابير والرعاية غير المدفوعة.</li>
    <li>✚ <strong>تقاطع طرق:</strong> المرآة الأممية — نفس الآلية من القاهرة للعالم.</li>
    <li>🚧 <strong>منطقة عمل:</strong> ملف حي مفتوح لمشاركات القراء وتحديثاته العلنية.</li>
  </ul>
`);
document.getElementById("openGuideModalBtn").onclick = openGuide;
document.getElementById("openGuideFooterBtn").onclick = openGuide;
document.getElementById("openCmsBtn").onclick = openCmsDashboard;
if (location.hash === "#admin") openCmsDashboard();

// Citizen Tip Form (Supabase RLS)
document.getElementById("tipForm").onsubmit = async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const fb = document.getElementById("formFeedback");
  fb.textContent = "جاري الإرسال بأمان...";
  try {
    await sbInsert("citizen_submissions", {
      category: fd.get("category"),
      city_region: fd.get("city_region") || null,
      submission_text: fd.get("submission_text"),
      metadata_scrubbed_confirmed: Boolean(fd.get("metadata_scrubbed"))
    });
    fb.textContent = "شكرًا لك — وصلت إشارتك بأمان إلى غرفة التحرير (محمية بـ Supabase RLS).";
    e.target.reset();
  } catch (_) {
    fb.textContent = "تعذر الاتصال الآن — حاول مجددًا بعد لحظات.";
  }
};

// Hydrate live articles & evidence from Supabase
async function hydrateLive() {
  try {
    const [arts, ev] = await Promise.all([
      sbFetch("articles", "select=*&status=eq.published&order=published_at.desc"),
      sbFetch("evidence_items", "select=*&order=evidence_code.asc")
    ]);
    if (Array.isArray(arts) && arts.length) {
      for (const a of arts) {
        if (!STORIES.some(s => s.slug === a.slug)) {
          STORIES.unshift({
            slug: a.slug,
            section: a.section,
            badgeCls: a.section === "green_alternatives" ? "green" : (a.section === "amber_numbers" ? "amber" : "red"),
            badgeAr: SECTION_META[a.section]?.ar || "إشارة",
            badgeEn: SECTION_META[a.section]?.en || "ISHARA",
            titleAr: a.title_ar,
            titleEn: a.title_en || "",
            standfirstAr: a.standfirst_ar,
            bodyAr: String(a.body_ar || "").split(/\n+/).filter(Boolean),
            quoteAr: a.pull_quote_ar || "",
            image: a.cover_image_url || assetUrl("assets/art_traffic_signal.jpg"),
            readMin: a.read_minutes || 4,
            evidence: a.evidence_codes || []
          });
        }
      }
      renderFrontPage();
    }
    if (Array.isArray(ev) && ev.length) {
      EVIDENCE = ev.map(r => ({ code: r.evidence_code, sign: r.sign_code, dossier: r.dossier_label, claim: r.claim_ar, source: r.primary_source, status: r.verification_status, date: r.captured_at }));
    }
  } catch (_) {}
}

renderFrontPage();
renderNumbers("food");
hydrateLive();
