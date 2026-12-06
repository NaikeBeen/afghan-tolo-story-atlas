import { createFileRoute } from "@tanstack/react-router";
import { Eye, Target } from "lucide-react";
import rameZithro from "@/assets/rame-zithro.jpg.asset.json";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, LeaderMessage, PageHero, SectionHeading } from "@/components/site/Sections";
import { about, leaders, qualitySteps } from "@/data/company";
import { ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Afghan Tolo Trading Company" },
      { name: "description", content: "Afghan Tolo is a registered, licensed Afghan company trading in medicines and medical equipment since 2004. Read our mission, vision, values and leadership messages." },
      { property: "og:title", content: "About Afghan Tolo Trading Company" },
      { property: "og:description", content: "A registered, licensed Afghan company trading in medicines and medical equipment since 2004." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { tr } = useI18n();
  return (
    <>
      <PageHero eyebrow={ui.about.eyebrow} title={ui.about.title} lead={about.paragraphs[0]!} />

      <section className="container-page mt-20 grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <div className="overflow-hidden rounded-[2rem] border-4 border-card shadow-lift">
            <img src={rameZithro.url} alt="Medicine pack on a pharmacy counter" loading="lazy" width={1080} height={720} className="aspect-4/3 w-full object-cover" />
          </div>
        </Reveal>
        <div>
          <SectionHeading eyebrow={ui.about.eyebrow} title={ui.about.overview} />
          <Reveal delay={100} className="mt-6 space-y-4 text-lg leading-relaxed text-foreground/85">
            {about.paragraphs.slice(1).map((p, i) => (
              <p key={i}>{tr(p)}</p>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="container-page mt-24">
        <SectionHeading title={ui.about.history} />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {ui.about.historyItems.map((item, i) => (
            <Reveal key={i} delay={i * 100}>
              <li className="relative h-full rounded-3xl border bg-card p-7 shadow-soft">
                <span className="font-display text-4xl font-semibold text-brand" dir="ltr">
                  {item.year || (i === ui.about.historyItems.length - 1 ? tr(ui.about.today) : "→")}
                </span>
                <p className="mt-4 leading-relaxed text-foreground/85">{tr(item.text)}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mt-24 border-y bg-surface py-20">
        <div className="container-page grid gap-6 md:grid-cols-2">
          {[
            { icon: Target, title: ui.about.mission, text: about.mission },
            { icon: Eye, title: ui.about.vision, text: about.vision },
          ].map((b, i) => (
            <Reveal key={i} delay={i * 100}>
              <article className="h-full rounded-[2rem] border bg-card p-8 shadow-soft md:p-10">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand text-brand-foreground">
                  <b.icon className="size-7" aria-hidden="true" />
                </span>
                <h2 className="mt-6 text-3xl font-semibold">{tr(b.title)}</h2>
                <p className="mt-4 text-lg leading-relaxed text-foreground/85">{tr(b.text)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page mt-24">
        <SectionHeading title={ui.about.values} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {about.values.map((v, i) => (
            <Reveal key={i} delay={i * 70}>
              <li className="card-lift h-full rounded-3xl border bg-card p-6 shadow-soft">
                <span className="font-display text-3xl font-semibold text-brand" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-4 font-semibold text-heading">{tr(v)}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="container-page mt-24">
        <SectionHeading eyebrow={ui.home.leadEyebrow} title={ui.about.leadership} />
        <div className="mt-12 space-y-8">
          {leaders.map((leader, i) => (
            <Reveal key={leader.id}>
              <LeaderMessage leader={leader} flip={i % 2 === 1} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page mt-24">
        <SectionHeading title={ui.about.quality} lead={ui.about.qualityLead} />
        <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {qualitySteps.map((s, i) => (
            <Reveal key={i} delay={i * 80}>
              <li className="h-full rounded-3xl border-t-4 border-t-brand bg-card p-6 shadow-soft">
                <h3 className="text-xl font-semibold">{tr(s.title)}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{tr(s.text)}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <CtaBand />
    </>
  );
}
