import { products } from "@/data/catalog";
import type { Product } from "@/data/types";

// Catalog service layer. Pages read products through these functions, so the
// local data can later be swapped for the Laravel REST API in one place:
// set VITE_API_BASE_URL and replace the bodies with apiGet("/products") etc.

const API_BASE_URL: string | undefined = import.meta.env["VITE_API_BASE_URL"];

export async function apiGet<T>(path: string): Promise<T> {
  if (!API_BASE_URL) throw new Error("VITE_API_BASE_URL is not configured");
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return (await res.json()) as T;
}

export async function fetchProducts(): Promise<Product[]> {
  return products;
}

export async function fetchProduct(slug: string): Promise<Product | undefined> {
  return products.find((p) => p.slug === slug);
}
