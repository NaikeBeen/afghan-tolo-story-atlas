import { Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { categories, products } from "@/data/catalog";
import { company } from "@/data/company";
import { ui } from "@/data/ui";
import { visibleCategories } from "@/lib/catalog";
import { useSettings } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { pg } from "@/data/pages";
import { NAV } from "./Header";
import { Logo } from "./Logo";

export function Footer() {
  const { tr, num } = useI18n();
  const setting = useSettings();
  const slogan = setting("slogan");
  const address = setting("address") || tr(company.address);
  const link = "text-ink-muted transition-colors hover:text-ink-foreground";
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.2fr_1.5fr_0.9fr_1.1fr]">
        <div>
          <Logo onInk className="h-16 max-w-full" />
          <p className="mt-5 font-display text-xl">{tr(company.name)}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">{tr(ui.footer.about)}</p>
          {slogan && <p className="mt-4 inline-flex rounded-full bg-brand px-4 py-1.5 text-sm font-bold text-brand-foreground">{slogan}</p>}
        </div>
        <div>
          <h2 className="text-sm font-bold tracking-wider text-ink-foreground uppercase">{tr(ui.footer.company)}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={link}>{tr(item.label)}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold tracking-wider text-ink-foreground uppercase">{tr(ui.footer.catalog)}</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {visibleCategories(categories, products).slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link to="/products" search={{ category: [c.id] }} className={link}>{tr(c.name)}</Link>
              </li>
            ))}
            <li><Link to="/partners" className={link}>{tr(pg.nav.partners)}</Link></li>
            <li><Link to="/brands" className={link}>{tr(ui.nav.brands)}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold tracking-wider text-ink-foreground uppercase">{tr(ui.footer.contact)}</h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3"><MapPin className="size-5 shrink-0 text-brand" aria-hidden="true" /><span className="text-ink-muted">{address}</span></li>
            <li className="flex gap-3"><Phone className="size-5 shrink-0 text-brand" aria-hidden="true" /><a href={company.phoneHref} className={link} dir="ltr">{company.phone}</a></li>
            <li className="flex gap-3"><MessageCircle className="size-5 shrink-0 text-brand" aria-hidden="true" /><a href={company.whatsappHref} target="_blank" rel="noreferrer" className={link}>{tr(ui.contact.whatsapp)}</a></li>
            <li className="flex gap-3"><Mail className="size-5 shrink-0 text-brand" aria-hidden="true" /><a href={`mailto:${company.email}`} className={link} dir="ltr">{company.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-foreground/15">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 text-sm text-ink-muted">
          <p>© {num(new Date().getFullYear())} {tr(company.name)}. {tr(ui.footer.rights)}</p>
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/privacy-policy" className={link}>{tr(pg.nav.privacy)}</Link>
            <Link to="/terms-of-use" className={link}>{tr(pg.nav.terms)}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
