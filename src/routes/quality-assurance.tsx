import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { DynamicForm } from "@/components/site/DynamicForm";
import { Badge } from "@/components/site/Cms";
import { Reveal } from "@/components/site/Reveal";
import { PageHero, SectionHeading } from "@/components/site/Sections";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { qualitySteps } from "@/data/company";
import { fx } from "@/data/extra";
import { pg } from "@/data/pages";
import { useContent, useTx } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/quality-assurance")({
  head: () => seo("Quality Assurance — Afghan Tolo Trading Company", "How Afghan Tolo looks after quality from manufacturer selection to distribution, and how to report a product quality complaint or a suspected adverse reaction."),
  component: QualityPage,
});

function QualityPage() {
  const { tr, num } = useI18n();
  const tx = useTx();
  const blocks = useContent("content_blocks").rows.filter((b) => b.page === "quality");
  return (
    <>
      <PageHero eyebrow={pg.quality.eyebrow} title={pg.quality.title} lead={pg.quality.lead} />
      <section className="container-page mt-20">
        <SectionHeading title={pg.quality.approach} />
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">{tr(fx.quality.note)}</p>
        <ol className="mt-10 grid gap-4 md:grid-cols-2">
          {qualitySteps.map((s, i) => (
            <Reveal key={i} delay={(i % 2) * 80}>
              <li className="flex h-full gap-5 rounded-3xl border bg-card p-6 shadow-soft">
                <span className="font-display text-4xl font-semibold text-brand">{num(i + 1)}</span>
                <span>
                  <span className="block text-xl font-semibold text-heading">{tr(s.title)}</span>
                  <span className="mt-2 block leading-relaxed text-muted-foreground">{tr(s.text)}</span>
                </span>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mt-20 border-y bg-surface py-20">
        <div className="container-page">
          <SectionHeading title={pg.quality.more} />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {fx.quality.areas.map((area) => (
              <article key={area.title.en} className="rounded-3xl border bg-card p-6 shadow-soft">
                <Badge tone={area.pending ? "muted" : "good"}>{tr(area.pending ? fx.quality.pending : fx.quality.current)}</Badge>
                <h3 className="mt-4 text-xl font-semibold">{tr(area.title)}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{tr(area.text)}</p>
              </article>
            ))}
          </div>
          {blocks.length > 0 && (
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {blocks.map((b) => (
                <article key={b.id} className="rounded-3xl border bg-card p-6 shadow-soft">
                  <ShieldCheck className="size-7 text-brand" aria-hidden="true" />
                  <h3 className="mt-4 text-xl font-semibold">{tx(b.title)}</h3>
                  <p className="mt-2 leading-relaxed whitespace-pre-line text-muted-foreground">{tx(b.body)}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="report" className="container-page mt-20 scroll-mt-28">
        <SectionHeading title={pg.quality.reportTitle} lead={pg.quality.reportLead} />
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">{tr(fx.quality.reportIntro)}</p>
        <Tabs defaultValue="complaint" className="mt-10">
          <TabsList className="h-auto flex-wrap justify-start gap-2 rounded-2xl bg-surface p-2">
            <TabsTrigger value="complaint" className="min-h-11 rounded-xl px-4">{tr(pg.quality.tabComplaint)}</TabsTrigger>
            <TabsTrigger value="adverse" className="min-h-11 rounded-xl px-4">{tr(pg.quality.tabAdverse)}</TabsTrigger>
          </TabsList>
          <TabsContent value="complaint" className="mt-6 rounded-[2rem] border bg-card p-6 shadow-soft md:p-10">
            <DynamicForm form="complaint" />
          </TabsContent>
          <TabsContent value="adverse" className="mt-6 rounded-[2rem] border bg-card p-6 shadow-soft md:p-10">
            <p className="mb-7 flex items-start gap-3 rounded-2xl bg-destructive/10 p-4 text-sm font-medium text-destructive">
              <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              {tr(pg.quality.adverseNote)}
            </p>
            <DynamicForm form="adverse" />
          </TabsContent>
        </Tabs>
      </section>
    </>
  );
}
