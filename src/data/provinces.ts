import { l, type L } from "./types";

/**
 * The 34 provinces of Afghanistan. The one list every form and check uses;
 * ids match the `provinces` table, which adds each province's zone and status.
 */
export const PROVINCES: { id: string; name: L }[] = [
  { id: "kabul", name: l("Kabul", "کابل", "کابل") },
  { id: "parwan", name: l("Parwan", "پروان", "پروان") },
  { id: "kapisa", name: l("Kapisa", "کاپیسا", "کاپیسا") },
  { id: "panjshir", name: l("Panjshir", "پنجشیر", "پنجشیر") },
  { id: "maidan-wardak", name: l("Maidan Wardak", "میدان وردک", "میدان وردګ") },
  { id: "logar", name: l("Logar", "لوگر", "لوګر") },
  { id: "nangarhar", name: l("Nangarhar", "ننگرهار", "ننګرهار") },
  { id: "laghman", name: l("Laghman", "لغمان", "لغمان") },
  { id: "kunar", name: l("Kunar", "کنر", "کونړ") },
  { id: "nuristan", name: l("Nuristan", "نورستان", "نورستان") },
  { id: "paktia", name: l("Paktia", "پکتیا", "پکتیا") },
  { id: "paktika", name: l("Paktika", "پکتیکا", "پکتیکا") },
  { id: "khost", name: l("Khost", "خوست", "خوست") },
  { id: "ghazni", name: l("Ghazni", "غزنی", "غزني") },
  { id: "kandahar", name: l("Kandahar", "کندهار", "کندهار") },
  { id: "helmand", name: l("Helmand", "هلمند", "هلمند") },
  { id: "zabul", name: l("Zabul", "زابل", "زابل") },
  { id: "uruzgan", name: l("Uruzgan", "ارزگان", "ارزګان") },
  { id: "herat", name: l("Herat", "هرات", "هرات") },
  { id: "farah", name: l("Farah", "فراه", "فراه") },
  { id: "badghis", name: l("Badghis", "بادغیس", "بادغیس") },
  { id: "ghor", name: l("Ghor", "غور", "غور") },
  { id: "nimroz", name: l("Nimroz", "نیمروز", "نیمروز") },
  { id: "balkh", name: l("Balkh", "بلخ", "بلخ") },
  { id: "jawzjan", name: l("Jawzjan", "جوزجان", "جوزجان") },
  { id: "faryab", name: l("Faryab", "فاریاب", "فاریاب") },
  { id: "sar-e-pol", name: l("Sar-e Pol", "سرپل", "سرپل") },
  { id: "samangan", name: l("Samangan", "سمنگان", "سمنګان") },
  { id: "kunduz", name: l("Kunduz", "کندز", "کندز") },
  { id: "takhar", name: l("Takhar", "تخار", "تخار") },
  { id: "badakhshan", name: l("Badakhshan", "بدخشان", "بدخشان") },
  { id: "baghlan", name: l("Baghlan", "بغلان", "بغلان") },
  { id: "bamyan", name: l("Bamyan", "بامیان", "بامیان") },
  { id: "daykundi", name: l("Daykundi", "دایکندی", "دایکندي") },
];

export const PROVINCE_IDS = new Set(PROVINCES.map((p) => p.id));
