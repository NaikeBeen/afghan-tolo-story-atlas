import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Info } from "lucide-react";
import { Counter } from "@/components/site/Counter";
import { Icon } from "@/components/site/icons";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, PageHero, SectionHeading } from "@/components/site/Sections";
import { countries, manufacturers, productsByManufacturer } from "@/data/catalog";
import { dealerSteps, domesticPath, importPath, partnerTypes, zones } from "@/data/network";
import type { L } from "@/data/types";
import { productCount, ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "Distribution & Business Network — Afghan Tolo" },
      { name: "description", content: "How Afghan Tolo connects manufacturers in Russia, Egypt and Turkey with hospitals, pharmacies and dealers across Afghanistan's 34 provinces." },
      { property: "og:title", content: "Distribution & Business Network — Afghan Tolo" },
      { property: "og:description", content: "Manufacturing partners, supply path and dealership opportunities across Afghanistan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NetworkPage,
});

/** Equal-width process cards on wide screens; a connected vertical timeline below. */
function Flow({ steps }: { steps: L[] }) {
  const { tr, num } = useI18n();
  return (
    <ol className="mt-8 grid gap-7 xl:grid-flow-col xl:auto-cols-fr xl:gap-5">
      {steps.map((s, i) => (
        <li key={i} className="relative min-w-0">
          <Reveal delay={i * 70} className="h-full">
            <div className="flex h-full min-h-20 items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft xl:min-h-44 xl:flex-col xl:items-start xl:gap-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-lg font-semibold text-ink-foreground">{num(i + 1)}</span>
              <span className="min-w-0 text-sm leading-relaxed font-semibold text-heading [overflow-wrap:anywhere] sm:text-base xl:text-sm">{tr(s)}</span>
            </div>
          </Reveal>
          {i < steps.length - 1 && (
            <span className="pointer-events-none absolute start-4 top-full flex h-7 w-10 items-center justify-center text-brand xl:start-auto xl:-end-5 xl:top-1/2 xl:h-5 xl:w-5 xl:-translate-y-1/2" aria-hidden="true">
              <ArrowDown className="size-4 xl:hidden" />
              <ArrowRight className="hidden size-4 xl:block rtl:rotate-180" />
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function NetworkPage() {
  const { tr, num } = useI18n();
  const stats = [
    { value: manufacturers.length, label: ui.home.statsManufacturers },
    { value: new Set(manufacturers.map((m) => m.country)).size, label: ui.home.statsCountries },
    { value: zones.length, label: ui.network.statZones },
    { value: 34, label: ui.network.statProvinces },
  ];
  return (
    <>
      <PageHero eyebrow={ui.network.eyebrow} title={ui.network.title} lead={ui.network.lead} />

      <section className="container-page -mt-px">
        <dl className="grid grid-cols-2 divide-x divide-y overflow-hidden rounded-b-[2rem] border border-t-0 bg-card shadow-soft md:grid-cols-4 md:divide-y-0 rtl:divide-x-reverse">
          {stats.map((s, i) => (
            <div key={i} className="px-6 py-8 text-center">
              <dd className="font-display text-4xl font-semibold text-brand"><Counter value={s.value} /></dd>
              <dt className="mt-2 text-sm font-medium text-muted-foreground">{tr(s.label)}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-page mt-24">
        <SectionHeading title={ui.network.partnersTitle} />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {manufacturers.map((m, i) => {
            const count = productsByManufacturer(m.id).length;
            return (
              <Reveal key={m.id} delay={(i % 2) * 100}>
                <article className="card-lift flex h-full flex-col rounded-[2rem] border bg-card p-8 shadow-soft">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-3xl font-semibold" dir="ltr">{m.name}</h3>
                    <span className="rounded-full bg-brand-soft px-4 py-1.5 text-sm font-bold text-accent-foreground">{tr(countries[m.country])}</span>
                  </div>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{tr(m.description)}</p>
                  {count > 0 && (
                    <Link to="/products" search={{ manufacturer: [m.id] }} className="mt-auto inline-flex items-center gap-2 pt-6 font-bold text-heading hover:text-accent-foreground">
                      {productCount(count, tr, num)}
                      <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mt-24 border-y bg-surface py-20">
        <div className="container-page">
          <SectionHeading title={ui.network.importTitle} />
          <Flow steps={importPath} />
          <p className="mt-6 flex items-start gap-3 rounded-2xl bg-brand-soft p-4 text-sm font-medium text-accent-foreground">
            <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            {tr(ui.network.importNote)}
          </p>
          <SectionHeading title={ui.network.domesticTitle} className="mt-20" />
          <Flow steps={domesticPath} />
        </div>
      </section>

      <section className="container-page mt-24">
        <SectionHeading title={ui.network.whoTitle} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {partnerTypes.map((p, i) => (
            <Reveal key={i} delay={i * 80}>
              <article className="card-lift h-full rounded-3xl border bg-card p-6 shadow-soft">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-accent-foreground">
                  <Icon name={p.icon} className="size-6" />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{tr(p.title)}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{tr(p.text)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page mt-24">
        <SectionHeading title={ui.network.zonesTitle} lead={ui.network.zonesLead} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {zones.map((z, i) => (
            <Reveal key={i} delay={(i % 4) * 70}>
              <article className="h-full rounded-3xl border bg-card p-6 shadow-soft">
                <span className="font-display text-sm font-semibold text-brand" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-xl font-semibold">{tr(z.name)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{tr(z.provinces)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page mt-24">
        <SectionHeading title={ui.network.stepsTitle} />
        <Flow steps={dealerSteps} />
      </section>

      <CtaBand />
    </>
  );
}
