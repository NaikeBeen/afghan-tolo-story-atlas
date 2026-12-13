import { createFileRoute, Link, stripSearchParams, type SearchSchemaInput } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CheckCircle2 } from "lucide-react";
import type { CSSProperties } from "react";
import farmameropen from "@/assets/farmameropen-studio.jpg";
import losartan from "@/assets/losartan-studio.jpg";
import rameZithro from "@/assets/rame-zithro-studio.jpg";
import { Counter } from "@/components/site/Counter";
import { Icon } from "@/components/site/icons";
import { MedicineShowcase, showcaseProductsQuery } from "@/components/site/MedicineShowcase";
import { NewsCard } from "@/components/site/NewsCard";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, LeaderMessage, SectionHeading } from "@/components/site/Sections";
import { SunRays } from "@/components/site/SunRays";
import { categories, countries, manufacturers, products } from "@/data/catalog";
import { about, company, leaders } from "@/data/company";
import { pg } from "@/data/pages";
import { productCount, ui } from "@/data/ui";
import { useContent } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  validateSearch: (search: { medicineCategory?: string; medicine?: string } & SearchSchemaInput) => ({
    medicineCategory: typeof search["medicineCategory"] === "string" ? search["medicineCategory"] : "",
    medicine: typeof search["medicine"] === "string" ? search["medicine"] : "",
  }),
  search: { middlewares: [stripSearchParams({ medicineCategory: "", medicine: "" })] },
  loader: ({ context }) => context.queryClient.ensureQueryData(showcaseProductsQuery),
  errorComponent: HomeLoadError,
  notFoundComponent: HomeLoadError,
  head: () => ({
    meta: [
      { title: "Afghan Tolo Trading Company — Medicine Import and Distribution in Afghanistan" },
      { name: "description", content: "Afghan Tolo Trading Company has imported, supplied and distributed medicines in Afghanistan since 2004. Explore our product catalog and cooperation options." },
      { property: "og:title", content: "Afghan Tolo Trading Company — Medicine Import and Distribution in Afghanistan" },
      { property: "og:description", content: "Importing, supplying and distributing medicines in Afghanistan since 2004." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

function HomeLoadError() {
  const { tr } = useI18n();
  return <div className="container-page py-24"><p>{tr(ui.catalog.noProducts)}</p><Link to="/products" className="btn btn-primary mt-6">{tr(ui.cta.allProducts)}</Link></div>;
}

function Hero() {
  const { tr, num } = useI18n();
  const origin = [...new Set(manufacturers.map((m) => m.country))];
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-linear-to-b from-surface to-background" />
      <div className="container-page relative grid items-center gap-14 pt-12 pb-20 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-28">
        <div>
          <p className="eyebrow animate-rise">{tr(ui.home.eyebrow)}</p>
          <h1 className="mt-6 animate-rise text-[2.6rem] leading-[1.08] font-semibold sm:text-6xl lg:text-[4.2rem]" style={delay(80)}>
            {tr(ui.home.title1)}
            <span className="block text-brand italic rtl:not-italic">{tr(ui.home.title2)}</span>
          </h1>
          <p className="mt-7 max-w-xl animate-rise text-lg leading-relaxed text-muted-foreground" style={delay(180)}>
            {tr(ui.home.lead)}
          </p>
          <div className="mt-9 flex animate-rise flex-wrap gap-3" style={delay(280)}>
            <Link to="/products" className="btn btn-brand">
              {tr(ui.cta.explore)}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <Link to="/about" className="btn btn-outline">{tr(ui.cta.aboutTolo)}</Link>
          </div>
          <div className="mt-12 flex animate-rise flex-wrap items-center gap-x-3 gap-y-2 text-sm" style={delay(380)}>
            <span className="text-muted-foreground">{tr(ui.home.partnersFrom)}</span>
            {origin.map((c) => (
              <span key={c} className="rounded-full border bg-card px-3.5 py-1.5 font-semibold text-heading">{tr(countries[c])}</span>
            ))}
          </div>
        </div>

        <div className="hero-product-scene relative mx-auto w-full max-w-xl">
          <SunRays spin className="pointer-events-none absolute -end-16 -top-20 size-80 opacity-80 md:size-96" />
          <div className="hero-product-arrival hero-product-main-arrival">
          <div className="hero-product-main relative overflow-hidden rounded-[2.2rem] border-4 border-card shadow-lift">
            <img src={rameZithro} alt="Rame-Zithro 500 mg azithromycin tablets in a studio setting" width={1080} height={720} fetchPriority="high" className="aspect-4/3 w-full object-cover" />
          </div>
          </div>
          <div className="hero-product-arrival hero-product-left-arrival absolute -start-3 -bottom-10 w-32 sm:-start-8 sm:w-40">
          <div className="hero-product-satellite hero-product-left overflow-hidden rounded-3xl border border-border bg-stage shadow-lift">
            <img src={farmameropen} alt="Farmameropen 1.0 g meropenem pack" loading="lazy" className="aspect-4/3 w-full object-cover" />
          </div>
          </div>
          <div className="hero-product-arrival hero-product-right-arrival absolute -end-2 -bottom-8 w-44 sm:-end-6 sm:w-56">
          <div className="hero-product-satellite hero-product-right overflow-hidden rounded-3xl border border-border bg-stage shadow-lift">
            <img src={losartan} alt="Losartan 50 mg film-coated tablets pack" loading="lazy" className="aspect-4/3 w-full object-cover" />
          </div>
          </div>
          <div className="hero-product-badge absolute start-5 top-5 flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-ink-foreground shadow-lift">
            <BadgeCheck className="size-4 text-brand" aria-hidden="true" />
            {tr(ui.home.since)} {num(company.founded)}
          </div>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const { tr } = useI18n();
  const years = new Date().getFullYear() - company.founded;
  const stats = [
    { value: company.founded, label: ui.home.statsFounded, animate: false },
    { value: years, label: ui.home.statsYears, animate: true },
    { value: products.length, label: ui.home.statsProducts, animate: true },
    { value: manufacturers.length, label: ui.home.statsManufacturers, animate: true },
    { value: new Set(manufacturers.map((m) => m.country)).size, label: ui.home.statsCountries, animate: true },
  ];
  return (
    <section className="container-page">
      <Reveal>
        <dl className="grid grid-cols-2 overflow-hidden rounded-[2rem] bg-ink text-ink-foreground md:grid-cols-5">
          {stats.map((s, i) => (
            <div key={i} className={`bg-ink px-6 py-9 text-center ${i === 0 ? "col-span-2 md:col-span-1" : ""}`}>
              <dd className="font-display text-5xl font-semibold text-brand"><Counter value={s.value} animate={s.animate} /></dd>
              <dt className="mt-3 text-sm font-medium text-ink-muted">{tr(s.label)}</dt>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

function HomePage() {
  const { tr, num } = useI18n();
  const featured = products.filter((p) => p.featured).slice(0, 3);
  const [chairman, vice] = leaders;
  const news = useContent("news_articles").rows.slice(0, 3);
  return (
    <>
      <Hero />
      <Stats />

      <section className="container-page mt-24 grid items-center gap-12 lg:grid-cols-2">
        <SectionHeading eyebrow={ui.home.introEyebrow} title={ui.home.introTitle} />
        <Reveal delay={120}>
          <p className="text-lg leading-relaxed text-foreground/85">{tr(about.paragraphs[0]!)}</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">{tr(about.paragraphs[1]!)}</p>
          <ul className="mt-7 space-y-3">
            {ui.home.highlights.map((h, i) => (
              <li key={i} className="flex gap-3 font-semibold text-heading">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
                {tr(h)}
              </li>
            ))}
          </ul>
          <Link to="/about" className="btn btn-primary mt-8">
            {tr(ui.cta.learnMore)}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </Reveal>
      </section>

      <section className="container-page mt-24">
        <SectionHeading eyebrow={pg.home.trustEyebrow} title={pg.home.trustTitle} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pg.home.cards.map((c, i) => (
            <Reveal key={c.to} delay={i * 70}>
              <Link to={c.to} className="group card-lift flex h-full flex-col rounded-3xl border bg-card p-6 shadow-soft">
                <span className="font-display text-xl font-semibold text-heading">{tr(c.title)}</span>
                <span className="mt-2 text-sm leading-relaxed text-muted-foreground">{tr(c.text)}</span>
                <ArrowRight className="mt-auto size-5 pt-0 text-brand transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" style={{ marginTop: "1.25rem" }} aria-hidden="true" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-24 border-y bg-surface py-20">
        <div className="container-page">
          <SectionHeading eyebrow={ui.home.catEyebrow} title={ui.home.catTitle} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => {
              const count = products.filter((p) => p.category === c.id).length;
              return (
                <Reveal key={c.id} delay={i * 60}>
                  <Link to="/products" search={{ category: [c.id] }} className="group card-lift flex h-full items-center gap-5 rounded-3xl border bg-card p-6 shadow-soft">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-accent-foreground transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                      <Icon name={c.id} className="size-7" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl font-semibold text-heading">{tr(c.name)}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {count > 0 ? productCount(count, tr, num) : tr(ui.catalog.noProducts)}
                      </span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden="true" />
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <MedicineShowcase />

      <section className="container-page mt-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={ui.home.featEyebrow} title={ui.home.featTitle} />
          <Link to="/products" className="btn btn-outline">{tr(ui.cta.allProducts)}</Link>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, i) => (
            <Reveal key={p.slug} delay={i * 90}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page mt-24 grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionHeading eyebrow={ui.home.whyEyebrow} title={ui.home.whyTitle} lead={about.mission} className="lg:sticky lg:top-28 lg:self-start" />
        <ol className="space-y-4">
          {about.values.map((v, i) => (
            <Reveal key={i} delay={i * 70}>
              <li className="card-lift flex items-center gap-6 rounded-3xl border bg-card p-6 shadow-soft">
                <span className="font-display text-4xl font-semibold text-brand" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-lg font-semibold text-heading">{tr(v)}</span>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mt-24 border-y bg-surface py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow={ui.home.mfrEyebrow} title={ui.home.mfrTitle} />
            <Link to="/partners" className="btn btn-outline">{tr(ui.nav.manufacturers)}</Link>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {manufacturers.map((m, i) => (
              <Reveal key={m.id} delay={i * 70}>
                <Link to="/partners/$slug" params={{ slug: m.id }} className="card-lift block h-full rounded-3xl border bg-card p-7 shadow-soft">
                  <span className="text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(countries[m.country])}</span>
                  <span className="mt-3 block font-display text-2xl font-semibold text-heading" dir="ltr">{m.name}</span>
                  <span className="mt-3 block text-sm leading-relaxed text-muted-foreground">{tr(m.focus)}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page mt-24">
        <SectionHeading eyebrow={ui.home.leadEyebrow} title={ui.about.leadership} />
        <div className="mt-12 grid gap-6 xl:grid-cols-2">
          {chairman && <Reveal><LeaderMessage leader={chairman} excerpt /></Reveal>}
          {vice && <Reveal delay={120}><LeaderMessage leader={vice} excerpt /></Reveal>}
        </div>
      </section>

      {news.length > 0 && (
        <section className="container-page mt-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading title={pg.news.latest} />
            <Link to="/news" className="btn btn-outline">{tr(pg.news.allNews)}</Link>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {news.map((a) => <NewsCard key={a.id} article={a} />)}
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
