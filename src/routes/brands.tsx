import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, PageHero } from "@/components/site/Sections";
import { countries, getManufacturer, products } from "@/data/catalog";
import { ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/brands")({
  head: () => ({
    meta: [
      { title: "Brands — Afghan Tolo Trading Company" },
      { name: "description", content: "Brand names in the Afghan Tolo catalog, including Farmameropen, Rame-Zithro, Rivaclav, Decefim and Bactopenem, with their manufacturers." },
      { property: "og:title", content: "Brands — Afghan Tolo Trading Company" },
      { property: "og:description", content: "Brand names in the Afghan Tolo catalog and the manufacturers behind them." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BrandsPage,
});

function BrandsPage() {
  const { tr } = useI18n();
  return (
    <>
      <PageHero eyebrow={ui.nav.brands} title={ui.brands.title} lead={ui.brands.lead} />
      <section className="container-page mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => {
          const m = getManufacturer(p.manufacturerId);
          return (
            <Reveal key={p.slug} delay={(i % 3) * 80}>
              <Link to="/products/$slug" params={{ slug: p.slug }} className="group card-lift flex h-full flex-col rounded-3xl border bg-card p-7 shadow-soft">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-ink font-display text-2xl font-semibold text-brand" dir="ltr" aria-hidden="true">
                  {p.brand.charAt(0)}
                </span>
                <h2 className="mt-5 text-2xl font-semibold" dir="ltr">{p.brand}</h2>
                <p className="mt-1 text-muted-foreground" dir="ltr">{p.generic} · {p.strength}</p>
                {m && (
                  <p className="mt-4 text-sm">
                    <span className="text-muted-foreground">{tr(ui.field.manufacturer)}: </span>
                    <bdi dir="ltr" className="font-semibold text-heading">{m.name}</bdi>
                    <span className="text-muted-foreground"> · {tr(countries[m.country])}</span>
                  </p>
                )}
                <span className="mt-auto inline-flex items-center gap-2 pt-6 font-bold text-heading group-hover:text-accent-foreground">
                  {tr(ui.cta.viewDetails)}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </section>
      <CtaBand type="product" />
    </>
  );
}
