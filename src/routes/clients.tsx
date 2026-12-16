import { createFileRoute } from "@tanstack/react-router";
import { Building2, Quote } from "lucide-react";
import { Badge, EmptyState, LoadError, LoadingCards } from "@/components/site/Cms";
import { DynamicForm } from "@/components/site/DynamicForm";
import { Reveal } from "@/components/site/Reveal";
import { PageHero, SectionHeading } from "@/components/site/Sections";
import { fx } from "@/data/extra";
import { pg } from "@/data/pages";
import { useContent, useMediaUrl, useTx, type Client } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/clients")({
  head: () => seo("Clients & Partners — Afghan Tolo Trading Company", "Hospitals, pharmacies, healthcare institutions and commercial partners Afghan Tolo works with, and a form to share your feedback."),
  component: ClientsPage,
});

function ClientCard({ client }: { client: Client }) {
  const { tr } = useI18n();
  const tx = useTx();
  const logo = useMediaUrl(client.logo_path);
  return (
    <article className="card-lift flex h-full flex-col rounded-3xl border bg-card p-6 shadow-soft">
      <span className="flex h-16 w-28 items-center justify-center overflow-hidden rounded-2xl bg-surface text-primary">
        {logo ? <img src={logo} alt="" loading="lazy" className="max-h-full max-w-full object-contain" /> : <Building2 className="size-7" aria-hidden="true" />}
      </span>
      {client.is_sample && <Badge tone="bad" className="mt-4 self-start">{tr(fx.clients.demo)}</Badge>}
      <p className="mt-5 text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(pg.clients.categories[client.category] ?? fx.clients.categories[client.category] ?? pg.clients.categories["commercial"]!)}</p>
      <h3 className="mt-2 text-xl font-semibold">{tx(client.name)}</h3>
      {tx(client.description) && <p className="mt-2 leading-relaxed text-muted-foreground">{tx(client.description)}</p>}
      <dl className="mt-4 space-y-1 text-sm text-muted-foreground">
        {client.country && <div><dt className="inline font-semibold text-heading">{tr(fx.clients.country)}: </dt><dd className="inline">{client.country}</dd></div>}
        {client.partnership_type && <div><dt className="inline font-semibold text-heading">{tr(fx.clients.partnership)}: </dt><dd className="inline">{client.is_sample ? tr(fx.clients.replace) : client.partnership_type}</dd></div>}
      </dl>
      {client.website && !client.is_sample && /^https:\/\//.test(client.website) && <a href={client.website} target="_blank" rel="noreferrer" className="mt-auto pt-4 text-sm font-bold text-heading hover:text-accent-foreground">{tr(pg.common.website)}</a>}
    </article>
  );
}

function ClientsPage() {
  const tx = useTx();
  const clientsQ = useContent("clients");
  const samples: Client[] = fx.clients.samples.map((sample, index) => ({
    id: `sample-${sample.category}`,
    sort_order: index,
    name: sample.name,
    category: sample.category,
    description: sample.text,
    website: null,
    logo_path: null,
    country: null,
    partnership_type: "sample",
    is_sample: true,
  }));
  const clients = clientsQ.rows.length > 0 ? clientsQ.rows : clientsQ.loading || clientsQ.failed ? [] : samples;
  const testimonials = useContent("testimonials").rows;
  return (
    <>
      <PageHero eyebrow={pg.clients.eyebrow} title={pg.clients.title} lead={pg.clients.lead} />
      <section className="container-page mt-20">
        <SectionHeading title={pg.clients.directory} />
        <div className="mt-10">
          {clientsQ.loading ? (
            <LoadingCards />
          ) : clientsQ.failed ? (
            <LoadError retry={clientsQ.retry} />
          ) : clients.length === 0 ? (
            <EmptyState title={pg.clients.empty} text={pg.clients.emptyText} />
          ) : (
            <>
              {clients.some((client) => client.is_sample) && <p className="mb-6 max-w-3xl leading-relaxed text-muted-foreground">{tx(fx.clients.demoNote)}</p>}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {clients.map((c, i) => <Reveal key={c.id} delay={(i % 3) * 70}><ClientCard client={c} /></Reveal>)}
              </div>
            </>
          )}
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="mt-24 border-y bg-surface py-20">
          <div className="container-page">
            <SectionHeading title={pg.clients.testimonials} />
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {testimonials.map((t) => (
                <figure key={t.id} className="rounded-3xl border bg-card p-7 shadow-soft">
                  <Quote className="size-8 text-brand rtl:-scale-x-100" aria-hidden="true" />
                  <blockquote className="mt-4 text-lg leading-relaxed text-foreground/85">{tx(t.quote)}</blockquote>
                  <figcaption className="mt-5 text-sm">
                    <span className="block font-bold text-heading">{t.author}</span>
                    <span className="text-muted-foreground">{[tx(t.position), t.organization].filter(Boolean).join(" · ")}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="feedback" className="container-page mt-24 scroll-mt-28">
        <SectionHeading title={pg.clients.feedbackTitle} lead={pg.clients.feedbackLead} />
        <div className="mt-10 rounded-[2rem] border bg-card p-6 shadow-soft md:p-10">
          <DynamicForm form="feedback" />
        </div>
      </section>
    </>
  );
}
