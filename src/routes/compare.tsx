import { createFileRoute, Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { ProductImage } from "@/components/site/ProductCard";
import { PageHero } from "@/components/site/Sections";
import { countries, getManufacturer, products } from "@/data/catalog";
import type { Product } from "@/data/types";
import { ui } from "@/data/ui";
import { useCompare } from "@/lib/compare";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare Products — Afghan Tolo Trading Company" },
      { name: "description", content: "Compare active ingredients, strength, dosage form, packaging and manufacturer of products in the Afghan Tolo catalog." },
      { property: "og:title", content: "Compare Products — Afghan Tolo" },
      { property: "og:description", content: "Compare packaging details of products in the Afghan Tolo catalog side by side." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const { tr } = useI18n();
  const { slugs, toggle } = useCompare();
  const chosen = slugs.flatMap((s) => products.filter((p) => p.slug === s));

  const rows: { label: string; value: (p: Product) => string; ltr?: boolean }[] = [
    { label: tr(ui.field.ingredients), value: (p) => p.activeIngredients.join(" + "), ltr: true },
    { label: tr(ui.field.strength), value: (p) => p.strength, ltr: true },
    { label: tr(ui.field.form), value: (p) => tr(p.formLabel) },
    { label: tr(ui.field.manufacturer), value: (p) => getManufacturer(p.manufacturerId)?.name ?? "—", ltr: true },
    { label: tr(ui.field.country), value: (p) => { const m = getManufacturer(p.manufacturerId); return m ? tr(countries[m.country]) : "—"; } },
    { label: tr(ui.field.brand), value: (p) => p.brand, ltr: true },
    { label: tr(ui.field.packaging), value: (p) => tr(p.packaging) },
    { label: tr(ui.field.price), value: () => tr(ui.field.onRequest) },
  ];

  return (
    <>
      <PageHero eyebrow={ui.nav.compare} title={ui.compare.title} lead={ui.compare.lead} />
      <section className="container-page mt-12">
        {chosen.length === 0 ? (
          <div className="rounded-3xl border border-dashed bg-card p-12 text-center">
            <p className="text-lg text-muted-foreground">{tr(ui.compare.empty)}</p>
            <Link to="/products" className="btn btn-brand mt-6">{tr(ui.cta.allProducts)}</Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-3xl border bg-card shadow-soft">
              <table className="w-full min-w-[40rem] border-collapse text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="w-40 p-4 text-start align-bottom text-xs font-bold tracking-wider text-muted-foreground uppercase">{tr(ui.field.name)}</th>
                    {chosen.map((p) => (
                      <th key={p.slug} scope="col" className="min-w-48 border-s p-4 text-start align-top">
                        <div className="group relative">
                          <ProductImage product={p} className="aspect-4/3 rounded-2xl border" />
                          <button type="button" onClick={() => toggle(p.slug)} aria-label={`${tr(ui.compare.remove)} ${p.name}`} className="absolute end-2 top-2 inline-flex size-9 items-center justify-center rounded-full bg-ink text-ink-foreground shadow-soft">
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                        <Link to="/products/$slug" params={{ slug: p.slug }} className="mt-3 block font-display text-lg font-semibold text-heading hover:text-accent-foreground" dir="ltr">{p.name}</Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label} className="border-t">
                      <th scope="row" className="p-4 text-start font-medium text-muted-foreground">{r.label}</th>
                      {chosen.map((p) => (
                        <td key={p.slug} className="border-s p-4 font-semibold text-heading">
                          {r.ltr ? <bdi dir="ltr">{r.value(p)}</bdi> : r.value(p)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">{tr(ui.compare.disclaimer)}</p>
          </>
        )}
      </section>
    </>
  );
}
