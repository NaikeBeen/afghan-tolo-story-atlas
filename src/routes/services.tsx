import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/site/icons";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, PageHero } from "@/components/site/Sections";
import { services } from "@/data/services";
import { ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Afghan Tolo Trading Company" },
      { name: "description", content: "Medicine import, supply and distribution, wholesale cooperation, manufacturer partnerships and medical equipment supply in Afghanistan." },
      { property: "og:title", content: "Services — Afghan Tolo Trading Company" },
      { property: "og:description", content: "Import, supply and distribution of medicines for Afghanistan's health sector." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

const inquiryFor: Record<string, string> = {
  equipment: "equipment", wholesale: "wholesale", distribution: "distribution", manufacturers: "manufacturer", b2b: "distribution",
};

function ServicesPage() {
  const { tr } = useI18n();
  return (
    <>
      <PageHero eyebrow={ui.services.eyebrow} title={ui.services.title} lead={ui.services.lead} />
      <section className="container-page mt-20 grid gap-6 md:grid-cols-2">
        {services.map((s, i) => (
          <Reveal key={s.id} delay={(i % 2) * 100}>
            <article id={s.id} className="group card-lift flex h-full scroll-mt-28 flex-col rounded-[2rem] border bg-card p-7 shadow-soft md:p-9">
              <div className="flex items-start justify-between gap-4">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-accent-foreground transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                  <Icon name={s.icon} className="size-7" />
                </span>
                <span className="font-display text-3xl font-semibold text-border" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
              </div>
              {s.additional && <p className="mt-6 -mb-4 text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(ui.services.additional)}</p>}
              <h2 className="mt-6 text-2xl font-semibold">{tr(s.title)}</h2>
              <p className="mt-3 font-semibold text-heading">{tr(s.short)}</p>
              <p className="mt-3 leading-relaxed text-muted-foreground">{tr(s.detail)}</p>
              <Link to="/contact" search={{ type: inquiryFor[s.id] ?? "general" }} className="mt-auto inline-flex items-center gap-2 pt-6 font-bold text-heading hover:text-accent-foreground">
                {tr(ui.services.ask)}
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </article>
          </Reveal>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
