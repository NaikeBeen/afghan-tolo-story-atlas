import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { categories, getCategory, getManufacturer } from "@/data/catalog";
import { fill, ui } from "@/data/ui";
import { fetchProducts } from "@/lib/api";
import { filterProducts } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ProductImage } from "./ProductCard";

export const showcaseProductsQuery = queryOptions({ queryKey: ["home", "medicine-showcase"], queryFn: fetchProducts });
const home = getRouteApi("/");

/** Manually browsed showcase; category and selected medicine are shareable URL state. */
export function MedicineShowcase() {
  const { tr, num } = useI18n();
  const { data: all } = useSuspenseQuery(showcaseProductsQuery);
  const search = home.useSearch();
  const navigate = home.useNavigate();
  const selectedCategory = categories.some((c) => c.id === search.medicineCategory) ? search.medicineCategory : "";
  const list = filterProducts(all, { q: "", category: selectedCategory ? [selectedCategory] : [], manufacturer: [], form: [], country: [], sort: "featured" });
  const found = list.findIndex((p) => p.slug === search.medicine);
  const index = Math.max(0, found);
  const active = list[index];
  const select = (slug: string) => void navigate({ search: (prev) => ({ ...prev, medicine: slug }), replace: true, resetScroll: false });
  const step = (offset: number) => {
    const product = list[(index + offset + list.length) % list.length];
    if (product) select(product.slug);
  };
  const options = [{ id: "", name: ui.catalog.all }, ...categories];
  const maker = active && getManufacturer(active.manufacturerId);
  const category = active && getCategory(active.category);

  return (
    <section className="container-page mt-24" aria-labelledby="medicine-showcase-heading">
      <div className="overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-lift sm:p-8 lg:p-12">
        <p className="flex items-center gap-2 text-xs font-bold tracking-widest text-brand uppercase"><span className="size-2 rounded-full bg-brand" />{tr(ui.showcase.eyebrow)}</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
          <h2 id="medicine-showcase-heading" className="text-3xl font-semibold text-ink-foreground md:text-5xl">{tr(ui.showcase.title)}</h2>
          <Link to="/products" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-ink-muted hover:text-brand">{tr(ui.cta.allProducts)}<ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" /></Link>
        </div>
        <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label={tr(ui.catalog.categoryTitle)}>
          {options.map((c) => {
            const count = c.id ? all.filter((p) => p.category === c.id).length : all.length;
            return (
              <button key={c.id} type="button" disabled={count === 0} aria-pressed={selectedCategory === c.id} onClick={() => void navigate({ search: (prev) => ({ ...prev, medicineCategory: c.id, medicine: "" }), replace: true, resetScroll: false })}
                className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40", selectedCategory === c.id ? "border-brand bg-brand text-brand-foreground" : "border-ink-foreground/15 bg-ink-foreground/5 text-ink-foreground hover:border-brand/60 hover:bg-ink-foreground/10")}>
                {tr(c.name)}<span className="rounded-full bg-ink/20 px-2 py-0.5 text-xs">{num(count)}</span>
              </button>
            );
          })}
        </div>
        {active ? (
          <div className="mt-8 overflow-hidden rounded-3xl border border-ink-foreground/10 bg-linear-to-br from-ink via-ink to-primary/20">
            <div className="relative flex min-h-96 items-center justify-center overflow-hidden px-4 py-10 sm:min-h-[28rem]" role="group" aria-label={tr(ui.showcase.browse)}>
              <div className="pointer-events-none absolute bottom-8 h-24 w-2/3 rounded-full bg-brand/15 blur-3xl" />
              {[-1, 0, 1].map((offset) => {
                if (list.length === 1 && offset !== 0) return null;
                if (list.length === 2 && offset === -1) return null;
                const product = list[(index + offset + list.length) % list.length];
                if (!product) return null;
                const productCategory = getCategory(product.category);
                return (
                  <button key={offset} type="button" onClick={() => select(product.slug)} aria-label={`${tr(ui.showcase.select)}: ${product.name}`} aria-pressed={offset === 0}
                    className={cn("absolute w-56 overflow-hidden rounded-3xl border bg-ink text-start shadow-lift transition-[transform,opacity,border-color] duration-500 motion-reduce:transition-none sm:w-64", offset === 0 ? "z-20 border-brand ring-1 ring-brand/40" : "z-10 border-ink-foreground/20 opacity-60 hover:opacity-90", offset === -1 && "-translate-x-[78%] scale-85 -rotate-8 sm:-translate-x-[100%]", offset === 1 && "translate-x-[78%] scale-85 rotate-8 sm:translate-x-[100%]")}>
                    <ProductImage product={product} className="aspect-4/3" />
                    <div className="p-5">
                      <p className="text-xs font-semibold text-brand">{productCategory && tr(productCategory.name)}</p>
                      <p className="mt-2 text-lg font-bold text-ink-foreground" dir="ltr">{product.name}</p>
                      <p className="mt-2 truncate text-xs text-ink-muted">{tr(product.formLabel)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="grid gap-6 border-t border-ink-foreground/10 p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center sm:p-8">
              <div aria-live="polite" aria-atomic="true">
                <p className="text-sm font-semibold text-brand">{category && tr(category.name)} · {tr(active.formLabel)}</p>
                <h3 className="mt-2 text-2xl font-semibold text-ink-foreground sm:text-3xl" dir="ltr">{active.name}</h3>
                {maker && <p className="mt-2 text-sm text-ink-muted" dir="ltr">{maker.name}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" disabled={list.length < 2} onClick={() => step(-1)} aria-label={tr(ui.showcase.previous)} className="flex size-12 items-center justify-center rounded-full border border-ink-foreground/20 bg-ink-foreground/5 hover:border-brand disabled:opacity-40"><ArrowLeft className="size-5 rtl:rotate-180" aria-hidden="true" /></button>
                <span className="min-w-14 text-center text-sm font-semibold text-ink-muted">{fill(tr(ui.showcase.position), num(index + 1)).replace("{total}", num(list.length))}</span>
                <button type="button" disabled={list.length < 2} onClick={() => step(1)} aria-label={tr(ui.showcase.next)} className="flex size-12 items-center justify-center rounded-full border border-ink-foreground/20 bg-ink-foreground/5 hover:border-brand disabled:opacity-40"><ArrowRight className="size-5 rtl:rotate-180" aria-hidden="true" /></button>
                <Link to="/products/$slug" params={{ slug: active.slug }} className="btn btn-brand grow sm:grow-0">{tr(ui.product.specs)}<ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        ) : <p className="py-16 text-center text-ink-muted">{tr(ui.catalog.noProducts)}</p>}
      </div>
    </section>
  );
}