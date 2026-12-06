import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, Monogram, PageHero } from "@/components/site/Sections";
import { leaders } from "@/data/company";
import { ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Our Team — Afghan Tolo Trading Company" },
      { name: "description", content: "Meet the leadership of Afghan Tolo Trading Company: Chairman Haji Seyed Nasim Banuri and Vice Chairman Haji Mohammad Aziz Fazli." },
      { property: "og:title", content: "Our Team — Afghan Tolo Trading Company" },
      { property: "og:description", content: "The leadership of Afghan Tolo Trading Company." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TeamPage,
});

function TeamPage() {
  const { tr } = useI18n();
  return (
    <>
      <PageHero eyebrow={ui.team.eyebrow} title={ui.team.title} lead={ui.team.lead} />
      <section className="container-page mt-20 grid gap-8 md:grid-cols-2">
        {leaders.map((leader, i) => (
          <Reveal key={leader.id} delay={i * 120}>
            <article className="group card-lift flex h-full flex-col overflow-hidden rounded-[2rem] border bg-card shadow-soft">
              <Monogram leader={leader} className="aspect-16/10 w-full rounded-none" />
              <div className="flex flex-1 flex-col p-8">
                <p className="text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(leader.department)}</p>
                <h2 className="mt-3 text-3xl font-semibold">{tr(leader.name)}</h2>
                <p className="mt-1 text-lg font-semibold text-muted-foreground">{tr(leader.role)}</p>
                <p className="mt-5 leading-relaxed text-foreground/85">{tr(leader.message[0]!)}</p>
                <Link to="/about" hash={leader.id} className="mt-auto inline-flex items-center gap-2 pt-6 font-bold text-heading hover:text-accent-foreground">
                  {tr(ui.cta.readMessage)}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
      </section>
      <CtaBand type="general" />
    </>
  );
}
