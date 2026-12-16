import { createFileRoute, stripSearchParams, type SearchSchemaInput } from "@tanstack/react-router";
import { Download, Loader2, Search, SlidersHorizontal, X, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { ProductCard } from "@/components/site/ProductCard";
import { AllIcon, categoryIcons, countryCodes, formIcons } from "@/components/site/catalogIcons";
import { SunRays } from "@/components/site/SunRays";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { categories, countries, forms, manufacturers } from "@/data/catalog";
import { fx } from "@/data/extra";
import type { CountryId, FormId, L, Product } from "@/data/types";
import { fill, productCount, ui } from "@/data/ui";
import { fetchProducts } from "@/lib/api";
import { buildCatalogPdf, openPdf } from "@/lib/catalog-pdf";
import { filterProducts, PAGE_SIZE } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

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
interface Option { id: string; label: L | string; icon?: LucideIcon; mark?: string }
interface Group { key: GroupKey; title: L; options: Option[] }

const categoryGroup: Group = { key: "category", title: ui.field.category, options: categories.map((c) => ({ id: c.id, label: c.name, icon: categoryIcons[c.id] })) };
/** Filters shown as tiles in the side panel; categories have their own strip above the results. */
const panelGroups: Group[] = [
  { key: "form", title: ui.field.form, options: (Object.keys(forms) as FormId[]).map((id) => ({ id, label: forms[id], icon: formIcons[id] })) },
  { key: "manufacturer", title: ui.field.manufacturer, options: manufacturers.map((m) => ({ id: m.id, label: m.name, mark: m.name.charAt(0) })) },
  { key: "country", title: ui.field.country, options: (Object.keys(countries) as CountryId[]).map((id) => ({ id, label: countries[id], mark: countryCodes[id] })) },
];
const groups: Group[] = [categoryGroup, ...panelGroups];

function CatalogDownload({ items }: { items: Product[] }) {
  const { tr } = useI18n();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  if (items.length === 0) return <p className="mt-6 text-sm text-ink-muted">{tr(fx.catalog.none)}</p>;
  return (
    <div className="mt-8 flex animate-rise flex-wrap items-center gap-3" style={{ "--delay": "220ms" } as React.CSSProperties}>
      <button
        type="button"
        className="btn btn-brand"
        disabled={state === "busy"}
        onClick={() => {
          setState("busy");
          void buildCatalogPdf(items)
            .then((bytes) => {
              openPdf(bytes, "afghan-tolo-product-catalog.pdf", true);
              setState("idle");
            })
            .catch(() => setState("error"));
        }}
      >
        {state === "busy" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
        {tr(state === "busy" ? fx.catalog.preparing : fx.catalog.download)}
      </button>
      <span className="text-sm text-ink-muted">{tr(fx.catalog.pdfNote)}</span>
      {state === "error" && <p role="alert" className="w-full text-sm font-medium text-brand">{tr(fx.catalog.failed)}</p>}
    </div>
  );
}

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
  /** The category strip picks one category at a time; "All" clears it. */
  const pickCategory = (id: string | null) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, category: id ? [id] : [], page: 1 }), replace: true, resetScroll: false });
  const clearAll = () => void navigate({ to: ".", search: { sort: search.sort }, replace: true, resetScroll: false });

  const chips = groups.flatMap((g) =>
    search[g.key].flatMap((id) => {
      const option = g.options.find((o) => o.id === id);
      return option ? [{ key: g.key, id, label: text(option.label) }] : [];
    }),
  );
  const activeCount = chips.length + (search.q ? 1 : 0);
  const panelCount = panelGroups.reduce((n, g) => n + search[g.key].length, 0);

  /** Result count if this option were the only choice in its group, with other filters kept. */
  const countFor = (key: GroupKey, id: string) => filterProducts(all, { ...search, [key]: [id] }).length;
  const inAnyCategory = filterProducts(all, { ...search, category: [] });

  const categoryTiles = [
    { id: null, name: tr(ui.catalog.all), Icon: AllIcon, items: inAnyCategory, active: search.category.length === 0 },
    ...categories.map((c) => ({
      id: c.id as string | null,
      name: tr(c.name),
      Icon: categoryIcons[c.id],
      items: inAnyCategory.filter((p) => p.category === c.id),
      active: search.category.includes(c.id),
    })).filter((tile) => tile.id === null || tile.items.length > 0 || tile.active),
  ];

  const filterPanel = (
    <div className="space-y-7">
      {panelGroups.map((g) => (
        <fieldset key={g.key}>
          <legend className="text-sm font-bold tracking-wider text-accent-foreground uppercase">{tr(g.title)}</legend>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {g.options.map((o) => {
              const active = search[g.key].includes(o.id);
              const count = countFor(g.key, o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(g.key, o.id)}
                  className={cn(
                    "flex min-h-24 flex-col rounded-2xl border p-3 text-start transition-colors",
                    active ? "border-brand bg-brand-soft" : "bg-surface hover:border-brand",
                    count === 0 && !active && "opacity-55",
                  )}
                >
                  <span className="flex w-full items-start justify-between gap-2">
                    <span className={cn("flex size-10 items-center justify-center rounded-xl text-sm font-bold", active ? "bg-brand text-brand-foreground" : "bg-card text-primary shadow-soft")} dir="ltr">
                      {o.icon ? <o.icon className="size-5" aria-hidden="true" /> : o.mark}
                    </span>
                    <span className="rounded-full border bg-card px-2 py-0.5 text-xs font-bold text-muted-foreground">{num(count)}</span>
                  </span>
                  <span className="mt-auto pt-2.5 text-sm leading-snug font-bold text-heading">{text(o.label)}</span>
                </button>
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
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <SunRays spin className="pointer-events-none absolute -end-24 -top-32 size-96 opacity-20" />
        <div className="container-page relative pt-14 pb-14 md:pt-20 md:pb-16">
          <p className="animate-rise text-xs font-bold tracking-[0.14em] text-brand uppercase">{tr(ui.nav.products)}</p>
          <h1 className="mt-4 max-w-3xl animate-rise text-4xl leading-tight font-semibold text-ink-foreground md:text-6xl" style={{ "--delay": "80ms" } as React.CSSProperties}>
            {tr(ui.catalog.title)}
          </h1>
          <p className="mt-5 max-w-2xl animate-rise text-lg leading-relaxed text-ink-muted" style={{ "--delay": "160ms" } as React.CSSProperties}>
            {tr(ui.catalog.lead)}
          </p>
          <CatalogDownload items={all} />
        </div>
      </section>

      <section className="container-page mt-10" aria-label={tr(ui.catalog.categoryTitle)}>
        <h2 className="text-sm font-bold tracking-wider text-accent-foreground uppercase" style={{ fontFamily: "inherit" }}>{tr(ui.catalog.categoryTitle)}</h2>
        <div className="-mx-5 mt-4 flex gap-3 overflow-x-auto px-5 pb-3 md:-mx-8 md:px-8 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
          {categoryTiles.map((t) => {
            const empty = t.items.length === 0;
            const thumbs = t.items.filter((p) => p.image).slice(0, 3);
            const share = inAnyCategory.length === 0 ? 0 : (t.items.length / inAnyCategory.length) * 100;
            return (
              <button
                key={t.id ?? "all"}
                type="button"
                aria-pressed={t.active}
                disabled={empty && !t.active}
                onClick={() => pickCategory(t.active ? null : t.id)}
                className={cn(
                  "flex w-38 shrink-0 flex-col rounded-3xl border p-4 text-start transition-all duration-300 lg:w-auto lg:min-w-0 lg:flex-1",
                  t.active ? "border-brand bg-brand-soft shadow-brand" : "bg-card shadow-soft",
                  empty && !t.active ? "opacity-45" : "cursor-pointer hover:-translate-y-1 hover:border-brand",
                )}
              >
                <span className="flex w-full items-start justify-between gap-2">
                  <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl", t.active ? "bg-brand text-brand-foreground" : "bg-surface text-primary")}>
                    <t.Icon className="size-5.5" aria-hidden="true" />
                  </span>
                  <span className="text-end">
                    <span className="block font-display text-3xl leading-none font-semibold text-brand">{num(t.items.length)}</span>
                    <span className="text-[0.7rem] font-semibold text-muted-foreground">{tr(ui.catalog.unit)}</span>
                  </span>
                </span>
                <span className="mt-4 w-full truncate text-sm font-bold text-heading">{t.name}</span>
                <span className="mt-3 flex h-9 -space-x-2 rtl:space-x-reverse" aria-hidden="true">
                  {thumbs.map((p) => (
                    <img key={p.slug} src={p.image} alt="" loading="lazy" className="size-9 rounded-xl border-2 border-card bg-stage object-cover" />
                  ))}
                </span>
                <span className="mt-3 block h-1 w-full overflow-hidden rounded-full bg-border">
                  <span className="block h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${share}%` }} />
                </span>
              </button>
            );
            })}
          </div>
      </section>

      <section className="container-page mt-8 grid gap-8 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label={tr(ui.catalog.filters)}>
          <div className="sticky top-24 rounded-3xl border bg-card p-5 shadow-soft">{filterPanel}</div>
        </aside>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative min-w-0 flex-1">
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
                  {panelCount > 0 && <span className="rounded-full bg-brand px-2 text-xs text-brand-foreground">{num(panelCount)}</span>}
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
                <SelectTrigger className="h-13! min-w-40 flex-1 rounded-full bg-card px-5 shadow-soft sm:w-auto sm:flex-none" aria-label={tr(ui.catalog.sort)}>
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
