import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, PageHero } from "@/components/site/Sections";
import { countries, manufacturers, productsByManufacturer } from "@/data/catalog";
import { productCount, ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/manufacturers")({
  head: () => ({
    meta: [
      { title: "Manufacturers — Afghan Tolo Trading Company" },
      { name: "description", content: "The international manufacturers Afghan Tolo presents in Afghanistan: Pharmasyntez (Russia), Rameda and RIVA Pharma (Egypt) and Sineamil (Turkey)." },
      { property: "og:title", content: "Manufacturers — Afghan Tolo Trading Company" },
      { property: "og:description", content: "Pharmasyntez, Rameda, RIVA Pharma and Sineamil — the manufacturers behind our catalog." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ManufacturersPage,
});

function ManufacturersPage() {
  const { tr, num } = useI18n();
  return (
    <>
      <PageHero eyebrow={ui.nav.manufacturers} title={ui.mfr.title} lead={ui.mfr.lead} />
      <section className="container-page mt-16 space-y-8">
        {manufacturers.map((m) => {
          const list = productsByManufacturer(m.id);
          return (
            <Reveal key={m.id}>
              <article id={m.id} className="grid scroll-mt-28 gap-8 rounded-[2rem] border bg-card p-7 shadow-soft md:grid-cols-[1fr_1.2fr] md:p-10">
                <div>
                  <span className="rounded-full bg-brand-soft px-4 py-1.5 text-sm font-bold text-accent-foreground">{tr(countries[m.country])}</span>
                  <h2 className="mt-5 text-4xl font-semibold" dir="ltr">{m.name}</h2>
                  {m.legalName && <p className="mt-1 text-sm text-muted-foreground" dir="ltr">{m.legalName}</p>}
                  <p className="mt-5 leading-relaxed text-foreground/85">{tr(m.description)}</p>
                  <p className="mt-5 text-sm"><span className="font-bold text-heading">{tr(ui.mfr.focus)}: </span><span className="text-muted-foreground">{tr(m.focus)}</span></p>
                </div>
                <div className="rounded-3xl bg-surface p-6">
                  <p className="text-sm font-bold tracking-wider text-heading uppercase">
                    {list.length > 0 ? productCount(list.length, tr, num) : tr(ui.catalog.noProducts)}
                  </p>
                  {list.length > 0 ? (
                    <>
                      <ul className="mt-4 divide-y">
                        {list.map((p) => (
                          <li key={p.slug}>
                            <Link to="/products/$slug" params={{ slug: p.slug }} className="group flex min-h-13 items-center justify-between gap-4 py-2">
                              <span className="min-w-0" dir="ltr">
                                <span className="block truncate font-semibold text-heading group-hover:text-accent-foreground">{p.name}</span>
                                <span className="block truncate text-sm text-muted-foreground">{p.generic}</span>
                              </span>
                              <ArrowRight className="size-4 shrink-0 text-brand rtl:rotate-180" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link to="/products" search={{ manufacturer: [m.id] }} className="btn btn-outline mt-5">{tr(ui.cta.viewProducts)}</Link>
                    </>
                  ) : (
                    <Link to="/contact" search={{ type: "product" }} className="btn btn-outline mt-5">{tr(ui.cta.inquire)}</Link>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </section>
      <CtaBand type="manufacturer" />
    </>
  );
}
