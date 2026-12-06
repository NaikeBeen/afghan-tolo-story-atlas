import farmameropen from "@/assets/farmameropen.jpg.asset.json";
import losartan from "@/assets/losartan.jpg.asset.json";
import rameZithro from "@/assets/rame-zithro.jpg.asset.json";
import rivaclav from "@/assets/rivaclav.jpg.asset.json";
import { l, type Category, type CountryId, type FormId, type L, type Manufacturer, type Product } from "./types";

// Catalog data. Everything here comes from the packaging and company material
// supplied by Afghan Tolo; no prices, stock levels or medical claims are invented.

export const categories: Category[] = [
  { id: "analgesics", name: l("Analgesics", "مسکن‌ها", "درد ضد درمل"), blurb: l("Pain relief medicines", "ادویه تسکین درد", "د درد د آرامولو درمل") },
  { id: "antibiotics", name: l("Antibiotics", "انتی‌بیوتیک‌ها", "انټي بیوټیکونه"), blurb: l("Anti-infective medicines", "ادویه ضد انتان", "د انتان ضد درمل") },
  { id: "antifungal", name: l("Antifungal", "ضد فنگس", "د فنګس ضد"), blurb: l("Antifungal medicines", "ادویه ضد فنگس", "د فنګس ضد درمل") },
  { id: "cardiovascular", name: l("Cardiovascular", "قلب و عروق", "زړه او رګونه"), blurb: l("Heart and circulation", "قلب و دوران خون", "زړه او د وینې دوران") },
  { id: "multivitamins", name: l("Multivitamins", "مولتی‌ویتامین‌ها", "ملټي ویټامینونه"), blurb: l("Vitamins and supplements", "ویتامین‌ها و مکمل‌ها", "ویټامینونه او مکملونه") },
  { id: "uncategorized", name: l("Uncategorized", "دسته‌بندی‌نشده", "بې کټګورۍ"), blurb: l("Other products", "سایر محصولات", "نور محصولات") },
];

export const countries: Record<CountryId, L> = {
  russia: l("Russia", "روسیه", "روسیه"),
  egypt: l("Egypt", "مصر", "مصر"),
  turkey: l("Turkey", "ترکیه", "ترکیه"),
};

export const forms: Record<FormId, L> = {
  tablet: l("Film-coated tablets", "تابلیت پوش‌دار", "پوښ لرونکي ټابلیټونه"),
  injection: l("Powder for injection", "پودر برای زرق", "د پیچکارۍ پوډر"),
};

export const manufacturers: Manufacturer[] = [
  {
    id: "pharmasyntez",
    name: "Pharmasyntez",
    legalName: "Pharmasyntez-Tyumen LLC",
    country: "russia",
    description: l(
      "A Russian pharmaceutical manufacturer with medicines across several therapeutic areas. Afghan Tolo imports Pharmasyntez products from Russia to Afghanistan and offers dealership opportunities in all provinces.",
      "تولیدکننده ادویه در روسیه با محصولاتی در بخش‌های مختلف تداوی. افغان طلوع محصولات فارماسینتیز را از روسیه به افغانستان وارد می‌کند و در تمام ولایات فرصت نمایندگی ارائه می‌نماید.",
      "په روسیه کې د درملو تولیدوونکی چې د درملنې په بېلابېلو برخو کې محصولات لري. افغان طلوع د فارماسینتیز محصولات له روسیې افغانستان ته واردوي او په ټولو ولایتونو کې د استازولۍ فرصتونه وړاندې کوي.",
    ),
    focus: l("Injectable antibiotics and cardiovascular medicines", "انتی‌بیوتیک‌های زرقی و ادویه قلبی", "د پیچکارۍ انټي بیوټیکونه او د زړه درمل"),
  },
  {
    id: "rameda",
    name: "Rameda",
    country: "egypt",
    description: l(
      "An Egyptian pharmaceutical manufacturer. Afghan Tolo presents Rameda products to the Afghan market.",
      "تولیدکننده ادویه در مصر. افغان طلوع محصولات رامیدا را به بازار افغانستان معرفی می‌کند.",
      "په مصر کې د درملو تولیدوونکی. افغان طلوع د رامیدا محصولات د افغانستان بازار ته وړاندې کوي.",
    ),
    focus: l("Oral antibiotics", "انتی‌بیوتیک‌های خوراکی", "خوراکي انټي بیوټیکونه"),
  },
  {
    id: "riva",
    name: "RIVA Pharma",
    legalName: "Riva Pharma S.A.E",
    country: "egypt",
    description: l(
      "An Egyptian pharmaceutical manufacturer. Afghan Tolo presents RIVA Pharma products to the Afghan market.",
      "تولیدکننده ادویه در مصر. افغان طلوع محصولات ریوا فارما را به بازار افغانستان معرفی می‌کند.",
      "په مصر کې د درملو تولیدوونکی. افغان طلوع د ریوا فارما محصولات د افغانستان بازار ته وړاندې کوي.",
    ),
    focus: l("Oral antibiotics", "انتی‌بیوتیک‌های خوراکی", "خوراکي انټي بیوټیکونه"),
  },
  {
    id: "sineamil",
    name: "Sineamil",
    country: "turkey",
    description: l(
      "Infant formula from Turkey. Product information is shared with healthcare professionals and trade partners on request; breastfeeding remains the best nutrition for infants.",
      "فورمول تغذیه اطفال از ترکیه. معلومات محصول در صورت درخواست با کارمندان صحی و شرکای تجارتی شریک می‌شود؛ شیر مادر بهترین تغذیه برای نوزادان است.",
      "له ترکیې د ماشومانو د تغذیې فورمول. د محصول معلومات د غوښتنې پر اساس له روغتیايي کارکوونکو او سوداګریزو شریکانو سره شریکیږي؛ د مور شیدې د نویو زیږېدلو لپاره غوره تغذیه ده.",
    ),
    focus: l("Infant nutrition", "تغذیه اطفال", "د ماشومانو تغذیه"),
  },
];

const tabletForm = forms.tablet;

export const products: Product[] = [
  {
    slug: "farmameropen-1g",
    code: "AT-PS-001",
    name: "Farmameropen 1.0 g",
    generic: "Meropenem",
    activeIngredients: ["Meropenem 1.0 g"],
    strength: "1.0 g",
    form: "injection",
    formLabel: l("Powder for solution for intravenous administration", "پودر برای محلول زرق وریدی", "د وریدي پیچکارۍ د محلول پوډر"),
    packaging: l("1 vial + 2 ampoules of water for injection (10 ml)", "۱ ویال + ۲ امپول آب مقطر (۱۰ ملی‌لیتر)", "۱ ویال + ۲ امپوله مقطرې اوبه (۱۰ ملي لیټره)"),
    category: "antibiotics",
    manufacturerId: "pharmasyntez",
    brand: "Farmameropen",
    description: l(
      "Meropenem 1.0 g powder for solution for intravenous administration, supplied with water for injection as the solvent. Manufactured by Pharmasyntez-Tyumen LLC, Russia, and imported by Afghan Tolo Trading Company.",
      "میروپینم ۱.۰ گرام، پودر برای تهیه محلول زرق وریدی، همراه با آب مقطر به عنوان محلل. تولید فارماسینتیز-تیومن روسیه و وارد شده توسط شرکت تجارتی افغان طلوع.",
      "میروپینم ۱.۰ ګرام، د وریدي پیچکارۍ د محلول پوډر، د محلل په توګه له مقطرو اوبو سره. د روسیې د فارماسینتیز-تیومن تولید او د افغان طلوع سوداګریز شرکت لخوا وارد شوی.",
    ),
    image: farmameropen.url,
    imageStage: "white",
    featured: true,
    order: 6,
  },
  {
    slug: "losartan-50mg",
    code: "AT-PS-002",
    name: "Losartan 50 mg",
    generic: "Losartan",
    activeIngredients: ["Losartan 50 mg"],
    strength: "50 mg",
    form: "tablet",
    formLabel: tabletForm,
    packaging: l("30 film-coated tablets", "۳۰ تابلیت پوش‌دار", "۳۰ پوښ لرونکي ټابلیټونه"),
    category: "cardiovascular",
    manufacturerId: "pharmasyntez",
    brand: "Losartan Pharmasyntez",
    description: l(
      "Losartan 50 mg film-coated tablets in a pack of 30. Manufactured by Pharmasyntez-Tyumen LLC, Russia, and imported by Afghan Tolo Trading Company.",
      "لوزارتان ۵۰ ملی‌گرام، تابلیت پوش‌دار در بسته ۳۰ عددی. تولید فارماسینتیز-تیومن روسیه و وارد شده توسط شرکت تجارتی افغان طلوع.",
      "لوزارتان ۵۰ ملي ګرامه، پوښ لرونکي ټابلیټونه په ۳۰ دانه‌یي بسته کې. د روسیې د فارماسینتیز-تیومن تولید او د افغان طلوع سوداګریز شرکت لخوا وارد شوی.",
    ),
    image: losartan.url,
    imageStage: "white",
    featured: true,
    order: 5,
  },
  {
    slug: "rame-zithro-500mg",
    code: "AT-RM-001",
    name: "Rame-Zithro 500 mg",
    generic: "Azithromycin",
    activeIngredients: ["Azithromycin 500 mg"],
    strength: "500 mg",
    form: "tablet",
    formLabel: tabletForm,
    packaging: l("3 film-coated tablets", "۳ تابلیت پوش‌دار", "۳ پوښ لرونکي ټابلیټونه"),
    category: "antibiotics",
    manufacturerId: "rameda",
    brand: "Rame-Zithro",
    description: l(
      "Azithromycin 500 mg film-coated tablets, described on the pack as a broad spectrum antibiotic. Manufactured by Rameda, Egypt.",
      "ازیترومایسین ۵۰۰ ملی‌گرام، تابلیت پوش‌دار؛ روی بسته به عنوان انتی‌بیوتیک وسیع‌الطیف معرفی شده است. تولید رامیدا، مصر.",
      "ازیترومایسین ۵۰۰ ملي ګرامه، پوښ لرونکي ټابلیټونه؛ پر بسته د پراخ طیف انټي بیوټیک په توګه معرفي شوی. د مصر د رامیدا تولید.",
    ),
    image: rameZithro.url,
    imageStage: "photo",
    featured: true,
    order: 4,
  },
  {
    slug: "rivaclav-625mg",
    code: "AT-RV-001",
    name: "Rivaclav 625 mg",
    generic: "Amoxicillin + Clavulanic acid",
    activeIngredients: ["Amoxicillin 500 mg", "Clavulanic acid 125 mg"],
    strength: "625 mg",
    form: "tablet",
    formLabel: tabletForm,
    packaging: l("20 film-coated tablets", "۲۰ تابلیت پوش‌دار", "۲۰ پوښ لرونکي ټابلیټونه"),
    category: "antibiotics",
    manufacturerId: "riva",
    brand: "Rivaclav",
    description: l(
      "Amoxicillin 500 mg with clavulanic acid 125 mg in film-coated tablets, described on the pack as a broad spectrum antibiotic. Manufactured by Riva Pharma S.A.E, Egypt.",
      "اموکسی‌سیلین ۵۰۰ ملی‌گرام با کلاولانیک اسید ۱۲۵ ملی‌گرام، تابلیت پوش‌دار؛ روی بسته به عنوان انتی‌بیوتیک وسیع‌الطیف معرفی شده است. تولید ریوا فارما، مصر.",
      "اموکسي سیلین ۵۰۰ ملي ګرامه له کلاولانیک اسید ۱۲۵ ملي ګرامه سره، پوښ لرونکي ټابلیټونه؛ پر بسته د پراخ طیف انټي بیوټیک په توګه معرفي شوی. د مصر د ریوا فارما تولید.",
    ),
    image: rivaclav.url,
    imageStage: "black",
    featured: true,
    order: 3,
  },
  {
    slug: "decefim-1g",
    code: "AT-PS-003",
    name: "Decefim 1.0 g",
    generic: "Cefepime",
    activeIngredients: ["Cefepime 1.0 g"],
    strength: "1.0 g",
    form: "injection",
    formLabel: l("Powder for solution for intravenous and intramuscular administration", "پودر برای محلول زرق وریدی و عضلی", "د وریدي او عضلي پیچکارۍ د محلول پوډر"),
    packaging: l("1 vial + water for injection (10 ml)", "۱ ویال + آب مقطر (۱۰ ملی‌لیتر)", "۱ ویال + مقطرې اوبه (۱۰ ملي لیټره)"),
    category: "antibiotics",
    manufacturerId: "pharmasyntez",
    brand: "Decefim",
    description: l(
      "Cefepime 1.0 g sterile powder for solution for intravenous and intramuscular administration, supplied with water for injection. Manufactured by Pharmasyntez, Russia.",
      "سیفیپیم ۱.۰ گرام، پودر معقم برای تهیه محلول زرق وریدی و عضلی، همراه با آب مقطر. تولید فارماسینتیز، روسیه.",
      "سیفیپیم ۱.۰ ګرام، د وریدي او عضلي پیچکارۍ د محلول معقم پوډر، له مقطرو اوبو سره. د روسیې د فارماسینتیز تولید.",
    ),
    featured: false,
    order: 2,
  },
  {
    slug: "bactopenem-500mg",
    code: "AT-PS-004",
    name: "Bactopenem 500 mg + 500 mg",
    generic: "Imipenem + Cilastatin",
    activeIngredients: ["Imipenem 500 mg", "Cilastatin 500 mg"],
    strength: "500 mg + 500 mg",
    form: "injection",
    formLabel: l("Powder for solution for infusion", "پودر برای محلول انفیوژن", "د انفیوژن د محلول پوډر"),
    packaging: l("1 vial + water for injection (10 ml)", "۱ ویال + آب مقطر (۱۰ ملی‌لیتر)", "۱ ویال + مقطرې اوبه (۱۰ ملي لیټره)"),
    category: "antibiotics",
    manufacturerId: "pharmasyntez",
    brand: "Bactopenem",
    description: l(
      "Imipenem 500 mg with cilastatin 500 mg powder for solution for infusion, supplied with water for injection. Manufactured by Pharmasyntez, Russia.",
      "ایمی‌پینم ۵۰۰ ملی‌گرام با سیلاستاتین ۵۰۰ ملی‌گرام، پودر برای تهیه محلول انفیوژن، همراه با آب مقطر. تولید فارماسینتیز، روسیه.",
      "ایمي پینم ۵۰۰ ملي ګرامه له سیلاستاتین ۵۰۰ ملي ګرامه سره، د انفیوژن د محلول پوډر، له مقطرو اوبو سره. د روسیې د فارماسینتیز تولید.",
    ),
    featured: false,
    order: 1,
  },
];

export const getManufacturer = (id: string) => manufacturers.find((m) => m.id === id);
export const getCategory = (id: string) => categories.find((c) => c.id === id);
export const productsByManufacturer = (id: string) => products.filter((p) => p.manufacturerId === id);
