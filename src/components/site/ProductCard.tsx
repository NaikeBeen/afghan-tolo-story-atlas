import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Eye, FlaskConical, Scale } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import studioBackdrop from "@/assets/product-studio-backdrop.jpg";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { countries, getCategory, getManufacturer } from "@/data/catalog";
import type { Product } from "@/data/types";
import { ui } from "@/data/ui";
import { useCompare } from "@/lib/compare";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { categoryIcons, formIcons } from "./catalogIcons";

/** The product photo on its stage; products without a photo get a typographic tile. */
/** `clearTop` leaves room above a boxed photo for buttons laid over the image. */
export function ProductImage({ product, className, eager = false, clearTop = false }: { product: Product; className?: string; eager?: boolean; clearTop?: boolean }) {
  const { tr } = useI18n();
  if (!product.image) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-3 bg-linear-to-br from-secondary to-brand-soft p-6 text-center", className)}>
        <span className="flex size-14 items-center justify-center rounded-2xl bg-card text-primary shadow-soft">
          <FlaskConical className="size-7" aria-hidden="true" />
        </span>
        <span className="font-display text-lg font-semibold text-heading" dir="ltr">{product.brand}</span>
        <span className="text-xs font-medium text-muted-foreground">{tr(ui.product.photoPending)}</span>
      </div>
    );
  }
  const stage = product.imageStage ?? "white";
  return (
    <div className={cn("overflow-hidden bg-cover bg-center", stage === "black" ? "bg-stage-dark" : "bg-stage", className)} style={stage === "photo" ? { backgroundImage: `url(${studioBackdrop})` } : undefined}>
      <img
        src={product.image}
        alt={`${product.name} — ${product.generic}`}
        loading={eager ? "eager" : "lazy"}
        {...(eager ? { fetchPriority: "high" as const } : {})}
        className={cn(
          "size-full transition-transform duration-500 group-hover:scale-105",
          stage === "photo" ? "object-contain" : cn("object-contain p-4", clearTop && "pt-15"),
        )}
      />
    </div>
  );
}

/** `solid` is the compact version that sits on top of a product photo. */
export function CompareButton({ slug, className, solid = false }: { slug: string; className?: string; solid?: boolean }) {
  const { tr } = useI18n();
  const compare = useCompare();
  const active = compare.has(slug);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => {
        if (!compare.toggle(slug)) toast.info(tr(ui.compare.full));
      }}
      className={cn(
        "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors",
        solid
          ? active
            ? "border-brand bg-brand text-brand-foreground shadow-soft"
            : "border-border bg-card text-heading shadow-soft hover:border-brand"
          : active
            ? "border-brand bg-brand-soft text-accent-foreground"
            : "border-input text-muted-foreground hover:border-brand hover:text-heading",
        className,
      )}
    >
      {active ? <Check className="size-4" aria-hidden="true" /> : <Scale className="size-4" aria-hidden="true" />}
      {tr(active && !solid ? ui.compare.added : ui.compare.add)}
    </button>
  );
}

/** Small pills naming the product's category and dosage form. */
export function ProductChips({ product, onInk = false }: { product: Product; onInk?: boolean }) {
  const { tr } = useI18n();
  const category = getCategory(product.category);
  const CategoryIcon = categoryIcons[product.category];
  const FormIcon = formIcons[product.form];
  const chip = cn(
    "inline-flex min-w-0 items-center gap-1.5 rounded-full border py-1 ps-1 pe-3 text-xs font-bold",
    onInk ? "border-ink-foreground/20 bg-ink-foreground/10 text-ink-foreground" : "bg-secondary text-secondary-foreground",
  );
  const dot = cn("flex size-6 shrink-0 items-center justify-center rounded-full", onInk ? "bg-brand text-brand-foreground" : "bg-card text-accent-foreground");
  return (
    <div className="flex flex-wrap gap-2">
      {category && (
        <span className={chip}>
          <span className={dot}><CategoryIcon className="size-3.5" aria-hidden="true" /></span>
          <span className="truncate">{tr(category.name)}</span>
        </span>
      )}
      <span className={chip}>
        <span className={dot}><FormIcon className="size-3.5" aria-hidden="true" /></span>
        <span className="truncate">{tr(product.formLabel)}</span>
      </span>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { tr } = useI18n();
  const [quick, setQuick] = useState(false);
  const manufacturer = getManufacturer(product.manufacturerId);
  const maker = manufacturer && (
    <>
      {manufacturer.name}
      <span className="text-muted-foreground"> · {tr(countries[manufacturer.country])}</span>
    </>
  );
  return (
    <article className="group card-lift flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border bg-card shadow-soft">
      <div className="relative">
        <Link to="/products/$slug" params={{ slug: product.slug }} className="block" tabIndex={-1} aria-hidden="true">
          <ProductImage product={product} clearTop className="aspect-4/3" />
        </Link>
        <div className="absolute end-3 top-3 flex gap-2">
          <CompareButton slug={product.slug} solid />
          <button
            type="button"
            onClick={() => setQuick(true)}
            aria-label={`${tr(ui.product.quickView)}: ${product.name}`}
            title={tr(ui.product.quickView)}
            className="flex size-10 items-center justify-center rounded-full border bg-card text-heading shadow-soft transition-colors hover:border-brand hover:text-accent-foreground"
          >
            <Eye className="size-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <ProductChips product={product} />
        <h3 className="mt-4 text-xl leading-snug font-semibold" dir="ltr">
          <Link to="/products/$slug" params={{ slug: product.slug }} className="hover:text-accent-foreground">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 font-semibold text-accent-foreground" dir="ltr">{product.generic} · {product.strength}</p>
        <p className="mt-2 text-xs font-bold tracking-wider text-heading uppercase" dir="ltr">{maker}</p>
        <div className="mt-auto pt-5">
          <div className="border-t border-dashed pt-4">
            <p className="text-sm text-muted-foreground">{tr(product.packaging)}</p>
            <Link to="/products/$slug" params={{ slug: product.slug }} className="mt-1 flex min-h-10 items-center justify-end gap-1.5 text-sm font-bold text-heading hover:text-accent-foreground">
              {tr(ui.cta.viewDetails)}
              <ArrowRight className="size-4 text-brand transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <Dialog open={quick} onOpenChange={setQuick}>
        <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto rounded-3xl p-0 sm:max-w-3xl">
          <div className="grid sm:grid-cols-2">
            <ProductImage product={product} className="aspect-4/3 sm:aspect-auto sm:min-h-80" />
            <div className="flex flex-col p-6">
              <ProductChips product={product} />
              <DialogTitle className="mt-4 font-display text-2xl leading-snug font-semibold text-heading" dir="ltr">{product.name}</DialogTitle>
              <DialogDescription className="mt-1 text-base font-semibold text-accent-foreground" dir="ltr">
                {product.generic} · {product.strength}
              </DialogDescription>
              <dl className="mt-5 divide-y border-y text-sm">
                {manufacturer && (
                  <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2.5">
                    <dt className="text-muted-foreground">{tr(ui.field.manufacturer)}</dt>
                    <dd className="font-semibold text-heading"><bdi dir="ltr">{manufacturer.name}</bdi> · {tr(countries[manufacturer.country])}</dd>
                  </div>
                )}
                <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2.5">
                  <dt className="text-muted-foreground">{tr(ui.field.packaging)}</dt>
                  <dd className="font-semibold text-heading">{tr(product.packaging)}</dd>
                </div>
                <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2.5">
                  <dt className="text-muted-foreground">{tr(ui.field.price)}</dt>
                  <dd className="font-semibold text-heading">{tr(ui.field.onRequest)}</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/products/$slug" params={{ slug: product.slug }} className="btn btn-brand">
                  {tr(ui.cta.viewDetails)}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <Link to="/contact" search={{ type: "product", product: product.slug }} className="btn btn-outline">
                  {tr(ui.product.askAbout)}
                </Link>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}
