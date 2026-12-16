import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clock, Globe, Link2, Loader2, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { SearchableSelect } from "@/components/site/SearchableSelect";
import { PageHero } from "@/components/site/Sections";
import { products } from "@/data/catalog";
import { company } from "@/data/company";
import { fx } from "@/data/extra";
import type { L } from "@/data/types";
import { ui } from "@/data/ui";
import { isMapLink, useContent } from "@/lib/cms";
import { contactSchema, INQUIRY_TYPES } from "@/lib/contact.schema";
import { useI18n } from "@/lib/i18n";
import { submitPublicForm } from "@/lib/submit";
import { pg } from "@/data/pages";

type InquiryType = (typeof INQUIRY_TYPES)[number];
const isInquiryType = (v: unknown): v is InquiryType => INQUIRY_TYPES.some((t) => t === v);

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { type?: string; product?: string } => ({
    ...(typeof search["type"] === "string" ? { type: search["type"] } : {}),
    ...(typeof search["product"] === "string" ? { product: search["product"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Contact Us — Afghan Tolo Trading Company" },
      { name: "description", content: "Contact Afghan Tolo Trading Company in Kabul for product inquiries, wholesale supply, dealership and manufacturer partnerships. Phone and WhatsApp: +93 777 281 567." },
      { property: "og:title", content: "Contact Afghan Tolo Trading Company" },
      { property: "og:description", content: "Product inquiries, wholesale supply, dealership and manufacturer partnerships." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const fieldClass =
  "mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 text-base outline-hidden transition-colors placeholder:text-muted-foreground focus:border-brand aria-invalid:border-destructive";

function ContactPage() {
  const { tr, lang } = useI18n();
  const search = Route.useSearch();
  const product = products.find((p) => p.slug === search.product);
  const token = useRef<string | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    organization: "",
    inquiryType: (isInquiryType(search.type) ? search.type : "general") as InquiryType,
    subject: product ? product.name : "",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState<Partial<Record<"fullName" | "email" | "phone" | "subject" | "message", L>>>({});
  /** The reference number once the message is stored. */
  const [done, setDone] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (values: Record<string, string>) => {
      token.current ??= crypto.randomUUID();
      return submitPublicForm({ form: "contact", locale: lang, token: token.current, values });
    },
    onSuccess: (reference) => setDone(reference),
  });
  const failed = mutation.isError;

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const input = { ...form, productSlug: product?.slug ?? "", locale: lang };
    const parsed = contactSchema.safeParse(input);
    if (!parsed.success) {
      const bad = new Set(parsed.error.issues.map((i) => String(i.path[0])));
      setErrors({
        ...(bad.has("fullName") ? { fullName: ui.contact.errName } : {}),
        ...(bad.has("email") ? { email: ui.contact.errEmail } : {}),
        ...(bad.has("phone") ? { phone: pg.form.invalidPhone } : {}),
        ...(bad.has("subject") ? { subject: ui.contact.errSubject } : {}),
        ...(bad.has("message") ? { message: ui.contact.errMessage } : {}),
      });
      return;
    }
    setErrors({});
    // Automated senders fill the hidden field: nothing is stored for them.
    if (parsed.data.website) return;
    const d = parsed.data;
    mutation.mutate({ full_name: d.fullName, email: d.email, phone: d.phone, organization: d.organization, inquiry_type: d.inquiryType, subject: d.subject, message: d.message, product_slug: d.productSlug });
  };

  // Extra contact details appear only once the company enters them in the management panel.
  const settings = new Map(useContent("site_settings").rows.map((r) => [r.key, r.value.trim()]));
  const setting = (key: string) => settings.get(key) ?? "";
  const plain = (text: string) => ({ en: text, fa: text, ps: text });
  const socialKeys = ["facebook", "instagram", "linkedin", "tiktok"] as const;
  const extraSocials = ["youtube"].filter((k) => /^https:\/\//.test(setting(k)));
  const mapUrl = setting("map_url");
  const embed = /\/maps\/embed|output=embed/.test(mapUrl) ? mapUrl : "";

  const details = [
    { icon: Phone, label: ui.contact.phone, value: company.phone, href: company.phoneHref, ltr: true },
    { icon: MessageCircle, label: ui.contact.whatsapp, value: company.phone, href: company.whatsappHref, ltr: true },
    { icon: Mail, label: ui.contact.email, value: company.email, href: `mailto:${company.email}`, ltr: true },
    { icon: Globe, label: ui.contact.website, value: company.website, href: `https://${company.website}`, ltr: true },
    { icon: MapPin, label: ui.contact.address, value: setting("address") || tr(company.address), ltr: false },
    ...(!setting("address") ? [{ icon: MapPin, label: fx.contact.exact, value: tr(fx.contact.pending), ltr: false }] : []),
    ...(setting("phone_2") ? [{ icon: Phone, label: ui.contact.phone, value: setting("phone_2"), href: `tel:${setting("phone_2").replace(/[^+\d]/g, "")}`, ltr: true }] : []),
    ...(setting("email_2") ? [{ icon: Mail, label: ui.contact.email, value: setting("email_2"), href: `mailto:${setting("email_2")}`, ltr: true }] : []),
    ...(/^\+?\d[\d ]{6,}$/.test(setting("whatsapp")) ? [{ icon: MessageCircle, label: ui.contact.whatsapp, value: setting("whatsapp"), href: `https://wa.me/${setting("whatsapp").replace(/\D/g, "")}`, ltr: true }] : []),
    { icon: Clock, label: fx.contact.hours, value: setting("business_hours") || tr(fx.contact.pending), ltr: false },
    ...socialKeys.map((k) => {
      const url = setting(k);
      const ready = /^https:\/\//.test(url);
      return { icon: Link2, label: plain(k.charAt(0).toUpperCase() + k.slice(1)), value: ready ? url.replace(/^https:\/\/(www\.)?/, "") : tr(fx.contact.pending), ...(ready ? { href: url } : {}), ltr: true };
    }),
    ...extraSocials.map((k) => ({ icon: Link2, label: plain(k.charAt(0).toUpperCase() + k.slice(1)), value: setting(k).replace(/^https:\/\/(www\.)?/, ""), href: setting(k), ltr: true })),
  ];

  const err = (key: keyof typeof errors) => {
    const e = errors[key];
    return e ? <p id={`${key}-error`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">{tr(e)}</p> : null;
  };

  return (
    <>
      <PageHero eyebrow={ui.contact.eyebrow} title={ui.contact.title} lead={ui.contact.lead} />
      <section className="container-page mt-16 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          {details.map((d) => {
            const body = (
              <>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-accent-foreground">
                  <d.icon className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold tracking-wider text-muted-foreground uppercase">{tr(d.label)}</span>
                  <span className="mt-0.5 block truncate text-lg font-semibold text-heading" {...(d.ltr ? { dir: "ltr" } : {})}>{d.value}</span>
                </span>
              </>
            );
            const cls = "flex items-center gap-4 rounded-3xl border bg-card p-5 shadow-soft";
            return d.href ? (
              <a key={d.label.en + d.value} href={d.href} {...(d.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className={`${cls} card-lift`}>{body}</a>
            ) : (
              <div key={d.label.en + d.value} className={cls}>{body}</div>
            );
          })}
          {isMapLink(mapUrl) && (
            <div className="rounded-3xl border bg-card p-5 shadow-soft">
              <a href={mapUrl} target="_blank" rel="noreferrer" className="btn btn-outline">{tr(fx.contact.directions)}</a>
              {embed && <iframe title={tr(fx.contact.office)} src={embed} className="mt-4 h-64 w-full rounded-2xl border" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
            </div>
          )}
        </div>

        <div className="rounded-[2rem] border bg-card p-6 shadow-soft md:p-10">
          {done !== null ? (
            <div className="flex flex-col items-center py-12 text-center" role="status">
              <CheckCircle2 className="size-16 text-brand" aria-hidden="true" />
              <h2 className="mt-6 text-3xl font-semibold">{tr(ui.contact.successTitle)}</h2>
              <p className="mt-5 text-sm font-semibold text-muted-foreground">{tr(pg.form.reference)}</p>
              <p className="mt-1 rounded-2xl bg-brand-soft px-5 py-2 font-display text-2xl font-semibold tracking-wider text-heading select-all" dir="ltr" data-testid="reference">{done}</p>
              <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">{tr(pg.form.successNote)}</p>
              <button
                type="button"
                className="btn btn-outline mt-8"
                onClick={() => {
                  setDone(null);
                  token.current = null;
                  mutation.reset();
                  setForm((f) => ({ ...f, subject: "", message: "" }));
                }}
              >
                {tr(ui.contact.another)}
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <h2 className="text-3xl font-semibold">{tr(ui.contact.formTitle)}</h2>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="text-sm font-semibold text-heading">{tr(ui.contact.fullName)}</label>
                  <input id="fullName" autoComplete="name" value={form.fullName} onChange={set("fullName")} aria-invalid={!!errors.fullName} aria-describedby="fullName-error" className={fieldClass} />
                  {err("fullName")}
                </div>
                <div>
                  <label htmlFor="email" className="text-sm font-semibold text-heading">{tr(ui.contact.email)}</label>
                  <input id="email" type="email" autoComplete="email" dir="ltr" value={form.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby="email-error" className={fieldClass} />
                  {err("email")}
                </div>
                <div>
                  <label htmlFor="phone" className="text-sm font-semibold text-heading">{tr(ui.contact.phone)} <span className="font-normal text-muted-foreground">({tr(ui.contact.optional)})</span></label>
                  <input id="phone" type="tel" autoComplete="tel" dir="ltr" value={form.phone} onChange={set("phone")} aria-invalid={!!errors.phone} aria-describedby="phone-error" className={fieldClass} />
                  {err("phone")}
                </div>
                <div>
                  <label htmlFor="organization" className="text-sm font-semibold text-heading">{tr(ui.contact.organization)} <span className="font-normal text-muted-foreground">({tr(ui.contact.optional)})</span></label>
                  <input id="organization" autoComplete="organization" value={form.organization} onChange={set("organization")} className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="inquiryType" className="text-sm font-semibold text-heading">{tr(ui.contact.inquiryType)}</label>
                  <SearchableSelect
                    id="inquiryType"
                    className={fieldClass}
                    value={form.inquiryType}
                    onValueChange={(inquiryType) => setForm((current) => ({ ...current, inquiryType: isInquiryType(inquiryType) ? inquiryType : "general" }))}
                    options={INQUIRY_TYPES.map((type) => ({ value: type, label: tr(ui.contact.types[type]) }))}
                    searchPlaceholder={tr(pg.common.search)}
                    emptyText={tr(pg.common.noResults)}
                  />
                </div>
                <div>
                  <label htmlFor="subject" className="text-sm font-semibold text-heading">{tr(ui.contact.subject)}</label>
                  <input id="subject" value={form.subject} onChange={set("subject")} aria-invalid={!!errors.subject} aria-describedby="subject-error" className={fieldClass} />
                  {err("subject")}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="message" className="text-sm font-semibold text-heading">{tr(ui.contact.message)}</label>
                  <textarea id="message" rows={6} value={form.message} onChange={set("message")} aria-invalid={!!errors.message} aria-describedby="message-error" className={fieldClass} />
                  {err("message")}
                </div>
                {/* Hidden from people; catches automated submissions. */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
                </div>
              </div>
              {failed && <p role="alert" className="mt-5 rounded-2xl bg-destructive/10 p-4 text-sm font-medium text-destructive">{tr(ui.contact.error)}</p>}
              <button type="submit" disabled={mutation.isPending} className="btn btn-brand mt-7 w-full sm:w-auto">
                {mutation.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {tr(mutation.isPending ? ui.contact.sending : ui.contact.send)}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
