import { l, type Service } from "./types";

export const services: Service[] = [
  {
    id: "import", icon: "ship",
    title: l("Pharmaceutical Import", "واردات ادویه", "د درملو واردات"),
    short: l("Bringing quality medicines from international manufacturers to Afghanistan.", "آوردن ادویه باکیفیت از تولیدکنندگان بین‌المللی به افغانستان.", "له نړیوالو تولیدوونکو افغانستان ته د باکیفیته درملو راوړل."),
    detail: l("We coordinate the import of medicines from our manufacturing partners in Russia, Egypt and Turkey, from document review and ordering to shipping and customs clearance.", "ما واردات ادویه را از شرکای تولیدی خود در روسیه، مصر و ترکیه هماهنگ می‌کنیم؛ از بررسی اسناد و سفارش تا حمل و ترخیص گمرکی.", "موږ په روسیه، مصر او ترکیه کې له خپلو تولیدي شریکانو د درملو واردات همغږي کوو؛ د اسنادو له کتنې او فرمایش څخه تر لېږد او ګمرکي ترخیص پورې."),
  },
  {
    id: "export", icon: "send",
    title: l("Pharmaceutical Export", "صادرات ادویه", "د درملو صادرات"),
    short: l("Export activity in medicines as part of our licensed trading scope.", "فعالیت صادراتی در بخش ادویه در چارچوب جواز تجارتی شرکت.", "د شرکت د سوداګریز جواز په چوکاټ کې د درملو په برخه کې صادراتي فعالیت."),
    detail: l("Afghan Tolo operates in both the import and export of medicines. Partners interested in export cooperation can reach our commercial team to discuss requirements.", "افغان طلوع در هر دو بخش واردات و صادرات ادویه فعالیت دارد. شرکای علاقه‌مند به همکاری صادراتی می‌توانند برای بحث روی نیازمندی‌ها با تیم تجارتی ما تماس بگیرند.", "افغان طلوع د درملو په وارداتو او صادراتو دواړو کې فعالیت کوي. هغه شریکان چې صادراتي همکارۍ سره علاقه لري کولی شي زموږ له سوداګریز ټیم سره اړیکه ونیسي."),
  },
  {
    id: "equipment", icon: "stethoscope",
    title: l("Medical Equipment Supply", "تأمین تجهیزات طبی", "د طبي تجهیزاتو برابرول"),
    short: l("Import and export of medical equipment for the healthcare sector.", "واردات و صادرات تجهیزات طبی برای بخش صحت.", "د روغتیا سکتور لپاره د طبي تجهیزاتو واردات او صادرات."),
    detail: l("Alongside medicines, the company trades in medical equipment and works to supply items that meet recognized standards and the needs of healthcare institutions.", "در کنار ادویه، شرکت در بخش تجهیزات طبی نیز فعالیت دارد و تلاش می‌کند اقلامی مطابق معیارهای معتبر و نیاز مراکز صحی عرضه کند.", "د درملو تر څنګ، شرکت د طبي تجهیزاتو په برخه کې هم فعالیت کوي او هڅه کوي داسې توکي وړاندې کړي چې له معتبرو معیارونو او د روغتیايي مرکزونو له اړتیاوو سره سم وي."),
  },
  {
    id: "distribution", icon: "truck",
    title: l("Pharmaceutical Distribution", "توزیع ادویه", "د درملو وېش"),
    short: l("Moving products from our Kabul warehouse to authorised pharmacies and hospitals.", "انتقال محصولات از گدام مرکزی کابل به دواخانه‌ها و شفاخانه‌های مجاز.", "د کابل له مرکزي ګدام څخه مجازو درملتونونو او روغتونونو ته د محصولاتو لېږد."),
    detail: l("Orders are prepared on a first-expired, first-out basis and passed to provincial representatives and authorised customers with delivery records.", "سفارش‌ها بر اساس اصل «اول انقضا، اول خروج» آماده و با سند تحویل به نمایندگان ولایتی و مشتریان مجاز سپرده می‌شود.", "فرمایشونه د «لومړی ختمېدونکی، لومړی وتونکی» اصل پر اساس چمتو او د تحویلۍ له سند سره ولایتي استازو او مجازو پېرودونکو ته سپارل کیږي."),
  },
  {
    id: "wholesale", icon: "boxes",
    title: l("Wholesale Business Cooperation", "همکاری عمده‌فروشی", "عمده پلور همکاري"),
    short: l("Bulk supply for licensed pharmacies and wholesalers.", "عرضه عمده برای دواخانه‌ها و عمده‌فروشان مجاز.", "د مجازو درملتونونو او عمده پلورونکو لپاره عمده عرضه."),
    detail: l("Licensed pharmacies and wholesalers can request availability, place bulk orders and follow up deliveries with our sales team.", "دواخانه‌ها و عمده‌فروشان مجاز می‌توانند موجودی را استعلام، سفارش عمده ثبت و تحویل را با تیم فروش ما پیگیری کنند.", "مجاز درملتونونه او عمده پلورونکي کولی شي شتون وپوښتي، عمده فرمایش ورکړي او تحویلي زموږ له پلور ټیم سره تعقیب کړي."),
  },
  {
    id: "manufacturers", icon: "factory",
    title: l("Manufacturer Partnerships", "همکاری با تولیدکنندگان", "له تولیدوونکو سره همکاري"),
    short: l("A reliable bridge between international manufacturers and the Afghan market.", "پلی مطمئن میان تولیدکنندگان بین‌المللی و بازار افغانستان.", "د نړیوالو تولیدوونکو او د افغانستان د بازار ترمنځ یو ډاډمن پل."),
    detail: l("We work with manufacturers on product registration, demand planning and market introduction. Manufacturers can share their country, product categories and supply capacity to begin a conversation.", "ما با تولیدکنندگان در بخش ثبت محصول، پیش‌بینی تقاضا و معرفی به بازار همکاری می‌کنیم. تولیدکنندگان می‌توانند کشور، دسته محصولات و ظرفیت عرضه خود را برای آغاز گفتگو شریک سازند.", "موږ له تولیدوونکو سره د محصول د ثبت، د تقاضا د وړاندوینې او بازار ته د معرفي په برخه کې همکاري کوو. تولیدوونکي کولی شي خپل هېواد، د محصولاتو کټګورۍ او د عرضې ظرفیت د خبرو د پیل لپاره شریک کړي."),
  },
  {
    id: "healthcare", icon: "hospital",
    title: l("Healthcare Supply Solutions", "راه‌حل‌های تأمین برای مراکز صحی", "د روغتیايي مرکزونو لپاره د برابرولو حل لارې"),
    short: l("Working with major hospitals to provide quality medicines at affordable prices.", "همکاری با شفاخانه‌های بزرگ برای ارائه ادویه باکیفیت با قیمت مناسب.", "له لویو روغتونونو سره همکاري تر څو باکیفیته درمل په مناسبه بیه وړاندې شي."),
    detail: l("We collaborate with hospitals and health centres so that people have access to quality medicines at affordable prices.", "ما با شفاخانه‌ها و مراکز صحی همکاری می‌کنیم تا مردم به ادویه باکیفیت با قیمت مناسب دسترسی داشته باشند.", "موږ له روغتونونو او روغتیايي مرکزونو سره همکاري کوو تر څو خلک باکیفیته درملو ته په مناسبه بیه لاسرسی ولري."),
  },
  {
    id: "b2b", icon: "handshake",
    title: l("Business-to-Business Inquiries", "استعلام‌های تجارتی", "سوداګریزې پوښتنې"),
    short: l("A clear route for dealership, product and partnership requests.", "مسیر روشن برای درخواست نمایندگی، محصول و همکاری.", "د استازولۍ، محصول او همکارۍ د غوښتنو لپاره روښانه لار."),
    detail: l("We are looking for partners across all provinces. Send us your request and our team will follow it up with you directly.", "ما در تمام ولایات به دنبال شریک هستیم. درخواست خود را بفرستید تا تیم ما مستقیماً با شما پیگیری کند.", "موږ په ټولو ولایتونو کې د شریکانو په لټه کې یو. خپله غوښتنه راولېږئ تر څو زموږ ټیم یې نېغ په نېغه له تاسو سره تعقیب کړي."),
  },
];
