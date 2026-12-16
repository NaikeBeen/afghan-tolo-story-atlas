import { l, type L } from "./types";

// Wording added in the final completion stage. Statements about operations stay general
// until the company confirms the details; nothing here is a certification or a measured figure.

export const fx = {
  home: {
    actEyebrow: l("What we do", "فعالیت ما", "زموږ فعالیت"),
    actTitle: l("Importing and distributing medicines", "واردات و توزیع ادویه", "د درملو واردات او وېش"),
    capEyebrow: l("Capabilities", "توانمندی‌ها", "وړتیاوې"),
    capTitle: l("Credentials, quality and distribution", "اسناد، کیفیت و توزیع", "اسناد، کیفیت او وېش"),
  },
  catalog: {
    download: l("Download Product Catalog", "دانلود کاتالوگ محصولات", "د محصولاتو کتلاک ډاونلوډ کړئ"),
    preparing: l("Preparing catalog…", "در حال تهیه کاتالوگ…", "کتلاک چمتو کیږي…"),
    pdfNote: l("PDF, in English", "PDF، به زبان انگلیسی", "PDF، په انګلیسي ژبه"),
    failed: l("The catalog could not be prepared. Please try again.", "کاتالوگ تهیه نشد. لطفاً دوباره کوشش کنید.", "کتلاک چمتو نه شو. مهرباني وکړئ بیا هڅه وکړئ."),
    none: l("The catalog will be available once products are published.", "کاتالوگ پس از نشر محصولات در دسترس خواهد بود.", "کتلاک به د محصولاتو له خپرېدو وروسته شتون ولري."),
    registration: l("Registration information", "معلومات ثبت", "د ثبت معلومات"),
    storage: l("Storage requirements", "شرایط نگهداری", "د ساتنې شرایط"),
  },
  docs: {
    sample: l("Sample document", "سند نمونه", "نمونه‌یي سند"),
    demoOnly: l("Demonstration only", "صرف برای نمایش", "یوازې د ښودنې لپاره"),
    watermark: l("SAMPLE — NOT AN OFFICIAL DOCUMENT", "نمونه — سند رسمی نیست", "نمونه — رسمي سند نه دی"),
    download: l("Download", "دانلود", "ډاونلوډ"),
    language: l("Language", "زبان", "ژبه"),
    pendingNote: l("Official documents will be published here after management approval. The sample above only shows how they will appear.", "اسناد رسمی پس از منظوری مدیریت در این‌جا نشر خواهد شد. نمونه بالا تنها شکل نمایش آن‌ها را نشان می‌دهد.", "رسمي اسناد به د مدیریت له منظورۍ وروسته دلته خپاره شي. پورتنۍ نمونه یوازې د هغوی د ښودلو بڼه ښيي."),
    langs: { en: l("English", "انگلیسی", "انګلیسي"), fa: l("Dari", "دری", "دري"), ps: l("Pashto", "پشتو", "پښتو") } as Record<string, L>,
  },
  clients: {
    demo: l("Demonstration partner", "شریک نمونه", "نمونه‌یي شریک"),
    demoNote: l("Entries marked as demonstration partners are samples that show the layout. They are not customers or partners of the company and will be replaced before publication.", "مواردی که با عنوان شریک نمونه نشانی شده‌اند، صرفاً برای نمایش شکل صفحه است. این‌ها مشتری یا شریک شرکت نیستند و پیش از نشر جایگزین می‌شوند.", "هغه موارد چې د نمونه‌یي شریک په نوم نښه شوي، یوازې د پاڼې د بڼې د ښودلو لپاره دي. دا د شرکت پېرودونکي یا شریکان نه دي او له خپرېدو مخکې به بدل شي."),
    replace: l("Sample — replace before publication", "نمونه — پیش از نشر جایگزین شود", "نمونه — له خپرېدو مخکې بدل شي"),
    samples: [
      { category: "manufacturer", name: l("Demonstration Manufacturer", "تولیدکننده نمونه", "نمونه‌یي تولیدوونکی"), text: l("Layout sample for a manufacturer profile. Not a partner of Afghan Tolo.", "نمونه چیدمان پروفایل تولیدکننده. شریک افغان طلوع نیست.", "د تولیدوونکي د پروفایل بڼه. د افغان طلوع شریک نه دی.") },
      { category: "supplier", name: l("Demonstration Supplier", "عرضه‌کننده نمونه", "نمونه‌یي عرضه کوونکی"), text: l("Layout sample for an international supplier. Not a supplier to Afghan Tolo.", "نمونه چیدمان عرضه‌کننده بین‌المللی. عرضه‌کننده افغان طلوع نیست.", "د نړیوال عرضه کوونکي بڼه. د افغان طلوع عرضه کوونکی نه دی.") },
      { category: "hospital", name: l("Demonstration Hospital", "شفاخانه نمونه", "نمونه‌یي روغتون"), text: l("Layout sample for a hospital profile. Not a customer of Afghan Tolo.", "نمونه چیدمان پروفایل شفاخانه. مشتری افغان طلوع نیست.", "د روغتون د پروفایل بڼه. د افغان طلوع پېرودونکی نه دی.") },
      { category: "pharmacy", name: l("Demonstration Pharmacy", "دواخانه نمونه", "نمونه‌یي درملتون"), text: l("Layout sample for a pharmacy profile. Not a customer of Afghan Tolo.", "نمونه چیدمان پروفایل دواخانه. مشتری افغان طلوع نیست.", "د درملتون د پروفایل بڼه. د افغان طلوع پېرودونکی نه دی.") },
    ],
    country: l("Country", "کشور", "هېواد"),
    partnership: l("Partnership type", "نوع همکاری", "د همکارۍ ډول"),
    categories: {
      manufacturer: l("Pharmaceutical manufacturer", "تولیدکننده ادویه", "د درملو تولیدوونکی"),
      supplier: l("International supplier", "عرضه‌کننده بین‌المللی", "نړیوال عرضه کوونکی"),
      domestic_partner: l("Domestic business partner", "شریک تجارتی داخلی", "کورنی سوداګریز شریک"),
      clinic: l("Clinic", "کلینیک", "کلینیک"),
      other: l("Other healthcare institution", "سایر نهادهای صحی", "نور روغتیايي بنسټونه"),
    } as Record<string, L>,
  },
  org: {
    listed: l("Information pending", "معلومات در انتظار", "معلومات په تمه"),
    listedNote: l("Position listed — employee information pending", "بست درج‌شده — معلومات کارمند در انتظار", "درج شوی بست — د کارکوونکي معلومات په تمه"),
    executive: l("Executive leadership", "رهبری شرکت", "د شرکت رهبري"),
  },
  contact: {
    hours: l("Working hours", "ساعات کاری", "کاري ساعتونه"),
    social: l("Social media", "شبکه‌های اجتماعی", "ټولنیزې رسنۍ"),
    pending: l("Information will be updated", "معلومات به‌روز خواهد شد", "معلومات به تازه شي"),
    directions: l("Get directions", "مسیریابی", "لارښوونه ترلاسه کړئ"),
    office: l("Central office", "دفتر مرکزی", "مرکزي دفتر"),
    exact: l("Exact office address", "آدرس دقیق دفتر", "د دفتر دقیقه پته"),
  },
  sci: {
    typesTitle: l("Our medical and scientific activities", "فعالیت‌های طبی و علمی ما", "زموږ طبي او علمي فعالیتونه"),
    newsTitle: l("News and announcements", "اخبار و اعلامیه‌ها", "خبرونه او اعلامیې"),
    newsText: l("Company news and official announcements are published on the news page.", "اخبار شرکت و اعلامیه‌های رسمی در صفحه اخبار نشر می‌شود.", "د شرکت خبرونه او رسمي اعلامیې د خبرونو په پاڼه کې خپریږي."),
    emptyText: l("Company activities and scientific events will be published here.", "فعالیت‌های شرکت و برنامه‌های علمی در این‌جا نشر خواهد شد.", "د شرکت فعالیتونه او علمي پروګرامونه به دلته خپاره شي."),
    types: [
      { id: "meeting", title: l("Medical and scientific meetings", "ملاقات‌های طبی و علمی", "طبي او علمي ناستې"), text: l("Meetings and professional discussions with specialist doctors.", "ملاقات‌ها و گفتگوهای مسلکی با داکتران متخصص.", "له متخصصو ډاکټرانو سره ناستې او مسلکي خبرې.") },
      { id: "seminar", title: l("Scientific seminars", "سمینارهای علمی", "علمي سیمینارونه"), text: l("Seminars and medical or pharmaceutical events.", "سمینارها و برنامه‌های طبی و دوایی.", "سیمینارونه او طبي یا دوایي پروګرامونه.") },
      { id: "cooperation", title: l("Healthcare sector cooperation", "همکاری با بخش صحت", "له روغتیا سکتور سره همکاري"), text: l("Cooperation with healthcare institutions.", "همکاری با نهادهای صحی.", "له روغتیايي بنسټونو سره همکاري.") },
      { id: "activity", title: l("Company activities", "فعالیت‌های شرکت", "د شرکت فعالیتونه"), text: l("Activities the company takes part in or organizes.", "فعالیت‌هایی که شرکت در آن سهم می‌گیرد یا برگزار می‌کند.", "هغه فعالیتونه چې شرکت پکې برخه اخلي یا یې تنظیموي.") },
    ],
    categories: {
      cooperation: l("Healthcare sector cooperation", "همکاری با بخش صحت", "له روغتیا سکتور سره همکاري"),
      activity: l("Company activity", "فعالیت شرکت", "د شرکت فعالیت"),
    } as Record<string, L>,
  },
  quality: {
    current: l("General practice", "رویه عمومی", "عمومي کړنه"),
    pending: l("Details pending confirmation", "جزئیات در انتظار تأیید", "جزئیات د تایید په تمه"),
    note: l("This page describes the company's general approach. It is not a certification. Technical details are published only after the company confirms them.", "این صفحه رویکرد عمومی شرکت را شرح می‌دهد و تصدیق‌نامه نیست. جزئیات تخنیکی تنها پس از تأیید شرکت نشر می‌شود.", "دا پاڼه د شرکت عمومي تګلاره بیانوي او تصدیق لیک نه دی. تخنیکي جزئیات یوازې د شرکت له تایید وروسته خپریږي."),
    reportIntro: l("Use the form below to report a product quality concern, a damaged or expired product, a storage or transport concern, a general complaint or any other product-related issue. Each report is reviewed by the responsible company team.", "برای گزارش نگرانی درباره کیفیت محصول، محصول آسیب‌دیده یا تاریخ‌گذشته، نگرانی درباره نگهداری یا انتقال، شکایت عمومی یا هر موضوع دیگر مرتبط با محصول، از فورم زیر استفاده کنید. هر گزارش توسط تیم مسئول شرکت بررسی می‌شود.", "د محصول د کیفیت د اندېښنې، زیانمن شوي یا نېټه تېر شوي محصول، د ساتنې یا لېږد د اندېښنې، عمومي شکایت یا د محصول اړوند بلې هرې موضوع د راپور لپاره لاندې فورمه وکاروئ. هر راپور د شرکت د مسؤل ټیم لخوا څېړل کیږي."),
    reportCta: l("Go to the complaint form", "رفتن به فورم شکایت", "د شکایت فورمې ته"),
    areas: [
      { pending: false, title: l("Product quality and supplier selection", "کیفیت محصول و انتخاب عرضه‌کننده", "د محصول کیفیت او د عرضه کوونکي ټاکل"), text: l("A manufacturer's licence and product documents are reviewed before a product is introduced.", "پیش از معرفی هر محصول، جواز تولیدکننده و اسناد محصول بررسی می‌شود.", "د هر محصول له معرفي مخکې د تولیدوونکي جواز او د محصول اسناد کتل کیږي.") },
      { pending: false, title: l("Storage conditions and product handling", "شرایط نگهداری و رسیدگی به محصول", "د ساتنې شرایط او د محصول سمبالښت"), text: l("Products are to be stored and handled according to the conditions the manufacturer states on the packaging.", "محصولات باید مطابق شرایطی که تولیدکننده روی بسته‌بندی درج کرده نگهداری و جابه‌جا شود.", "محصولات باید د هغو شرایطو سره سم وساتل او سمبال شي چې تولیدوونکي پر بسته‌بندۍ لیکلي دي.") },
      { pending: true, title: l("Warehouse temperature monitoring", "نظارت بر حرارت گدام", "د ګدام د تودوخې څارنه"), text: l("Storage temperature matters for medicine quality. The company's monitoring arrangements will be described here once confirmed.", "حرارت نگهداری برای کیفیت ادویه مهم است. ترتیبات نظارتی شرکت پس از تأیید در این‌جا شرح داده می‌شود.", "د ساتنې تودوخه د درملو د کیفیت لپاره مهمه ده. د شرکت د څارنې ترتیبات به له تایید وروسته دلته بیان شي.") },
      { pending: true, title: l("Humidity monitoring", "نظارت بر رطوبت", "د رطوبت څارنه"), text: l("Humidity can affect packaging and product stability. The company's monitoring arrangements will be described here once confirmed.", "رطوبت می‌تواند بر بسته‌بندی و ثبات محصول اثر بگذارد. ترتیبات نظارتی شرکت پس از تأیید در این‌جا شرح داده می‌شود.", "رطوبت کولای شي پر بسته‌بندۍ او د محصول پر ثبات اغېز وکړي. د شرکت د څارنې ترتیبات به له تایید وروسته دلته بیان شي.") },
      { pending: false, title: l("Product expiry-date monitoring", "نظارت بر تاریخ انقضا", "د پای نېټې څارنه"), text: l("Expiry dates are recorded, and stock is released on a first-expired, first-out basis.", "تاریخ انقضا ثبت می‌شود و اقلام بر اساس اصل «اول انقضا، اول خروج» عرضه می‌گردد.", "د پای نېټه ثبتیږي او توکي د «لومړی ختمېدونکی، لومړی وتونکی» اصل پر اساس عرضه کیږي.") },
      { pending: true, title: l("Inventory management", "مدیریت موجودی", "د موجودۍ مدیریت"), text: l("Stock is prepared for orders from the central warehouse in Kabul. Details of the inventory system will be published once confirmed.", "اقلام برای سفارش‌ها از گدام مرکزی کابل آماده می‌شود. جزئیات سیستم موجودی پس از تأیید نشر خواهد شد.", "توکي د فرمایشونو لپاره د کابل له مرکزي ګدام څخه چمتو کیږي. د موجودۍ د سیستم جزئیات به له تایید وروسته خپاره شي.") },
      { pending: false, title: l("Product traceability and batch information", "ردیابی محصول و معلومات بچ", "د محصول تعقیب او د بچ معلومات"), text: l("Shipping and batch documents are checked for each consignment, and batch numbers are recorded.", "اسناد حمل و بچ هر محموله بررسی و شماره بچ ثبت می‌شود.", "د هرې محمولې د لېږد او بچ اسناد کتل کیږي او د بچ شمېره ثبتیږي.") },
      { pending: false, title: l("Transportation and distribution handling", "انتقال و توزیع", "لېږد او وېش"), text: l("Products move to authorised pharmacies and hospitals with delivery records and transport suited to the product.", "محصولات با سند تحویل و شرایط حمل متناسب، به دواخانه‌ها و شفاخانه‌های مجاز انتقال می‌یابد.", "محصولات د تحویلۍ له سند او مناسبو لېږد شرایطو سره مجازو درملتونونو او روغتونونو ته لېږدول کیږي.") },
      { pending: false, title: l("Product complaints and customer feedback", "شکایات محصول و نظر مشتریان", "د محصول شکایتونه او د پېرودونکو نظر"), text: l("Complaints and feedback can be sent through the online form. Each one is reviewed by the responsible company team.", "شکایات و نظرها از طریق فورم آنلاین ارسال می‌شود و هر مورد توسط تیم مسئول شرکت بررسی می‌گردد.", "شکایتونه او نظرونه د آنلاین فورمې له لارې لېږل کیږي او هر یو د شرکت د مسؤل ټیم لخوا څېړل کیږي.") },
      { pending: true, title: l("Damaged, expired or questionable products", "محصولات آسیب‌دیده، تاریخ‌گذشته یا مشکوک", "زیانمن شوي، نېټه تېر شوي یا شکمن محصولات"), text: l("A product that does not match its documents is not released until quality review is complete. The detailed handling procedure will be published once confirmed.", "محصول نامطابق با اسناد تا تکمیل بررسی کیفیت عرضه نمی‌شود. طرزالعمل مفصل رسیدگی پس از تأیید نشر خواهد شد.", "هغه محصول چې له اسنادو سره سم نه وي، د کیفیت د کتنې تر بشپړېدو پورې نه عرضه کیږي. د سمبالښت مفصله کړنلاره به له تایید وروسته خپره شي.") },
    ],
  },
};
