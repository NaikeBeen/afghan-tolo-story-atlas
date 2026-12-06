import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, CalendarClock, MapPin } from "lucide-react";
import { useState } from "react";
import { Badge, EmptyState } from "@/components/site/Cms";
import { DynamicForm } from "@/components/site/DynamicForm";
import { PageHero, SectionHeading } from "@/components/site/Sections";
import { pg } from "@/data/pages";
import { useContent, useDate, useTx, type Vacancy } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/careers")({
  head: () => seo("Careers — Afghan Tolo Trading Company", "Current vacancies at Afghan Tolo Trading Company and an online job application form."),
  component: CareersPage,
});

function CareersPage() {
  const { tr } = useI18n();
  const tx = useTx();
  const date = useDate();
  const today = new Date().toISOString().slice(0, 10);
  const vacancies = useContent("job_vacancies").rows.filter((v) => !v.deadline || v.deadline >= today);
  const [chosen, setChosen] = useState<Vacancy | null>(null);
  const apply = (v: Vacancy) => {
    setChosen(v);
    document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <>
      <PageHero eyebrow={pg.careers.eyebrow} title={pg.careers.title} lead={pg.careers.lead} />
      <section className="container-page mt-20">
        <SectionHeading title={pg.careers.vacancies} />
        <div className="mt-10">
          {vacancies.length === 0 ? (
            <EmptyState title={pg.careers.empty} text={pg.careers.emptyText} />
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {vacancies.map((v) => (
                <article key={v.id} className="flex flex-col rounded-3xl border bg-card p-7 shadow-soft">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="good">{tr(pg.careers.types[v.employment_type] ?? pg.careers.types["full_time"]!)}</Badge>
                    {tx(v.department) && <Badge>{tx(v.department)}</Badge>}
                  </div>
                  <h3 className="mt-4 text-2xl font-semibold">{tx(v.title)}</h3>
                  <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                    {tx(v.location) && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-brand" aria-hidden="true" />{tx(v.location)}</span>}
                    {v.deadline && <span className="inline-flex items-center gap-1.5"><CalendarClock className="size-4 text-brand" aria-hidden="true" />{tr(pg.careers.deadline)}: {date(v.deadline)}</span>}
                  </p>
                  {tx(v.description) && <p className="mt-4 leading-relaxed whitespace-pre-line text-foreground/85">{tx(v.description)}</p>}
                  {tx(v.requirements) && (
                    <>
                      <p className="mt-4 text-sm font-bold text-heading">{tr(pg.careers.requirements)}</p>
                      <p className="mt-1 leading-relaxed whitespace-pre-line text-muted-foreground">{tx(v.requirements)}</p>
                    </>
                  )}
                  <button type="button" className="btn btn-brand mt-6 self-start" onClick={() => apply(v)}>
                    <Briefcase className="size-4" aria-hidden="true" />
                    {tr(pg.common.apply)}
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <section id="apply" className="container-page mt-24 scroll-mt-28">
        <SectionHeading title={pg.careers.applyTitle} lead={pg.careers.applyLead} />
        <div className="mt-10 rounded-[2rem] border bg-card p-6 shadow-soft md:p-10">
          <DynamicForm key={chosen?.id ?? "general"} form="application" {...(chosen ? { preset: { position: tx(chosen.title) }, refId: chosen.id } : {})} />
        </div>
      </section>
    </>
  );
}
