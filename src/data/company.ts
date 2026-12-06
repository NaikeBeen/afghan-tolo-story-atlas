import { l, type L, type Leader } from "./types";

// Verified company information supplied by Afghan Tolo. The Dari text is the
// authoritative source; English and Pashto are translations of it.

export const company = {
  name: l("Afghan Tolo Trading Company", "شرکت تجارتی افغان طلوع", "افغان طلوع سوداګریز شرکت"),
  shortName: l("Afghan Tolo", "افغان طلوع", "افغان طلوع"),
  founded: 2004,
  tagline: l("Quality, Trust, Health", "کیفیت، باور، سلامت", "کیفیت، باور، سلامت"),
  phone: "+93 777 281 567",
  phoneHref: "tel:+93777281567",
  whatsappHref: "https://wa.me/93777281567",
  email: "info@afghantolo.com",
  website: "afghantolo.com",
  address: l("Kabul, Afghanistan", "کابل، افغانستان", "کابل، افغانستان"),
};

export const about: { paragraphs: L[]; mission: L; vision: L; values: L[] } = {
  paragraphs: [
    l(
      "Afghan Tolo Trading Company is a registered company officially licensed to operate in Afghanistan. It commenced its commercial activities in 2004.",
      "شرکت تجارتی افغان طلوع (Afghan Tolo Trading Company) یکی از شرکت‌های ثبت‌شده و دارای جواز رسمی فعالیت در افغانستان است که فعالیت تجارتی خود را در سال ۲۰۰۴ میلادی آغاز نموده است.",
      "افغان طلوع سوداګریز شرکت په افغانستان کې یو ثبت شوی او د رسمي جواز لرونکی شرکت دی چې خپل سوداګریز فعالیت یې په ۲۰۰۴ میلادي کال کې پیل کړی دی.",
    ),
    l(
      "Drawing on its experience, commitment, and understanding of the Afghan market, the company operates in the import and export of medicines and medical equipment, striving to provide products and services aligned with recognized standards and the needs of the country's healthcare sector.",
      "این شرکت با تکیه بر تجربه، تعهد و شناخت نیازهای بازار افغانستان، در زمینه واردات و صادرات ادویه و تجهیزات طبی فعالیت می‌نماید و تلاش دارد محصولات و خدمات خود را مطابق معیارهای معتبر و نیازمندی‌های بخش صحت در کشور عرضه کند.",
      "دا شرکت د تجربې، ژمنتیا او د افغانستان د بازار د اړتیاوو د پېژندنې پر بنسټ، د درملو او طبي تجهیزاتو د وارداتو او صادراتو په برخه کې فعالیت کوي او هڅه کوي خپل محصولات او خدمتونه د معتبرو معیارونو او د هېواد د روغتیا سکتور د اړتیاوو سره سم وړاندې کړي.",
    ),
    l(
      "Recognizing the importance of access to quality medicines and medical equipment, Afghan Tolo continually works to establish partnerships with reputable domestic and international manufacturers, suppliers, and business partners to support the availability of reliable and standardized products.",
      "افغان طلوع با درک اهمیت دسترسی به ادویه و تجهیزات طبی باکیفیت، همواره در تلاش است تا از طریق همکاری با تولیدکنندگان، عرضه‌کنندگان و شرکای معتبر داخلی و بین‌المللی، زمینه تأمین محصولات معیاری و قابل اعتماد را فراهم سازد.",
      "افغان طلوع د باکیفیته درملو او طبي تجهیزاتو ته د لاسرسي د اهمیت په درک سره، تل هڅه کوي چې له معتبرو کورنیو او نړیوالو تولیدوونکو، عرضه کوونکو او شریکانو سره د همکارۍ له لارې د معیاري او د باور وړ محصولاتو د برابرولو زمینه برابره کړي.",
    ),
  ],
  vision: l(
    "To become one of Afghanistan's trusted and reputable companies in the trade and supply of medicines and medical equipment, with a focus on quality, credibility, and the development of lasting business partnerships.",
    "تبدیل‌شدن به یکی از شرکت‌های معتبر و قابل اعتماد در عرصه تجارت و تأمین ادویه و تجهیزات طبی در افغانستان، با تمرکز بر کیفیت، اعتبار و توسعه همکاری‌های تجارتی.",
    "په افغانستان کې د درملو او طبي تجهیزاتو د سوداګرۍ او برابرولو په ډګر کې په یوه معتبر او د باور وړ شرکت بدلېدل، پر کیفیت، اعتبار او د سوداګریزو همکاریو پر پراختیا تمرکز سره.",
  ),
  mission: l(
    "To supply quality medicines and medical equipment, establish lasting business relationships, and contribute to improving healthcare institutions' and communities' access to essential healthcare products.",
    "تأمین و عرضه ادویه و تجهیزات طبی باکیفیت، ایجاد روابط پایدار با شرکای تجارتی و کمک به بهبود دسترسی مراکز صحی و جامعه به محصولات مورد نیاز بخش صحت.",
    "د باکیفیته درملو او طبي تجهیزاتو برابرول او وړاندې کول، له سوداګریزو شریکانو سره د دوامدارو اړیکو جوړول او د روغتیا سکتور اړینو محصولاتو ته د روغتیايي مرکزونو او ټولنې د لاسرسي په ښه والي کې مرسته.",
  ),
  values: [
    l("Quality and credibility in product supply", "کیفیت و اعتبار در عرضه محصولات", "د محصولاتو په وړاندې کولو کې کیفیت او اعتبار"),
    l("Honesty and transparency in business transactions", "صداقت و شفافیت در معاملات تجارتی", "په سوداګریزو معاملو کې صداقت او روڼتیا"),
    l("Commitment to responsibility and customer satisfaction", "تعهد به مسئولیت‌پذیری و رضایت مشتریان", "مسؤلیت منلو او د پېرودونکو رضایت ته ژمنتیا"),
    l("Professional collaboration with domestic and international partners", "همکاری حرفه‌ای با شرکای داخلی و بین‌المللی", "له کورنیو او نړیوالو شریکانو سره مسلکي همکاري"),
    l("Continuous improvement and service development", "تلاش مستمر برای توسعه و بهبود خدمات", "د خدمتونو د پراختیا او ښه والي لپاره دوامداره هڅه"),
  ],
};

export const leaders: Leader[] = [
  {
    id: "chairman",
    name: l("Haji Seyed Nasim Banuri", "الحاج سید نسیم بنوری", "الحاج سید نسیم بنوري"),
    role: l("Chairman", "رئیس شرکت", "د شرکت رئیس"),
    department: l("Executive Leadership", "رهبری شرکت", "د شرکت رهبري"),
    initials: "SN",
    messageTitle: l("Message from the Chairman", "پیام رئیس شرکت", "د شرکت د رئیس پیغام"),
    message: [
      l(
        "At Afghan Tolo Trading Company, we believe that a company's credibility stems from the quality of its work, honesty in business transactions, and the trust of its customers.",
        "در شرکت تجارتی افغان طلوع، باور ما بر این است که اعتبار یک شرکت از کیفیت کار، صداقت در معاملات و اعتماد مشتریان آن سرچشمه می‌گیرد.",
        "په افغان طلوع سوداګریز شرکت کې زموږ باور دا دی چې د یوه شرکت اعتبار د هغه د کار له کیفیت، په معاملو کې له صداقت او د پېرودونکو له باور څخه سرچینه اخلي.",
      ),
      l(
        "Our goal is to establish lasting business relationships, supply quality products, and provide reliable services in the fields of medicines and medical equipment.",
        "هدف ما ایجاد روابط پایدار تجارتی، عرضه محصولات باکیفیت و ارائه خدمات قابل اعتماد در بخش ادویه و تجهیزات طبی است.",
        "زموږ موخه د دوامدارو سوداګریزو اړیکو جوړول، د باکیفیته محصولاتو وړاندې کول او د درملو او طبي تجهیزاتو په برخه کې د باور وړ خدمتونو وړاندې کول دي.",
      ),
      l(
        "We are committed to advancing our commercial activities and serving Afghan society through a clear vision, responsible management, and collaboration with reputable domestic and international partners.",
        "ما متعهد هستیم با دیدگاه روشن، مدیریت مسئولانه و همکاری با شرکای معتبر داخلی و بین‌المللی، در راستای توسعه فعالیت‌های تجارتی و خدمت به جامعه افغانستان گام برداریم.",
        "موږ ژمن یو چې د روښانه لیدلوري، مسؤلانه مدیریت او له معتبرو کورنیو او نړیوالو شریکانو سره د همکارۍ له لارې، د سوداګریزو فعالیتونو د پراختیا او د افغانستان ټولنې ته د خدمت په لور ګام واخلو.",
      ),
    ],
    signoff: l("Chairman, Afghan Tolo Trading Company", "رئیس شرکت تجارتی افغان طلوع", "د افغان طلوع سوداګریز شرکت رئیس"),
  },
  {
    id: "vice-chairman",
    name: l("Haji Mohammad Aziz Fazli", "حاجی محمد عزیز فضلی", "حاجي محمد عزیز فضلي"),
    role: l("Vice Chairman", "معاون شرکت", "د شرکت مرستیال"),
    department: l("Executive Leadership", "رهبری شرکت", "د شرکت رهبري"),
    initials: "MA",
    messageTitle: l("Message from the Vice Chairman", "پیام معاون شرکت", "د شرکت د مرستیال پیغام"),
    message: [
      l(
        "At Afghan Tolo, we believe sustainable success depends on quality, responsibility, and customer satisfaction.",
        "ما در افغان طلوع باور داریم که موفقیت پایدار در گرو کیفیت، مسئولیت‌پذیری و جلب رضایت مشتریان است.",
        "موږ په افغان طلوع کې باور لرو چې دوامداره بریا په کیفیت، مسؤلیت منلو او د پېرودونکو په رضایت پورې تړلې ده.",
      ),
      l(
        "We continually strive to strengthen commercial partnerships, improve product supply processes, and adhere to applicable standards in order to provide reliable and effective services.",
        "تلاش ما همواره بر این است تا با تقویت همکاری‌های تجارتی، بهبود روند عرضه محصولات و رعایت معیارهای لازم، خدماتی قابل اعتماد و مؤثر ارائه نماییم.",
        "زموږ هڅه تل دا ده چې د سوداګریزو همکاریو د پیاوړتیا، د محصولاتو د عرضې د بهیر د ښه والي او د اړینو معیارونو د مراعاتولو له لارې د باور وړ او اغېزمن خدمتونه وړاندې کړو.",
      ),
      l(
        "We are committed to expanding our company's activities and developing opportunities for collaboration with healthcare institutions, commercial organizations, and domestic and international partners.",
        "ما به توسعه فعالیت‌های شرکت و ایجاد فرصت‌های همکاری با نهادهای صحی، شرکت‌های تجارتی و شرکای داخلی و بین‌المللی متعهد هستیم.",
        "موږ د شرکت د فعالیتونو پراختیا او له روغتیايي بنسټونو، سوداګریزو شرکتونو او کورنیو او نړیوالو شریکانو سره د همکارۍ د فرصتونو رامنځته کولو ته ژمن یو.",
      ),
    ],
    signoff: l("Vice Chairman, Afghan Tolo Trading Company", "معاون شرکت تجارتی افغان طلوع", "د افغان طلوع سوداګریز شرکت مرستیال"),
  },
];

/** How quality is looked after along the supply path (from the company's own planning documents). */
export const qualitySteps: { title: L; text: L }[] = [
  {
    title: l("Choosing manufacturers", "انتخاب تولیدکننده", "د تولیدوونکي ټاکل"),
    text: l("We review a manufacturer's licence and product documents before a product is introduced.", "پیش از معرفی هر محصول، جواز تولیدکننده و اسناد محصول بررسی می‌شود.", "د هر محصول له معرفي مخکې د تولیدوونکي جواز او د محصول اسناد کتل کیږي."),
  },
  {
    title: l("Import and registration", "واردات و امور ثبت", "واردات او ثبت"),
    text: l("Imports are coordinated in line with regulations, with shipping and batch documents checked for each consignment.", "واردات مطابق مقررات هماهنگ می‌شود و اسناد حمل و بچ هر محموله بررسی می‌گردد.", "واردات د مقرراتو سره سم همغږي کیږي او د هرې محمولې د لېږد او بچ اسناد کتل کیږي."),
  },
  {
    title: l("Storage", "نگهداری", "ساتنه"),
    text: l("Batch numbers and expiry dates are recorded, and stock is released on a first-expired, first-out basis.", "شماره بچ و تاریخ انقضا ثبت می‌شود و اقلام بر اساس اصل «اول انقضا، اول خروج» آماده می‌گردد.", "د بچ شمېره او د پای نېټه ثبتیږي او توکي د «لومړی ختمېدونکی، لومړی وتونکی» اصل پر اساس چمتو کیږي."),
  },
  {
    title: l("Distribution", "توزیع", "وېش"),
    text: l("Products move to authorised pharmacies and hospitals with delivery records and transport suited to the product.", "محصولات با سند تحویل و شرایط حمل متناسب، به دواخانه‌ها و شفاخانه‌های مجاز انتقال می‌یابد.", "محصولات د تحویلۍ له سند او مناسبو لېږد شرایطو سره مجازو درملتونونو او روغتونونو ته لېږدول کیږي."),
  },
];
