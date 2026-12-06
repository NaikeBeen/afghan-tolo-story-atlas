import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CtaBand } from "@/components/site/Sections";
import { categories, countries, getManufacturer, productsByManufacturer } from "@/data/catalog";
import { pg } from "@/data/pages";
import { ui } from "@/data/ui";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";

function Missing() {
  const { tr } = useI18n();
  return (
    <div className="container-page py-24 text-center">
      <p className="text-lg text-muted-foreground">{tr(pg.common.noResults)}</p>
      <Link to="/partners" className="btn btn-primary mt-6">{tr(pg.partners.allPartners)}</Link>
    </div>
  );
}

export const Route = createFileRoute("/partners/$slug")({
  loader: ({ params }) => {
    const m = getManufacturer(params.slug);
    if (!m) throw notFound();
    return { name: m.name };
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(`${loaderData.name} — International Partner of Afghan Tolo`, `${loaderData.name}: manufacturer profile and the products Afghan Tolo presents in Afghanistan.`)
      : seo("Partner — Afghan Tolo", "Manufacturer profile.", [{ name: "robots", content: "noindex" }]),
  errorComponent: Missing,
  notFoundComponent: Missing,
  component: PartnerPage,
});

function PartnerPage() {
  const { tr } = useI18n();
  const { slug } = Route.useParams();
  const m = getManufacturer(slug);
  if (!m) return <Missing />;
  const list = productsByManufacturer(m.id);
  const cats = categories.filter((c) => list.some((p) => p.category === c.id));
  return (
    <>
      <section className="border-b bg-surface">
        <div className="container-page py-14 md:py-20">
          <Link to="/partners" className="inline-flex items-center gap-2 text-sm font-bold text-heading hover:text-accent-foreground">
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
            {tr(pg.partners.allPartners)}
          </Link>
          <p className="mt-8"><span className="rounded-full bg-brand-soft px-4 py-1.5 text-sm font-bold text-accent-foreground">{tr(countries[m.country])}</span></p>
          <h1 className="mt-5 text-4xl font-semibold md:text-6xl" dir="ltr">{m.name}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{tr(m.focus)}</p>
        </div>
      </section>
      <section className="container-page mt-16 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="text-2xl font-semibold">{tr(pg.partners.overview)}</h2>
          <p className="mt-4 text-lg leading-relaxed text-foreground/85">{tr(m.description)}</p>
          <dl className="mt-8 divide-y rounded-3xl border bg-card px-6 shadow-soft">
            <div className="flex justify-between gap-6 py-4"><dt className="text-muted-foreground">{tr(pg.partners.country)}</dt><dd className="font-semibold text-heading">{tr(countries[m.country])}</dd></div>
            {m.legalName && <div className="flex justify-between gap-6 py-4"><dt className="text-muted-foreground">{tr(pg.partners.legalName)}</dt><dd className="font-semibold text-heading" dir="ltr">{m.legalName}</dd></div>}
            {cats.length > 0 && <div className="flex justify-between gap-6 py-4"><dt className="text-muted-foreground">{tr(pg.partners.categories)}</dt><dd className="text-end font-semibold text-heading">{cats.map((c) => tr(c.name)).join("، ")}</dd></div>}
          </dl>
        </div>
        <div className="rounded-3xl bg-surface p-6 md:p-8">
          <h2 className="text-2xl font-semibold">{tr(pg.partners.supplied)}</h2>
          {list.length > 0 ? (
            <>
              <ul className="mt-4 divide-y">
                {list.map((p) => (
                  <li key={p.slug}>
                    <Link to="/products/$slug" params={{ slug: p.slug }} className="group flex min-h-13 items-center justify-between gap-4 py-2">
                      <span className="min-w-0" dir="ltr">
                        <span className="block truncate font-semibold text-heading group-hover:text-accent-foreground">{p.name}</span>
                        <span className="block truncate text-sm text-muted-foreground">{p.generic}</span>
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-brand rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/products" search={{ manufacturer: [m.id] }} className="btn btn-outline mt-5">{tr(ui.cta.viewProducts)}</Link>
            </>
          ) : (
            <>
              <p className="mt-4 text-muted-foreground">{tr(ui.catalog.noProducts)}</p>
              <Link to="/contact" search={{ type: "product" }} className="btn btn-outline mt-5">{tr(ui.cta.inquire)}</Link>
            </>
          )}
        </div>
      </section>
      <CtaBand type="manufacturer" />
    </>
  );
}
