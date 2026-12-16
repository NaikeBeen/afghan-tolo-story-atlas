import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Badge, EmptyState, LoadError, LoadingCards } from "@/components/site/Cms";
import { PageHero, SectionHeading } from "@/components/site/Sections";
import { fx } from "@/data/extra";
import { pg } from "@/data/pages";
import { useContent, useDate, useMediaUrl, useTx, type EventItem } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/scientific-affairs")({
  head: () => seo("Scientific Affairs — Afghan Tolo Trading Company", "Scientific meetings, seminars and approved product information for healthcare professionals from Afghan Tolo Trading Company."),
  component: ScientificPage,
});

function EventCard({ event }: { event: EventItem }) {
  const { tr } = useI18n();
  const tx = useTx();
  const date = useDate();
  const image = useMediaUrl(event.image_path);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-soft">
      {image && <img src={image} alt="" loading="lazy" className="aspect-16/9 w-full object-cover" />}
      <div className="flex flex-1 flex-col p-6">
        <Badge className="self-start">{tr(pg.sci.categories[event.category] ?? pg.sci.categories["meeting"]!)}</Badge>
        <h3 className="mt-4 text-xl font-semibold">{tx(event.title)}</h3>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          {event.event_date && <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4 text-brand" aria-hidden="true" />{date(event.event_date)}</span>}
          {tx(event.location) && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-brand" aria-hidden="true" />{tx(event.location)}</span>}
        </p>
        {tx(event.description) && <p className="mt-3 leading-relaxed whitespace-pre-line text-muted-foreground">{tx(event.description)}</p>}
        {tx(event.registration_info) && <p className="mt-4 rounded-2xl bg-brand-soft p-3 text-sm text-accent-foreground"><span className="font-bold">{tr(pg.sci.registration)}: </span>{tx(event.registration_info)}</p>}
        {event.gallery_paths && event.gallery_paths.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {event.gallery_paths.map((path) => <EventPhoto key={path} path={path} />)}
          </div>
        )}
      </div>
    </article>
  );
}

function EventPhoto({ path }: { path: string }) {
  const image = useMediaUrl(path);
  if (!image) return null;
  return <img src={image} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />;
}

function ScientificPage() {
  const { tr } = useI18n();
  const eventsQ = useContent("events");
  const events = eventsQ.rows;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.event_date && e.event_date >= today).reverse();
  const past = events.filter((e) => !e.event_date || e.event_date < today);
  return (
    <>
      <PageHero eyebrow={pg.sci.eyebrow} title={pg.sci.title} lead={pg.sci.lead} />
      <section className="container-page mt-20">
        <SectionHeading title={fx.sci.typesTitle} />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {fx.sci.types.map((type) => (
            <article key={type.id} className="rounded-3xl border bg-card p-6 shadow-soft">
              <h3 className="text-xl font-semibold">{tr(type.title)}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{tr(type.text)}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">
          {tr(fx.sci.newsText)}{" "}
          <Link to="/news" className="font-bold text-heading hover:text-accent-foreground">{tr(pg.news.allNews)}</Link>
        </p>
      </section>
      <section className="container-page mt-16">
        {eventsQ.loading ? (
          <LoadingCards />
        ) : eventsQ.failed ? (
          <LoadError retry={eventsQ.retry} />
        ) : events.length === 0 ? (
          <EmptyState title={pg.sci.empty} text={fx.sci.emptyText} />
        ) : (
          <>
            {upcoming.length > 0 && (
              <>
                <SectionHeading title={pg.sci.upcoming} />
                <div className="mt-8 mb-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{upcoming.map((e) => <EventCard key={e.id} event={e} />)}</div>
              </>
            )}
            {past.length > 0 && (
              <>
                <SectionHeading title={pg.sci.past} />
                <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{past.map((e) => <EventCard key={e.id} event={e} />)}</div>
              </>
            )}
          </>
        )}
      </section>
      <section className="container-page mt-24">
        <div className="rounded-[2rem] bg-ink p-8 text-ink-foreground md:flex md:items-center md:justify-between md:gap-10 md:p-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold text-ink-foreground">{tr(pg.sci.requestTitle)}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-muted">{tr(pg.sci.requestText)}</p>
          </div>
          <Link to="/business-cooperation" search={{ form: "scientific" }} className="btn btn-brand mt-6 md:mt-0">
            {tr(pg.sci.requestCta)}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
