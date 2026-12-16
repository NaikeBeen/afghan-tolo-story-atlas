import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { SearchableSelect } from "@/components/site/SearchableSelect";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/Sections";
import { categories, countries, manufacturers, productsByManufacturer } from "@/data/catalog";
import { pg } from "@/data/pages";
import { productCount, ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/partners/")({
  head: () => seo("International Partners — Afghan Tolo Trading Company", "The international manufacturers Afghan Tolo presents in Afghanistan: Pharmasyntez (Russia), Rameda and RIVA Pharma (Egypt) and Sineamil (Turkey)."),
  component: PartnersPage,
});

function PartnersPage() {
  const { tr, num } = useI18n();
  const [country, setCountry] = useState("");
  const [category, setCategory] = useState("");
  const usedCountries = [...new Set(manufacturers.map((m) => m.country))];
  const usedCategories = categories.filter((c) => manufacturers.some((m) => productsByManufacturer(m.id).some((p) => p.category === c.id)));
  const shown = manufacturers.filter((m) => (!country || m.country === country) && (!category || productsByManufacturer(m.id).some((p) => p.category === category)));
  return (
    <>
      <PageHero eyebrow={pg.partners.eyebrow} title={pg.partners.title} lead={pg.partners.lead} />
      <section className="container-page mt-16">
        <div className="grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
          <SearchableSelect
            label={tr(pg.partners.country)}
            value={country}
            onValueChange={setCountry}
            placeholder={`${tr(pg.partners.country)}: ${tr(pg.common.all)}`}
            searchPlaceholder={tr(pg.common.search)}
            emptyText={tr(pg.common.noResults)}
            allowEmpty
            options={usedCountries.map((item) => ({ value: item, label: tr(countries[item]) }))}
          />
          <SearchableSelect
            label={tr(pg.partners.category)}
            value={category}
            onValueChange={setCategory}
            placeholder={`${tr(pg.partners.category)}: ${tr(pg.common.all)}`}
            searchPlaceholder={tr(pg.common.search)}
            emptyText={tr(pg.common.noResults)}
            allowEmpty
            options={usedCategories.map((item) => ({ value: item.id, label: tr(item.name) }))}
          />
        </div>
        {shown.length === 0 && <p className="py-12 text-center text-muted-foreground">{tr(pg.common.noResults)}</p>}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {shown.map((m, i) => {
            const count = productsByManufacturer(m.id).length;
            return (
              <Reveal key={m.id} delay={(i % 2) * 100}>
                <Link to="/partners/$slug" params={{ slug: m.id }} className="group card-lift flex h-full flex-col rounded-[2rem] border bg-card p-6 shadow-soft sm:p-8">
                  <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span className="min-w-0 font-display text-3xl font-semibold break-words text-heading" dir="ltr">{m.name}</span>
                    <span className="rounded-full bg-brand-soft px-4 py-1.5 text-sm font-bold text-accent-foreground">{tr(countries[m.country])}</span>
                  </span>
                  <span className="mt-4 block leading-relaxed text-muted-foreground">{tr(m.description)}</span>
                  <span className="mt-4 block text-sm"><span className="font-bold text-heading">{tr(ui.mfr.focus)}: </span><span className="text-muted-foreground">{tr(m.focus)}</span></span>
                  <span className="mt-auto flex items-center justify-between gap-4 pt-6 font-bold text-heading group-hover:text-accent-foreground">
                    <span>{count > 0 ? productCount(count, tr, num) : tr(pg.partners.profile)}</span>
                    <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
      <section className="container-page mt-24">
        <div className="rounded-[2rem] border bg-surface p-8 md:flex md:items-center md:justify-between md:gap-10 md:p-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold">{tr(pg.partners.proposal)}</h2>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{tr(pg.partners.proposalText)}</p>
          </div>
          <Link to="/business-cooperation" search={{ form: "manufacturer" }} className="btn btn-brand mt-6 md:mt-0">{tr(ui.cta.partner)}</Link>
        </div>
      </section>
    </>
  );
}
