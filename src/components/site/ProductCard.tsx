import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, FlaskConical, Scale } from "lucide-react";
import { toast } from "sonner";
import { countries, getCategory, getManufacturer } from "@/data/catalog";
import type { Product } from "@/data/types";
import { ui } from "@/data/ui";
import { useCompare } from "@/lib/compare";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The product photo on its stage; products without a photo get a typographic tile. */
export function ProductImage({ product, className, eager = false }: { product: Product; className?: string; eager?: boolean }) {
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
    <div className={cn("overflow-hidden", stage === "black" ? "bg-stage-dark" : "bg-stage", className)}>
      <img
        src={product.image}
        alt={`${product.name} — ${product.generic}`}
        loading={eager ? "eager" : "lazy"}
        {...(eager ? { fetchPriority: "high" as const } : {})}
        className={cn(
          "size-full transition-transform duration-500 group-hover:scale-105",
          stage === "photo" ? "object-cover" : "object-contain p-4",
        )}
      />
    </div>
  );
}

export function CompareButton({ slug, className }: { slug: string; className?: string }) {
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
        active ? "border-brand bg-brand-soft text-accent-foreground" : "border-input text-muted-foreground hover:border-brand hover:text-heading",
        className,
      )}
    >
      {active ? <Check className="size-4" aria-hidden="true" /> : <Scale className="size-4" aria-hidden="true" />}
      {tr(active ? ui.compare.added : ui.compare.add)}
    </button>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { tr } = useI18n();
  const manufacturer = getManufacturer(product.manufacturerId);
  const category = getCategory(product.category);
  return (
    <article className="group card-lift flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-soft">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="relative block" tabIndex={-1} aria-hidden="true">
        <ProductImage product={product} className="aspect-4/3" />
        {category && (
          <span className="absolute start-4 top-4 rounded-full bg-ink px-3 py-1 text-xs font-bold text-ink-foreground">{tr(category.name)}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold tracking-wider text-accent-foreground uppercase" dir="ltr">
          {manufacturer?.name}
          {manufacturer && <span className="text-muted-foreground"> · {tr(countries[manufacturer.country])}</span>}
        </p>
        <h3 className="mt-2 text-xl leading-snug font-semibold" dir="ltr">
          <Link to="/products/$slug" params={{ slug: product.slug }} className="hover:text-accent-foreground">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground" dir="ltr">{product.generic}</p>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">{tr(ui.field.strength)}</dt>
            <dd className="font-semibold text-heading" dir="ltr">{product.strength}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{tr(ui.field.packaging)}</dt>
            <dd className="font-semibold text-heading">{tr(product.packaging)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">{tr(ui.field.form)}</dt>
            <dd className="font-semibold text-heading">{tr(product.formLabel)}</dd>
          </div>
        </dl>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <CompareButton slug={product.slug} />
          <Link to="/products/$slug" params={{ slug: product.slug }} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-heading hover:text-accent-foreground">
            {tr(ui.cta.viewDetails)}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
