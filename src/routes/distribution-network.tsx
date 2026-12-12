import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { Badge, LoadError, inputClass } from "@/components/site/Cms";
import { Counter } from "@/components/site/Counter";
import { Icon } from "@/components/site/icons";
import { Reveal } from "@/components/site/Reveal";
import { Flow, PageHero, SectionHeading } from "@/components/site/Sections";
import { ZoneMapSection } from "@/components/site/ZoneMapSection";
import { dealerSteps, partnerTypes } from "@/data/network";
import { pg } from "@/data/pages";
import { useContent, useTx, type Province } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { Selection } from "@/lib/zone-map";

export const Route = createFileRoute("/distribution-network")({
  head: () => seo("Distribution Network — Afghan Tolo Trading Company", "Afghan Tolo's commercial zones across Afghanistan's 34 provinces, the status of each province and how to become a representative."),
  component: DistributionPage,
});

const tone = (status: string) => (status === "hq" || status === "active" ? "good" : status === "covered" ? "info" : "muted");

function DistributionPage() {
  const { tr } = useI18n();
  const tx = useTx();
  const zonesQ = useContent("commercial_zones");
  const provincesQ = useContent("provinces");
  const locationsQ = useContent("distribution_locations");
  const zones = zonesQ.rows;
  const provinces = provincesQ.rows;
  const locations = locationsQ.rows;
  const loading = zonesQ.loading || provincesQ.loading || locationsQ.loading;
  const failed = zonesQ.failed || provincesQ.failed || locationsQ.failed;
  const retry = () => { zonesQ.retry(); provincesQ.retry(); locationsQ.retry(); };
  const [q, setQ] = useState("");
  // One selection shared by the map and the province list below it.
  const [selection, setSelection] = useState<Selection>(null);
  const selected = selection?.kind === "province" ? (provinces.find((p) => p.id === selection.id) ?? null) : null;

  const needle = q.trim().toLowerCase();
  const match = (p: Province) => !needle || [p.name?.en, p.name?.fa, p.name?.ps].some((n) => n?.toLowerCase().includes(needle));
  const statusLabel = (s: string) => tr(pg.dist.status[s] ?? pg.dist.status["open"]!);
  const zoneOf = (p: Province) => zones.find((z) => z.id === p.zone_id);
  const repProvinces = new Set([
    ...provinces.filter((p) => p.status === "active").map((p) => p.id),
    ...locations.filter((x) => x.status === "active" && x.office_type === "representative" && x.province_id).map((x) => x.province_id),
  ]);
  // What the company has defined, kept apart from what is operating today.
  const structure = [
    { value: provinces.length, label: pg.dist.statProvinces },
    { value: zones.length, label: pg.dist.statZones },
    { value: provinces.filter((p) => p.status === "open").length, label: pg.dist.statOpen },
  ];
  const operations = [
    { value: zones.filter((z) => z.status === "active").length, label: pg.dist.statActiveZones },
    { value: locations.filter((x) => x.status === "active").length, label: pg.dist.statLocations },
    { value: repProvinces.size, label: pg.dist.statActive },
    { value: provinces.filter((p) => ["hq", "active", "covered"].includes(p.status)).length, label: pg.dist.statCovered },
  ];
  const statGroup = (title: typeof pg.dist.structureTitle, note: typeof pg.dist.structureNote, items: typeof structure, cols: string) => (
    <div className="p-6 md:p-8">
      <h2 className="text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(title)}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{tr(note)}</p>
      <dl className={cn("mt-6 grid grid-cols-2 gap-x-4 gap-y-6", cols)}>
        {items.map((s, i) => (
          <div key={i} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-sm font-medium text-muted-foreground">{tr(s.label)}</dt>
            <dd className="font-display text-4xl font-semibold text-brand">
              {loading ? <span className="block h-10 w-14 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" aria-label={tr(pg.common.loading)} />
                : s.value > 0 ? <Counter value={s.value} />
                : <span title={tr(pg.dist.notPublished)}><span aria-hidden="true">—</span><span className="sr-only">{tr(pg.dist.notPublished)}</span></span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
  const selectedLocations = locations.filter((x) => x.province_id === selected?.id);

  return (
    <>
      <PageHero eyebrow={pg.dist.eyebrow} title={pg.dist.title} lead={pg.dist.lead} />

      <section className="container-page -mt-px">
        {failed ? (
          <LoadError retry={retry} className="mt-10" />
        ) : (
          <div className="grid divide-y overflow-hidden rounded-b-[2rem] border border-t-0 bg-card shadow-soft lg:grid-cols-[3fr_4fr] lg:divide-x lg:divide-y-0 rtl:divide-x-reverse">
            {statGroup(pg.dist.structureTitle, pg.dist.structureNote, structure, "sm:grid-cols-3")}
            {statGroup(pg.dist.operationsTitle, pg.dist.operationsNote, operations, "sm:grid-cols-4")}
          </div>
        )}
      </section>

      <ZoneMapSection zones={zones} provinces={provinces} locations={locations} selection={selection} onSelect={setSelection} />

      <section className="container-page mt-24">
        <SectionHeading title={pg.dist.zonesTitle} lead={pg.dist.selectHint} />
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <label className="relative block w-full sm:w-80">
            <span className="sr-only">{tr(pg.dist.searchProvince)}</span>
            <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr(pg.dist.searchProvince)} className={`${inputClass} ps-12`} />
          </label>
          <ul className="flex flex-wrap gap-2" aria-label={tr(pg.common.legend)}>
            {["hq", "active", "covered", "planned", "open"].map((s) => <li key={s}><Badge tone={tone(s)}>{statusLabel(s)}</Badge></li>)}
          </ul>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {loading && Array.from({ length: 4 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-3xl border bg-card motion-reduce:animate-none" />)}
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
                          <button type="button" aria-pressed={selected?.id === p.id} onClick={() => setSelection({ kind: "province", id: p.id })}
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
