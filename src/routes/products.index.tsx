import { createFileRoute, stripSearchParams, type SearchSchemaInput } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { ProductCard } from "@/components/site/ProductCard";
import { PageHero } from "@/components/site/Sections";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { categories, countries, forms, manufacturers } from "@/data/catalog";
import type { L } from "@/data/types";
import { fill, productCount, ui } from "@/data/ui";
import { fetchProducts } from "@/lib/api";
import { filterProducts, PAGE_SIZE } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";

interface CatalogSearch {
  q: string;
  category: string[];
  manufacturer: string[];
  form: string[];
  country: string[];
  sort: string;
  page: number;
}

const defaults: CatalogSearch = { q: "", category: [], manufacturer: [], form: [], country: [], sort: "featured", page: 1 };

const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Reads filters from the URL, falling back to defaults for anything missing or malformed. */
function parseSearch(input: Partial<CatalogSearch> & SearchSchemaInput): CatalogSearch {
  const raw: Record<string, unknown> = input;
  const page = raw["page"];
  return {
    q: typeof raw["q"] === "string" ? raw["q"] : defaults.q,
    category: list(raw["category"]),
    manufacturer: list(raw["manufacturer"]),
    form: list(raw["form"]),
    country: list(raw["country"]),
    sort: typeof raw["sort"] === "string" ? raw["sort"] : defaults.sort,
    page: typeof page === "number" && Number.isInteger(page) && page > 0 ? page : defaults.page,
  };
}

export const Route = createFileRoute("/products/")({
  validateSearch: parseSearch,
  search: { middlewares: [stripSearchParams(defaults)] },
  loader: () => fetchProducts(),
  head: () => ({
    meta: [
      { title: "Product Catalog — Afghan Tolo Trading Company" },
      { name: "description", content: "Search and filter the medicines Afghan Tolo imports: antibiotics, cardiovascular medicines and more from Pharmasyntez, Rameda and RIVA Pharma." },
      { property: "og:title", content: "Product Catalog — Afghan Tolo Trading Company" },
      { property: "og:description", content: "Search and filter the medicines Afghan Tolo imports and presents in Afghanistan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductsPage,
});

type GroupKey = "category" | "manufacturer" | "form" | "country";
interface Group { key: GroupKey; title: L; options: { id: string; label: L | string }[] }

const groups: Group[] = [
  { key: "category", title: ui.field.category, options: categories.map((c) => ({ id: c.id, label: c.name })) },
  { key: "manufacturer", title: ui.field.manufacturer, options: manufacturers.map((m) => ({ id: m.id, label: m.name })) },
  { key: "form", title: ui.field.form, options: Object.entries(forms).map(([id, label]) => ({ id, label })) },
  { key: "country", title: ui.field.country, options: Object.entries(countries).map(([id, label]) => ({ id, label })) },
];

function ProductsPage() {
  const { tr, num } = useI18n();
  const all = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [drawer, setDrawer] = useState(false);

  const text = (label: L | string) => (typeof label === "string" ? label : tr(label));
  const results = filterProducts(all, search);
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, search.page), pages);
  const visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggle = (key: GroupKey, id: string) =>
    void navigate({
      to: ".",
      search: (prev) => {
        const current = prev[key] ?? [];
        return { ...prev, [key]: current.includes(id) ? current.filter((x) => x !== id) : [...current, id], page: 1 };
      },
      replace: true,
      resetScroll: false,
    });
  const clearAll = () => void navigate({ to: ".", search: { sort: search.sort }, replace: true, resetScroll: false });

  const chips = groups.flatMap((g) =>
    search[g.key].flatMap((id) => {
      const option = g.options.find((o) => o.id === id);
      return option ? [{ key: g.key, id, label: text(option.label) }] : [];
    }),
  );
  const activeCount = chips.length + (search.q ? 1 : 0);

  /** Result count if this option were the only choice in its group, with other filters kept. */
  const countFor = (key: GroupKey, id: string) => filterProducts(all, { ...search, [key]: [id] }).length;

  const filterPanel = (
    <div className="space-y-8">
      {groups.map((g) => (
        <fieldset key={g.key}>
          <legend className="text-sm font-bold tracking-wider text-heading uppercase">{tr(g.title)}</legend>
          <div className="mt-3 space-y-1">
            {g.options.map((o) => {
              const id = `f-${g.key}-${o.id}`;
              return (
                <label key={o.id} htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 transition-colors hover:bg-secondary">
                  <Checkbox id={id} checked={search[g.key].includes(o.id)} onCheckedChange={() => toggle(g.key, o.id)} />
                  <span className="flex-1 text-sm font-medium">{text(o.label)}</span>
                  <span className="text-xs text-muted-foreground">{num(countFor(g.key, o.id))}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      {activeCount > 0 && (
        <button type="button" onClick={clearAll} className="btn btn-outline w-full">{tr(ui.catalog.clearAll)}</button>
      )}
    </div>
  );

  return (
    <>
      <PageHero eyebrow={ui.nav.products} title={ui.catalog.title} lead={ui.catalog.lead} />
      <section className="container-page mt-10 grid gap-10 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block" aria-label={tr(ui.catalog.filters)}>
          <div className="sticky top-24 rounded-3xl border bg-card p-6 shadow-soft">{filterPanel}</div>
        </aside>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">{tr(ui.a11y.search)}</span>
              <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={search.q}
                onChange={(e) => void navigate({ to: ".", search: (prev) => ({ ...prev, q: e.target.value, page: 1 }), replace: true, resetScroll: false })}
                placeholder={tr(ui.catalog.searchPlaceholder)}
                className="h-13 w-full rounded-full border border-input bg-card ps-12 pe-5 text-base shadow-soft outline-hidden transition-colors placeholder:text-muted-foreground focus:border-brand"
              />
            </label>
            <div className="flex gap-3">
              <Sheet open={drawer} onOpenChange={setDrawer}>
                <SheetTrigger className="btn btn-outline flex-1 lg:hidden">
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                  {tr(ui.catalog.filters)}
                  {activeCount > 0 && <span className="rounded-full bg-brand px-2 text-xs text-brand-foreground">{num(activeCount)}</span>}
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[85vh] gap-0 rounded-t-3xl p-0">
                  <SheetHeader className="border-b p-5">
                    <SheetTitle className="font-display text-xl text-heading">{tr(ui.catalog.filters)}</SheetTitle>
                    <SheetDescription className="sr-only">{tr(ui.catalog.lead)}</SheetDescription>
                  </SheetHeader>
                  <div className="overflow-y-auto p-5">{filterPanel}</div>
                  <div className="border-t p-4">
                    <button type="button" onClick={() => setDrawer(false)} className="btn btn-brand w-full">
                      {tr(ui.catalog.showResults)} ({num(results.length)})
                    </button>
                  </div>
                </SheetContent>
              </Sheet>
              <Select value={search.sort} onValueChange={(sort) => void navigate({ to: ".", search: (prev) => ({ ...prev, sort, page: 1 }), replace: true, resetScroll: false })}>
                <SelectTrigger className="h-13! min-w-40 flex-1 rounded-full bg-card px-5 shadow-soft sm:flex-none" aria-label={tr(ui.catalog.sort)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="featured">{tr(ui.catalog.sortFeatured)}</SelectItem>
                  <SelectItem value="newest">{tr(ui.catalog.sortNewest)}</SelectItem>
                  <SelectItem value="az">{tr(ui.catalog.sortAz)}</SelectItem>
                  <SelectItem value="za">{tr(ui.catalog.sortZa)}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <p className="me-2 text-sm font-semibold text-heading" aria-live="polite">{productCount(results.length, tr, num)}</p>
            {chips.map((chip) => (
              <button key={`${chip.key}-${chip.id}`} type="button" onClick={() => toggle(chip.key, chip.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-soft px-3.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand hover:text-brand-foreground">
                {chip.label}
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ))}
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="min-h-9 px-2 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-heading hover:underline">
                {tr(ui.catalog.clearAll)}
              </button>
            )}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{tr(ui.catalog.priceNote)}</p>

          {visible.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
              <h2 className="text-2xl font-semibold">{tr(ui.catalog.emptyTitle)}</h2>
              <p className="mt-3 text-muted-foreground">{tr(ui.catalog.emptyText)}</p>
              <button type="button" onClick={clearAll} className="btn btn-brand mt-6">{tr(ui.catalog.clearAll)}</button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}

          {pages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-3" aria-label={tr(ui.catalog.sort)}>
              <button type="button" disabled={page <= 1} onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, page: page - 1 }) })} className="btn btn-outline">{tr(ui.catalog.prev)}</button>
              <span className="text-sm font-semibold">{fill(tr(ui.catalog.page), num(page))} / {num(pages)}</span>
              <button type="button" disabled={page >= pages} onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, page: page + 1 }) })} className="btn btn-outline">{tr(ui.catalog.next)}</button>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
