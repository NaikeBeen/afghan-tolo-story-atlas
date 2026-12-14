import { z } from "zod";
import { PROVINCE_IDS } from "@/data/provinces";
import { l, type L } from "@/data/types";

// Definitions of the public forms. The same definition drives the form on the page
// and the checks on the server, so the two can never disagree.

export type FieldType = "text" | "email" | "tel" | "textarea" | "select" | "province" | "product" | "file";
export interface FormField {
  name: string;
  label: L;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: L }[];
}
export interface FormDef {
  table: "cooperation_requests" | "quality_reports" | "feedback_submissions" | "job_applications";
  /** First folder of uploaded files; it decides which staff may open them. */
  folder: "cooperation" | "quality" | "careers";
  fields: FormField[];
}

export const UPLOAD_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/jpeg": "jpg",
  "image/png": "png",
};
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const MAX_FILES = 3;

const opt = (value: string, en: string, fa: string, ps: string) => ({ value, label: l(en, fa, ps) });
const f = (name: string, type: FieldType, label: L, required = false, options?: FormField["options"]): FormField =>
  ({ name, type, label, required, ...(options ? { options } : {}) });

const fullName = (label = l("Full name", "نام کامل", "بشپړ نوم")) => f("full_name", "text", label, true);
const contactPerson = fullName(l("Contact person", "شخص ارتباطی", "د اړیکې شخص"));
const email = (required = true) => f("email", "email", l("Email", "ایمیل", "برېښنالیک"), required);
const phone = (required = true) => f("phone", "tel", l("Phone", "تلفن", "تلیفون"), required);
const province = (required = false) => f("province", "province", l("Province", "ولایت", "ولایت"), required);
const product = (required = false) => f("product", "product", l("Product", "محصول", "محصول"), required);
const files = (label = l("Supporting documents", "اسناد حمایتی", "ملاتړي اسناد"), required = false) => f("files", "file", label, required);
const batch = f("batch", "text", l("Batch number", "شماره بچ", "د بچ شمېره"));

export const FORMS = {
  representation: {
    table: "cooperation_requests", folder: "cooperation",
    fields: [
      fullName(l("Applicant name", "نام درخواست‌کننده", "د غوښتونکي نوم")),
      f("organization", "text", l("Company name", "نام شرکت", "د شرکت نوم")),
      province(true),
      f("address", "text", l("Business address", "آدرس تجارتی", "سوداګریزه پته"), true),
      f("representation_type", "select", l("Requested representation type", "نوع نمایندگی درخواستی", "د غوښتل شوې استازولۍ ډول"), true, [
        opt("provincial", "Provincial representative", "نماینده ولایتی", "ولایتي استازی"),
        opt("district", "District distributor", "توزیع‌کننده ولسوالی", "د ولسوالۍ وېشونکی"),
        opt("wholesale", "Wholesale partner", "شریک عمده‌فروشی", "عمده پلورونکی شریک"),
      ]),
      f("registration", "text", l("Business registration or licence number", "شماره ثبت یا جواز تجارتی", "د سوداګریز ثبت یا جواز شمېره")),
      email(), phone(),
      f("experience", "textarea", l("Experience in pharmaceutical distribution", "تجربه در توزیع ادویه", "د درملو په وېش کې تجربه"), true),
      f("message", "textarea", l("Additional information", "معلومات بیشتر", "نور معلومات")),
      files(),
    ],
  },
  wholesale: {
    table: "cooperation_requests", folder: "cooperation",
    fields: [
      f("organization", "text", l("Company", "شرکت", "شرکت"), true),
      contactPerson, product(),
      f("delivery_location", "text", l("Delivery location", "محل تحویل", "د تحویلۍ ځای"), true),
      email(), phone(),
      f("quantities", "textarea", l("Products and requested quantities", "محصولات و مقدار درخواستی", "محصولات او غوښتل شوې اندازې"), true),
      f("message", "textarea", l("Additional information", "معلومات بیشتر", "نور معلومات")),
    ],
  },
  healthcare: {
    table: "cooperation_requests", folder: "cooperation",
    fields: [
      f("organization", "text", l("Institution", "نهاد صحی", "روغتیايي بنسټ"), true),
      contactPerson, email(), phone(),
      f("requirements", "textarea", l("Product requirements", "محصولات مورد نیاز", "د اړتیا وړ محصولات"), true),
      f("quantities", "textarea", l("Quantities", "مقدار", "اندازې")),
      f("delivery_needs", "textarea", l("Delivery needs", "نیازمندی‌های تحویل", "د تحویلۍ اړتیاوې")),
    ],
  },
  manufacturer: {
    table: "cooperation_requests", folder: "cooperation",
    fields: [
      f("organization", "text", l("Manufacturer", "تولیدکننده", "تولیدوونکی"), true),
      f("country", "text", l("Country", "کشور", "هېواد"), true),
      f("website", "text", l("Website", "ویب‌سایت", "ویب‌سایټ")),
      contactPerson, email(), phone(false),
      f("portfolio", "textarea", l("Product portfolio", "فهرست محصولات", "د محصولاتو لړلیک"), true),
      f("message", "textarea", l("Partnership proposal", "پیشنهاد همکاری", "د همکارۍ وړاندیز"), true),
      files(),
    ],
  },
  scientific: {
    table: "cooperation_requests", folder: "cooperation",
    fields: [
      fullName(l("Healthcare professional", "کارمند صحی", "روغتیايي کارکوونکی")),
      f("organization", "text", l("Organization", "سازمان", "اداره")),
      product(), email(), phone(false),
      f("documentation", "text", l("Requested documentation", "اسناد درخواستی", "غوښتل شوي اسناد"), true),
      f("message", "textarea", l("Inquiry details", "جزئیات درخواست", "د غوښتنې جزئیات"), true),
    ],
  },
  complaint: {
    table: "quality_reports", folder: "quality",
    fields: [
      f("category", "select", l("Type of concern", "نوع نگرانی", "د اندېښنې ډول"), true, [
        opt("quality", "Product quality", "کیفیت محصول", "د محصول کیفیت"),
        opt("packaging", "Packaging", "بسته‌بندی", "بسته‌بندي"),
        opt("damage", "Damaged product", "محصول آسیب‌دیده", "زیانمن شوی محصول"),
        opt("expired", "Expired product", "محصول تاریخ‌گذشته", "نېټه تېر شوی محصول"),
        opt("storage", "Storage or transportation concern", "نگرانی نگهداری یا انتقال", "د ساتنې یا لېږد اندېښنه"),
        opt("counterfeit", "Suspected counterfeit", "شک به تقلبی بودن", "د جعلي والي شک"),
        opt("distribution", "Distribution or delivery", "توزیع یا تحویل", "وېش یا تحویلي"),
        opt("general", "General complaint", "شکایت عمومی", "عمومي شکایت"),
        opt("other", "Other product-related issue", "موضوع دیگر مرتبط با محصول", "د محصول اړوند بله موضوع"),
      ]),
      product(), batch,
      f("purchase_place", "text", l("Where the product was obtained", "محل تهیه محصول", "د محصول د ترلاسه کولو ځای")),
      fullName(), phone(), email(false), province(),
      f("message", "textarea", l("Describe the concern", "شرح نگرانی", "اندېښنه تشریح کړئ"), true),
      files(l("Photos or documents", "عکس یا سند", "انځورونه یا اسناد")),
    ],
  },
  adverse: {
    table: "quality_reports", folder: "quality",
    fields: [
      f("reporter_type", "select", l("You are reporting as", "شما به عنوان", "تاسو راپور ورکوئ د"), true, [
        opt("professional", "Healthcare professional", "کارمند صحی", "روغتیايي کارکوونکی"),
        opt("pharmacist", "Pharmacist", "دواساز", "درمل جوړوونکی"),
        opt("patient", "Patient or caregiver", "مریض یا مراقب", "ناروغ یا پالونکی"),
      ]),
      product(true), batch,
      f("onset", "text", l("When the reaction started", "زمان آغاز عارضه", "د عارضې د پیل وخت")),
      fullName(l("Reporter name", "نام گزارش‌دهنده", "د راپور ورکوونکي نوم")), phone(), email(false),
      f("message", "textarea", l("Describe the suspected reaction", "شرح عارضه احتمالی", "احتمالي عارضه تشریح کړئ"), true),
    ],
  },
  feedback: {
    table: "feedback_submissions", folder: "cooperation",
    fields: [
      f("category", "select", l("Type of feedback", "نوع نظر", "د نظر ډول"), true, [
        opt("suggestion", "Suggestion", "پیشنهاد", "وړاندیز"),
        opt("complaint", "Complaint", "شکایت", "شکایت"),
        opt("general", "General feedback", "نظر عمومی", "عمومي نظر"),
        opt("product", "Product inquiry", "استعلام محصول", "د محصول پوښتنه"),
        opt("service", "Service concern", "نگرانی از خدمات", "د خدمتونو اندېښنه"),
      ]),
      fullName(), phone(), email(false),
      f("message", "textarea", l("Your message", "پیام شما", "ستاسو پیغام"), true),
    ],
  },
  application: {
    table: "job_applications", folder: "careers",
    fields: [
      fullName(), email(), phone(),
      f("position", "text", l("Position", "بست", "بست"), true),
      f("education", "text", l("Education", "تحصیلات", "زده‌کړې"), true),
      f("experience", "textarea", l("Relevant experience", "تجربه مرتبط", "اړونده تجربه"), true),
      f("message", "textarea", l("Cover letter", "نامه درخواست", "د غوښتنې لیک")),
      files(l("CV and supporting documents", "خلص سوانح و اسناد", "سي وي او ملاتړي اسناد"), true),
    ],
  },
} satisfies Record<string, FormDef>;

export type FormId = keyof typeof FORMS;
export const FORM_IDS = Object.keys(FORMS) as [FormId, ...FormId[]];
export const formDef = (id: FormId): FormDef => FORMS[id];

/** Columns every submissions table has; other answers are stored together as details. */
export const COMMON_COLUMNS = ["full_name", "organization", "email", "phone", "province", "message"] as const;

export type FormValues = Record<string, string | string[]>;

/** Turns Persian and Arabic digits into 0-9 so phone numbers typed in Dari or Pashto are accepted. */
export const latinDigits = (text: string) =>
  text.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
/** A phone number: optional +, then 6 to 23 digits, spaces, brackets or dashes. The database applies the same rule. */
export const PHONE_PATTERN = /^\+?[0-9][0-9 ()-]{5,22}$/;
export const phoneText = z.string().trim().transform(latinDigits).refine((v) => PHONE_PATTERN.test(v));

/** Checks the answers of one form: required fields, lengths, valid choices and email. */
export function formSchema(def: FormDef) {
  const shape: Record<string, z.ZodType<string | string[]>> = {};
  for (const field of def.fields) {
    const required = field.required === true;
    if (field.type === "file") {
      shape[field.name] = z.array(z.string().max(300)).min(required ? 1 : 0).max(MAX_FILES);
    } else if (field.type === "email") {
      const mail = z.string().trim().email().max(200);
      shape[field.name] = required ? mail : z.union([z.literal(""), mail]);
    } else if (field.type === "tel") {
      shape[field.name] = required ? phoneText : z.union([z.literal(""), phoneText]);
    } else if (field.type === "province") {
      shape[field.name] = z.string().refine((v) => PROVINCE_IDS.has(v) || (!required && v === ""));
    } else if (field.type === "select") {
      const values = (field.options ?? []).map((o) => o.value);
      shape[field.name] = z.string().refine((v) => values.includes(v) || (!required && v === ""));
    } else {
      shape[field.name] = z.string().trim().min(required ? 2 : 0).max(field.type === "textarea" ? 4000 : 200);
    }
  }
  return z.object(shape);
}
