import { describe, expect, it } from "vitest";
import { products } from "@/data/catalog";
import { filterProducts } from "@/lib/catalog";

const base = { q: "", category: [], manufacturer: [], form: [], country: [], sort: "featured" };

describe("catalog filters", () => {
  it("supports homepage medicine categories without including other categories", () => {
    expect(filterProducts(products, { ...base, category: ["cardiovascular"] }).map((p) => p.slug)).toEqual(["losartan-50mg"]);
    expect(filterProducts(products, { ...base, category: ["antibiotics"] })).toHaveLength(5);
    expect(filterProducts(products, { ...base, category: ["analgesics"] })).toEqual([]);
  });
  it("combines filters: only products matching every active filter remain", () => {
    const result = filterProducts(products, { ...base, category: ["antibiotics"], country: ["egypt"] });
    expect(result.map((p) => p.slug).sort()).toEqual(["rame-zithro-500mg", "rivaclav-625mg"]);
  });

  it("searches by generic name, manufacturer and product code", () => {
    expect(filterProducts(products, { ...base, q: "meropenem" }).map((p) => p.slug)).toEqual(["farmameropen-1g"]);
    expect(filterProducts(products, { ...base, q: "riva" }).map((p) => p.slug)).toEqual(["rivaclav-625mg"]);
    expect(filterProducts(products, { ...base, q: "AT-PS-002" }).map((p) => p.slug)).toEqual(["losartan-50mg"]);
  });
});
