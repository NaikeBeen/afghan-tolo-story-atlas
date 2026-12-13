export type Lang = "en" | "fa" | "ps";
/** A piece of text in the three site languages. */
export type L = Record<Lang, string>;
export const l = (en: string, fa: string, ps: string): L => ({ en, fa, ps });

export type CategoryId =
  | "analgesics"
  | "antibiotics"
  | "antifungal"
  | "cardiovascular"
  | "multivitamins"
  | "uncategorized";

export interface Category {
  id: CategoryId;
  name: L;
  blurb: L;
}

export type CountryId = "russia" | "egypt" | "turkey";

export interface Manufacturer {
  id: string;
  name: string;
  legalName?: string;
  country: CountryId;
  description: L;
  focus: L;
}

export type FormId = "tablet" | "injection";

export interface Product {
  slug: string;
  code: string;
  name: string;
  /** International non-proprietary (generic) name. */
  generic: string;
  activeIngredients: string[];
  strength: string;
  form: FormId;
  formLabel: L;
  packaging: L;
  category: CategoryId;
  manufacturerId: string;
  brand: string;
  description: L;
  image?: string;
  /** How the product photo should be staged. */
  imageStage?: "white" | "black" | "photo";
  /** Optional verified details; shown only when supplied. */
  registration?: string;
  storage?: L;
  specs?: { label: L; value: L }[];
  featured: boolean;
  /** Higher = added to the catalog more recently. */
  order: number;
}

export interface Leader {
  id: string;
  name: L;
  role: L;
  department: L;
  initials: string;
  messageTitle: L;
  message: L[];
  signoff: L;
}

export interface Service {
  id: string;
  icon: string;
  title: L;
  short: L;
  detail: L;
  /** An activity beside the main business of importing and distributing medicines. */
  additional?: boolean;
}
