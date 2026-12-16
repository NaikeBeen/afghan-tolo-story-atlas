import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ChevronRight, ClipboardList, Factory, FlaskConical, MessageCircle, Package, Tag, TriangleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { CompareButton, ProductCard, ProductChips, ProductImage } from "@/components/site/ProductCard";
import { SunRays } from "@/components/site/SunRays";
import { Reveal } from "@/components/site/Reveal";
import { countries, getCategory, getManufacturer, products } from "@/data/catalog";
import { fx } from "@/data/extra";
import { company } from "@/data/company";
import { ui } from "@/data/ui";
import { fetchProduct } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params }) => {
    const product = await fetchProduct(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Product — Afghan Tolo" }, { name: "robots", content: "noindex" }] };
    const m = getManufacturer(loaderData.manufacturerId);
    const title = `${loaderData.name} (${loaderData.generic}) — Afghan Tolo`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.description.en },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.description.en },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: loaderData.name,
            description: loaderData.description.en,
            sku: loaderData.code,
            brand: { "@type": "Brand", name: loaderData.brand },
            ...(m ? { manufacturer: { "@type": "Organization", name: m.legalName ?? m.name } } : {}),
          }),
        },
      ],
    };
  },
  notFoundComponent: ProductNotFound,
  errorComponent: ProductError,
  component: ProductPage,
});

function ProductNotFound() {
  const { tr } = useI18n();
  return (
    <div className="container-page py-28 text-center">
      <h1 className="text-4xl font-semibold">{tr(ui.product.notFound)}</h1>
      <Link to="/products" className="btn btn-brand mt-8">{tr(ui.cta.allProducts)}</Link>
    </div>
  );
}

function ProductError({ error }: ErrorComponentProps) {
  console.error(error);
  return <ProductNotFound />;
}

function SpecCard({ icon: Icon, title, children, className }: { icon: LucideIcon; title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("overflow-hidden rounded-3xl border bg-card shadow-soft", className)}>
      <h2 className="flex items-center gap-3 border-b bg-surface px-6 py-4 text-lg font-semibold">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-accent-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        {title}
      </h2>
      <div className="p-6">{children}</div>
    </section>
  );
}

function ProductPage() {
  const { tr } = useI18n();
  const product = Route.useLoaderData();
  const manufacturer = getManufacturer(product.manufacturerId);
  const category = getCategory(product.category);
  const related = products.filter((p) => p.slug !== product.slug && p.category === product.category).slice(0, 3);

  const rows: { label: string; value: string; ltr?: boolean }[] = [
    { label: tr(ui.field.generic), value: product.generic, ltr: true },
    { label: tr(ui.field.brand), value: product.brand, ltr: true },
    { label: tr(ui.field.manufacturer), value: manufacturer?.legalName ?? manufacturer?.name ?? "—", ltr: true },
    { label: tr(ui.field.country), value: manufacturer ? tr(countries[manufacturer.country]) : "—" },
    { label: tr(ui.field.category), value: category ? tr(category.name) : "—" },
    { label: tr(ui.field.strength), value: product.strength, ltr: true },
    { label: tr(ui.field.form), value: tr(product.formLabel) },
    { label: tr(ui.field.code), value: product.code, ltr: true },
    { label: tr(ui.field.importedBy), value: tr(company.name) },
    ...(product.registration ? [{ label: tr(fx.catalog.registration), value: product.registration, ltr: true }] : []),
    ...(product.storage ? [{ label: tr(fx.catalog.storage), value: tr(product.storage) }] : []),
    ...(product.specs ?? []).map((spec) => ({ label: tr(spec.label), value: tr(spec.value) })),
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <SunRays spin className="pointer-events-none absolute -end-32 -top-40 size-[30rem] opacity-15" />
        <div className="container-page relative pt-5 pb-14 lg:pb-20">
          <nav aria-label={tr(ui.a11y.breadcrumb)}>
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
              <li><Link to="/" className="hover:text-ink-foreground">{tr(ui.nav.home)}</Link></li>
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
              <li><Link to="/products" className="hover:text-ink-foreground">{tr(ui.nav.products)}</Link></li>
              {category && (
                <>
                  <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                  <li><Link to="/products" search={{ category: [category.id] }} className="hover:text-ink-foreground">{tr(category.name)}</Link></li>
                </>
              )}
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
              <li aria-current="page" className="font-semibold text-ink-foreground" dir="ltr">{product.name}</li>
            </ol>
          </nav>

          <div className="mt-8 grid items-center gap-10 lg:mt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div className="animate-rise">
              <ProductChips product={product} onInk />
              <h1 className="mt-6 text-4xl leading-[1.05] font-semibold text-ink-foreground md:text-6xl" dir="ltr">{product.name}</h1>
              <p className="mt-3 text-2xl font-semibold text-brand" dir="ltr">{product.generic} · {product.strength}</p>
              {manufacturer && (
                <p className="mt-3 text-ink-muted">
                  {tr(ui.field.manufacturer)}:{" "}
                  <Link to="/partners/$slug" params={{ slug: manufacturer.id }} className="font-semibold text-ink-foreground underline decoration-brand underline-offset-4">
                    <bdi dir="ltr">{manufacturer.name}</bdi>
                  </Link>
                  {" · "}{tr(countries[manufacturer.country])}
                </p>
              )}
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-foreground/85">{tr(product.description)}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/contact" search={{ type: "product", product: product.slug }} className="btn btn-brand">
                  {tr(ui.product.askAbout)}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <a href={company.whatsappHref} target="_blank" rel="noreferrer" className="btn btn-on-ink">
                  <MessageCircle className="size-4" aria-hidden="true" />
                  {tr(ui.contact.whatsapp)}
                </a>
                <Link to="/products" className="btn btn-on-ink">
                  <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
                  {tr(ui.product.back)}
                </Link>
              </div>
            </div>

            <div className="group relative order-first animate-rise transition-transform duration-500 lg:order-none lg:-rotate-2 lg:hover:rotate-0" style={{ "--delay": "120ms" } as React.CSSProperties}>
              <ProductImage product={product} eager className="aspect-4/3 rounded-[2rem] border border-ink-foreground/15 shadow-lift lg:aspect-[5/4]" />
              <CompareButton slug={product.slug} solid className="absolute end-4 top-4" />
            </div>
          </div>
        </div>
      </section>

      <div className="container-page relative -mt-7">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-3xl border border-brand/40 bg-card p-5 shadow-lift md:p-6">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-accent-foreground">
            <TriangleAlert className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-accent-foreground" style={{ fontFamily: "inherit" }}>{tr(ui.product.medical)}</h2>
            <p className="mt-1 leading-relaxed text-foreground/85">{tr(ui.product.medicalText)}</p>
          </div>
        </div>
      </div>

      <div className="container-page mt-8 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid gap-6">
          <SpecCard icon={FlaskConical} title={tr(ui.field.ingredients)}>
            <ul className="space-y-2" dir="ltr">
              {product.activeIngredients.map((a) => (
                <li key={a} className="font-display text-2xl font-semibold text-primary md:text-3xl">{a}</li>
              ))}
            </ul>
            <p className="mt-4 text-muted-foreground">{tr(product.formLabel)}</p>
          </SpecCard>
          <SpecCard icon={ClipboardList} title={tr(ui.product.specs)}>
            <dl className="-my-3 divide-y">
              {rows.map((r) => (
                <div key={r.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3.5 text-sm">
                  <dt className="text-muted-foreground">{r.label}</dt>
                  <dd className="font-semibold text-heading">{r.ltr ? <bdi dir="ltr">{r.value}</bdi> : r.value}</dd>
                </div>
              ))}
            </dl>
          </SpecCard>
        </div>
        <div className="grid gap-6">
          <SpecCard icon={Package} title={tr(ui.field.packaging)}>
            <p className="text-lg font-semibold text-heading">{tr(product.packaging)}</p>
          </SpecCard>
          <SpecCard icon={Tag} title={`${tr(ui.field.price)} · ${tr(ui.field.availability)}`}>
            <p className="font-semibold text-heading">{tr(ui.product.priceText)}</p>
            <Link to="/contact" search={{ type: "product", product: product.slug }} className="btn btn-brand mt-5 w-full">
              {tr(ui.product.askAbout)}
            </Link>
          </SpecCard>
          {manufacturer && (
            <SpecCard icon={Factory} title={tr(ui.product.aboutMfr)}>
              <p><bdi dir="ltr" className="font-semibold text-heading">{manufacturer.name}</bdi> · {tr(countries[manufacturer.country])}</p>
              <p className="mt-2 leading-relaxed text-foreground/85">{tr(manufacturer.description)}</p>
              <Link to="/partners/$slug" params={{ slug: manufacturer.id }} className="mt-4 inline-flex items-center gap-2 font-bold text-heading hover:text-accent-foreground">
                {tr(ui.cta.learnMore)}
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </SpecCard>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="container-page mt-24">
          <h2 className="text-3xl font-semibold md:text-4xl">{tr(ui.product.related)}</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => (
              <Reveal key={p.slug} delay={i * 90}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
