import { l, type L } from "./types";

// Business-network content, taken from the company's planning documents and
// Pharmasyntez partnership announcement. No active representatives are listed.

export const importPath: L[] = [
  l("Manufacturer", "تولیدکننده", "تولیدوونکی"),
  l("Document review and registration", "ارزیابی اسناد و ثبت", "د اسنادو ارزونه او ثبت"),
  l("Contract and order", "قرارداد و سفارش", "قرارداد او فرمایش"),
  l("International shipping", "حمل بین‌المللی", "نړیوال لېږد"),
  l("Customs and clearance", "گمرک و ترخیص", "ګمرک او ترخیص"),
  l("Quarantine and quality check", "قرنطین و بررسی کیفیت", "قرنطین او د کیفیت کتنه"),
  l("Release to the central warehouse", "آزادسازی گدام مرکزی", "مرکزي ګدام ته خوشې کول"),
];

export const domesticPath: L[] = [
  l("Kabul central warehouse", "گدام مرکزی کابل", "د کابل مرکزي ګدام"),
  l("Order and financial approval", "سفارش و تأیید مالی", "فرمایش او مالي تایید"),
  l("Preparation, first-expired first-out", "آماده‌سازی بر اساس FEFO", "د FEFO پر اساس چمتووالی"),
  l("Transfer to the representative", "انتقال به نماینده", "استازي ته لېږد"),
  l("Authorised pharmacy or hospital", "دواخانه یا شفاخانه مجاز", "مجاز درملتون یا روغتون"),
];

export const partnerTypes: { icon: string; title: L; text: L }[] = [
  { icon: "hospital", title: l("Hospitals and health centres", "شفاخانه‌ها و مراکز صحی", "روغتونونه او روغتیايي مرکزونه"), text: l("Institutional cooperation and supply requests.", "همکاری سازمانی و استعلام.", "سازماني همکاري او پوښتنې.") },
  { icon: "store", title: l("Pharmacies and licensed wholesalers", "دواخانه‌ها و عمده‌فروشان مجاز", "درملتونونه او مجاز عمده پلورونکي"), text: l("Availability requests, bulk orders and delivery follow-up.", "درخواست موجودی، سفارش عمده و پیگیری تحویل.", "د شتون غوښتنه، عمده فرمایش او د تحویلۍ تعقیب.") },
  { icon: "stethoscope", title: l("Specialist doctors", "داکتران متخصص", "متخصص ډاکټران"), text: l("Scientific meetings and approved product information.", "ملاقات علمی و معلومات تأییدشده محصول.", "علمي ناستې او د محصول تایید شوي معلومات.") },
  { icon: "globe", title: l("International partners", "شرکای بین‌المللی", "نړیوال شریکان"), text: l("Registration coordination, demand planning and market feedback.", "هماهنگی ثبت، پیش‌بینی تقاضا و گزارش بازار.", "د ثبت همغږي، د تقاضا وړاندوینه او د بازار راپور.") },
];

export const zones: { name: L; provinces: L }[] = [
  { name: l("Central", "مرکز", "مرکز"), provinces: l("Kabul, Parwan, Kapisa, Panjshir, Maidan Wardak, Logar", "کابل، پروان، کاپیسا، پنجشیر، میدان وردک، لوگر", "کابل، پروان، کاپیسا، پنجشیر، میدان وردګ، لوګر") },
  { name: l("East", "شرق", "ختیځ"), provinces: l("Nangarhar, Laghman, Kunar, Nuristan", "ننگرهار، لغمان، کنر، نورستان", "ننګرهار، لغمان، کونړ، نورستان") },
  { name: l("South-East", "جنوب شرق", "سویل ختیځ"), provinces: l("Paktia, Paktika, Khost, Ghazni", "پکتیا، پکتیکا، خوست، غزنی", "پکتیا، پکتیکا، خوست، غزني") },
  { name: l("South", "جنوب", "سویل"), provinces: l("Kandahar, Helmand, Zabul, Uruzgan", "کندهار، هلمند، زابل، ارزگان", "کندهار، هلمند، زابل، ارزګان") },
  { name: l("West", "غرب", "لویدیځ"), provinces: l("Herat, Farah, Badghis, Ghor, Nimroz", "هرات، فراه، بادغیس، غور، نیمروز", "هرات، فراه، بادغیس، غور، نیمروز") },
  { name: l("North", "شمال", "شمال"), provinces: l("Balkh, Jawzjan, Faryab, Sar-e Pol, Samangan", "بلخ، جوزجان، فاریاب، سرپل، سمنگان", "بلخ، جوزجان، فاریاب، سرپل، سمنګان") },
  { name: l("North-East", "شمال شرق", "شمال ختیځ"), provinces: l("Kunduz, Takhar, Badakhshan, Baghlan", "کندز، تخار، بدخشان، بغلان", "کندز، تخار، بدخشان، بغلان") },
  { name: l("Central Highlands", "ارتفاعات مرکزی", "مرکزي لوړې سیمې"), provinces: l("Bamyan, Daykundi", "بامیان، دایکندی", "بامیان، دایکندي") },
];

export const dealerSteps: L[] = [
  l("Application", "درخواست", "غوښتنه"),
  l("Licence and capacity review", "بررسی جواز و ظرفیت", "د جواز او ظرفیت کتنه"),
  l("Site evaluation", "ارزیابی محل", "د ځای ارزونه"),
  l("Contract", "قرارداد", "قرارداد"),
  l("Training", "آموزش", "روزنه"),
  l("Start of activity", "آغاز فعالیت", "د فعالیت پیل"),
  l("Periodic evaluation", "ارزیابی دوره‌ای", "دوره‌یي ارزونه"),
];
