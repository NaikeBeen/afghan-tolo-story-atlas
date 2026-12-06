import { HeartPulse, LayoutGrid, Leaf, Package, Pill, ShieldPlus, Syringe, Tablets, Zap, type LucideIcon } from "lucide-react";
import type { CategoryId, CountryId, FormId } from "@/data/types";

/** One icon per catalog category, dosage form and country, shared by the catalog and product pages. */
export const categoryIcons: Record<CategoryId, LucideIcon> = {
  analgesics: Zap,
  antibiotics: Pill,
  antifungal: ShieldPlus,
  cardiovascular: HeartPulse,
  multivitamins: Leaf,
  uncategorized: Package,
};

export const AllIcon = LayoutGrid;

export const formIcons: Record<FormId, LucideIcon> = {
  tablet: Tablets,
  injection: Syringe,
};

export const countryCodes: Record<CountryId, string> = { russia: "RU", egypt: "EG", turkey: "TR" };
