import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, MessageCircle } from "lucide-react";
import { CompareButton, ProductCard, ProductImage } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { countries, getCategory, getManufacturer, products } from "@/data/catalog";
import { company } from "@/data/company";
import { ui } from "@/data/ui";
import { fetchProduct } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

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
    { label: tr(ui.field.packaging), value: tr(product.packaging) },
    { label: tr(ui.field.code), value: product.code, ltr: true },
    { label: tr(ui.field.importedBy), value: tr(company.name) },
  ];

  return (
    <>
      <div className="border-b bg-surface">
        <nav aria-label={tr(ui.a11y.breadcrumb)} className="container-page py-4">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-heading">{tr(ui.nav.home)}</Link></li>
            <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            <li><Link to="/products" className="hover:text-heading">{tr(ui.nav.products)}</Link></li>
            {category && (
              <>
                <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                <li><Link to="/products" search={{ category: [category.id] }} className="hover:text-heading">{tr(category.name)}</Link></li>
              </>
            )}
            <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            <li aria-current="page" className="font-semibold text-heading" dir="ltr">{product.name}</li>
          </ol>
        </nav>
      </div>

      <section className="container-page mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="group animate-rise lg:sticky lg:top-24 lg:self-start">
          <ProductImage product={product} eager className="aspect-square rounded-[2rem] border shadow-soft md:aspect-4/3 lg:aspect-square" />
        </div>

        <div className="animate-rise" style={{ "--delay": "120ms" } as React.CSSProperties}>
          {category && <span className="rounded-full bg-brand-soft px-3.5 py-1.5 text-xs font-bold text-accent-foreground">{tr(category.name)}</span>}
          <h1 className="mt-5 text-4xl leading-tight font-semibold md:text-5xl" dir="ltr">{product.name}</h1>
          <p className="mt-2 text-xl text-muted-foreground" dir="ltr">{product.generic}</p>
          <p className="mt-6 text-lg leading-relaxed text-foreground/85">{tr(product.description)}</p>

          <div className="mt-7 rounded-2xl border bg-card p-5">
            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">{tr(ui.field.price)} · {tr(ui.field.availability)}</p>
            <p className="mt-1 font-semibold text-heading">{tr(ui.product.priceText)}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/contact" search={{ type: "product", product: product.slug }} className="btn btn-brand">
              {tr(ui.product.askAbout)}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <a href={company.whatsappHref} target="_blank" rel="noreferrer" className="btn btn-outline">
              <MessageCircle className="size-4" aria-hidden="true" />
              {tr(ui.contact.whatsapp)}
            </a>
            <CompareButton slug={product.slug} className="min-h-[2.9rem] px-5" />
          </div>

          <dl className="mt-10 divide-y rounded-3xl border bg-card px-6 shadow-soft">
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3.5 text-sm">
                <dt className="text-muted-foreground">{r.label}</dt>
                <dd className="font-semibold text-heading">{r.ltr ? <bdi dir="ltr">{r.value}</bdi> : r.value}</dd>
              </div>
            ))}
          </dl>

          <Accordion type="multiple" defaultValue={["composition"]} className="mt-8">
            <AccordionItem value="composition">
              <AccordionTrigger className="text-lg font-semibold text-heading">{tr(ui.product.composition)}</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-foreground/85">
                <p className="font-semibold text-heading">{tr(ui.field.ingredients)}</p>
                <ul className="mt-2 list-disc space-y-1 ps-5" dir="ltr">
                  {product.activeIngredients.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <p className="mt-4"><span className="font-semibold text-heading">{tr(ui.field.packaging)}: </span>{tr(product.packaging)}</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="medical">
              <AccordionTrigger className="text-lg font-semibold text-heading">{tr(ui.product.medical)}</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-foreground/85">{tr(ui.product.medicalText)}</AccordionContent>
            </AccordionItem>
            {manufacturer && (
              <AccordionItem value="manufacturer">
                <AccordionTrigger className="text-lg font-semibold text-heading">{tr(ui.product.aboutMfr)}</AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed text-foreground/85">
                  <p><bdi dir="ltr" className="font-semibold text-heading">{manufacturer.name}</bdi> · {tr(countries[manufacturer.country])}</p>
                  <p className="mt-2">{tr(manufacturer.description)}</p>
                  <Link to="/manufacturers" hash={manufacturer.id} className="mt-3 inline-flex items-center gap-2 font-bold text-heading hover:text-accent-foreground">
                    {tr(ui.cta.learnMore)}
                    <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-page mt-24">
          <h2 className="text-3xl font-semibold md:text-4xl">{tr(ui.product.related)}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
