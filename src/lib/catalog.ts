import { getManufacturer } from "@/data/catalog";
import type { Product } from "@/data/types";

export interface CatalogFilters {
  q: string;
  category: string[];
  manufacturer: string[];
  form: string[];
  country: string[];
  sort: string;
}

export const PAGE_SIZE = 9;

/** Categories visitors see: only those holding at least one published product. */
export const visibleCategories = <C extends { id: string }>(all: C[], list: Product[]): C[] =>
  all.filter((c) => list.some((p) => p.category === c.id));

const has = (list: string[], value: string | undefined) =>
  list.length === 0 || (value !== undefined && list.includes(value));

/** Filters work together: a product must match every active filter and the search text. */
export function filterProducts(all: Product[], f: CatalogFilters): Product[] {
  const q = f.q.trim().toLowerCase();
  const result = all.filter((p) => {
    const m = getManufacturer(p.manufacturerId);
    if (!has(f.category, p.category)) return false;
    if (!has(f.manufacturer, p.manufacturerId)) return false;
    if (!has(f.form, p.form)) return false;
    if (!has(f.country, m?.country)) return false;
    if (!q) return true;
    const haystack = [p.name, p.generic, p.brand, p.code, p.strength, m?.name ?? "", m?.legalName ?? "", ...p.activeIngredients]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
  return sortProducts(result, f.sort);
}

export function sortProducts(list: Product[], sort: string): Product[] {
  const copy = [...list];
  switch (sort) {
    case "newest":
      return copy.sort((a, b) => b.order - a.order);
    case "az":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "za":
      return copy.sort((a, b) => b.name.localeCompare(a.name));
    default:
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured) || b.order - a.order);
  }
}
