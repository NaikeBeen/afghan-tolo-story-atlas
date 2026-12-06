import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { Badge, inputClass } from "@/components/site/Cms";
import { Counter } from "@/components/site/Counter";
import { Icon } from "@/components/site/icons";
import { Reveal } from "@/components/site/Reveal";
import { Flow, PageHero, SectionHeading } from "@/components/site/Sections";
import { dealerSteps, partnerTypes } from "@/data/network";
import { pg } from "@/data/pages";
import { useContent, useTx, type Province } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/distribution-network")({
  head: () => seo("Distribution Network — Afghan Tolo Trading Company", "Afghan Tolo's commercial zones across Afghanistan's 34 provinces, the status of each province and how to become a representative."),
  component: DistributionPage,
});

const tone = (status: string) => (status === "hq" || status === "active" ? "good" : status === "covered" ? "info" : "muted");

function DistributionPage() {
  const { tr } = useI18n();
  const tx = useTx();
  const zones = useContent("commercial_zones").rows;
  const provinces = useContent("provinces").rows;
  const locations = useContent("distribution_locations").rows;
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Province | null>(null);

  const needle = q.trim().toLowerCase();
  const match = (p: Province) => !needle || [p.name?.en, p.name?.fa, p.name?.ps].some((n) => n?.toLowerCase().includes(needle));
  const statusLabel = (s: string) => tr(pg.dist.status[s] ?? pg.dist.status["open"]!);
  const zoneOf = (p: Province) => zones.find((z) => z.id === p.zone_id);
  const stats = [
    { value: zones.length, label: pg.dist.statZones },
    { value: provinces.length, label: pg.dist.statProvinces },
    { value: provinces.filter((p) => p.status === "open").length, label: pg.dist.statOpen },
    { value: provinces.filter((p) => p.status === "active").length, label: pg.dist.statActive },
  ];
  const selectedLocations = locations.filter((x) => x.province_id === selected?.id);

  return (
    <>
      <PageHero eyebrow={pg.dist.eyebrow} title={pg.dist.title} lead={pg.dist.lead} />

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
        <SectionHeading title={pg.dist.zonesTitle} lead={pg.dist.selectHint} />
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <label className="relative block w-full sm:w-80">
            <span className="sr-only">{tr(pg.dist.searchProvince)}</span>
            <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr(pg.dist.searchProvince)} className={`${inputClass} ps-12`} />
          </label>
          <ul className="flex flex-wrap gap-2" aria-label="Legend">
            {["hq", "active", "covered", "planned", "open"].map((s) => <li key={s}><Badge tone={tone(s)}>{statusLabel(s)}</Badge></li>)}
          </ul>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {zones.map((z, i) => {
              const list = provinces.filter((p) => p.zone_id === z.id && match(p));
              if (needle && list.length === 0) return null;
              return (
                <Reveal key={z.id} delay={(i % 2) * 70}>
                  <article className="h-full rounded-3xl border bg-card p-6 shadow-soft">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-xl font-semibold">{tx(z.name)}</h3>
                      <Badge tone={z.status === "active" ? "good" : "muted"}>{tr(z.status === "active" ? pg.dist.activeZone : pg.dist.plannedZone)}</Badge>
                    </div>
                    {z.manager_name && <p className="mt-2 text-sm text-muted-foreground">{tr(pg.dist.zoneManager)}: <span className="font-semibold text-heading">{z.manager_name}</span></p>}
                    {tx(z.description) && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tx(z.description)}</p>}
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {list.map((p) => (
                        <li key={p.id}>
                          <button type="button" aria-pressed={selected?.id === p.id} onClick={() => setSelected(p)}
                            className={cn("min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors hover:border-brand",
                              selected?.id === p.id ? "border-brand bg-brand text-brand-foreground" : p.status === "hq" || p.status === "active" ? "border-transparent bg-brand-soft text-accent-foreground" : "bg-background text-heading")}>
                            {tx(p.name)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              );
            })}
            {needle && !provinces.some(match) && <p className="py-8 text-muted-foreground">{tr(pg.common.noResults)}</p>}
          </div>

          <aside className="rounded-3xl bg-ink p-7 text-ink-foreground lg:sticky lg:top-28" aria-live="polite">
            {selected ? (
              <>
                <MapPin className="size-8 text-brand" aria-hidden="true" />
                <h3 className="mt-4 text-3xl font-semibold text-ink-foreground">{tx(selected.name)}</h3>
                <p className="mt-3"><Badge tone={tone(selected.status)} className={selected.status === "open" || selected.status === "planned" ? "border-ink-foreground/40 text-ink-foreground" : ""}>{statusLabel(selected.status)}</Badge></p>
                <dl className="mt-6 space-y-3 text-sm">
                  {zoneOf(selected) && <div><dt className="text-ink-muted">{tr(pg.dist.zone)}</dt><dd className="font-semibold">{tx(zoneOf(selected)?.name)}</dd></div>}
                  {selected.representative && <div><dt className="text-ink-muted">{tr(pg.dist.representative)}</dt><dd className="font-semibold">{selected.representative}</dd></div>}
                  {selected.contact && <div><dt className="text-ink-muted">{tr(pg.dist.contact)}</dt><dd className="font-semibold" dir="ltr">{selected.contact}</dd></div>}
                  {tx(selected.coverage) && <div><dt className="text-ink-muted">{tr(pg.dist.coverage)}</dt><dd className="font-semibold">{tx(selected.coverage)}</dd></div>}
                  {selectedLocations.map((x) => (
                    <div key={x.id}><dt className="text-ink-muted">{tr(pg.dist.officeTypes[x.office_type] ?? pg.dist.officeTypes["office"]!)} — {tr(pg.dist.status[x.status] ?? pg.dist.status["planned"]!)}</dt><dd className="font-semibold">{[tx(x.city), tx(x.address)].filter(Boolean).join("، ")}</dd></div>
                  ))}
                </dl>
                {selected.status === "open" && (
                  <Link to="/business-cooperation" search={{ form: "representation", province: selected.id }} className="btn btn-brand mt-7">
                    {tr(pg.dist.applyNow)}
                    <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                )}
              </>
            ) : (
              <>
                <MapPin className="size-8 text-brand" aria-hidden="true" />
                <p className="mt-4 text-lg leading-relaxed text-ink-muted">{tr(pg.dist.selectHint)}</p>
              </>
            )}
          </aside>
        </div>
      </section>

      <section className="mt-24 border-y bg-surface py-20">
        <div className="container-page">
          <SectionHeading title={pg.dist.whoTitle} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {partnerTypes.map((p, i) => (
              <Reveal key={i} delay={i * 80}>
                <article className="card-lift h-full rounded-3xl border bg-card p-6 shadow-soft">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-accent-foreground"><Icon name={p.icon} className="size-6" /></span>
                  <h3 className="mt-5 text-xl font-semibold">{tr(p.title)}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{tr(p.text)}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page mt-24">
        <SectionHeading title={pg.dist.becomeTitle} lead={pg.dist.becomeText} />
        <Flow steps={dealerSteps} />
        <Link to="/business-cooperation" search={{ form: "representation" }} className="btn btn-brand mt-10">
          {tr(pg.dist.applyNow)}
          <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
