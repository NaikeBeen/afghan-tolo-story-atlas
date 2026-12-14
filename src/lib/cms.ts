import { queryOptions, useQuery } from "@tanstack/react-query";
import type { L } from "@/data/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { TABLE_ORDER, VISIBLE_WHEN, type PublicTable } from "./cms.schema";
import { getPublishedMediaUrl } from "./forms.functions";
import { useI18n } from "./i18n";

/** Text entered in the management panel; any language may still be empty. */
export type Tx = Partial<L> | null | undefined;

interface Base { id: string; sort_order: number }
export interface CompanyDocument extends Base { title: Tx; category: string; issuing_authority: Tx; issue_date: string | null; expiry_date: string | null; description: Tx; language: string; file_path: string | null; is_sample: boolean }
export interface Department extends Base { name: Tx }
export interface StaffMember extends Base { name: Tx; job_title: Tx; department_id: string | null; parent_id: string | null; level: string; status: string; responsibilities: Tx; bio: Tx; email: string | null; phone: string | null; photo_path: string | null }
export interface Zone extends Base { name: Tx; description: Tx; manager_name: string | null; contact: string | null; status: string; color: string | null; center_province_id: string | null }
export interface Province extends Base { name: Tx; zone_id: string | null; status: string; representative: string | null; contact: string | null; coverage: Tx }
export interface DistributionLocation extends Base { province_id: string | null; city: Tx; address: Tx; office_type: string; representative: string | null; manager: string | null; contact: string | null; status: string }
export interface Client extends Base { name: Tx; category: string; description: Tx; website: string | null; logo_path: string | null; country: string | null; partnership_type: string | null; is_sample: boolean }
export interface Testimonial extends Base { author: string; position: Tx; organization: string | null; quote: Tx; photo_path: string | null }
export interface EventItem extends Base { title: Tx; category: string; event_date: string | null; location: Tx; description: Tx; registration_info: Tx; image_path: string | null; gallery_paths: string[] | null }
export interface NewsArticle extends Base { slug: string; title: Tx; excerpt: Tx; body: Tx; category: string; author: string | null; image_path: string | null; published_at: string; gallery_paths: string[] | null; featured: boolean }
export interface Vacancy extends Base { title: Tx; department: Tx; location: Tx; employment_type: string; description: Tx; requirements: Tx; deadline: string | null }
export interface ContentBlock extends Base { page: string; title: Tx; body: Tx }
export interface SiteSetting { key: string; value: string }

interface Tables {
  company_documents: CompanyDocument; departments: Department; staff_members: StaffMember; commercial_zones: Zone;
  provinces: Province; distribution_locations: DistributionLocation; clients: Client; testimonials: Testimonial;
  events: EventItem; news_articles: NewsArticle; job_vacancies: Vacancy; content_blocks: ContentBlock; site_settings: SiteSetting;
}

/** How long a read may take before the page shows an error with a retry button. */
export const READ_TIMEOUT_MS = 12_000;

/**
 * Reads the rows visitors may see, straight from the browser with the public key.
 * The database decides what is visible; the filters below also hide drafts from signed-in staff.
 */
export async function readPublic<T extends PublicTable>(table: T, slug?: string): Promise<Tables[T][]> {
  const order = TABLE_ORDER[table] ?? { column: "sort_order", ascending: true };
  let query = (supabase as unknown as SupabaseClient).from(table).select("*");
  for (const column of VISIBLE_WHEN[table] ?? []) query = query.eq(column, true);
  if (table === "company_documents") query = query.or("verified.eq.true,is_sample.eq.true");
  if (table === "news_articles") query = query.lte("published_at", new Date().toISOString());
  if (slug) query = query.eq("slug", slug);
  const { data, error } = await query.order(order.column, { ascending: order.ascending }).limit(500).abortSignal(AbortSignal.timeout(READ_TIMEOUT_MS)).retry(false);
  if (error) throw new Error(`${table} could not be read: ${error.message}`);
  return (data ?? []) as Tables[T][];
}

export const contentQuery = <T extends PublicTable>(table: T) =>
  queryOptions({
    queryKey: ["content", table],
    queryFn: () => readPublic(table),
    staleTime: 60_000,
    // One quick second attempt; the client's own slower retries are off so a failure shows within seconds.
    retry: 1,
    retryDelay: 800,
  });

/**
 * Published rows of a content table. Empty until the company adds content in the panel.
 * `loading` ends when the read completes, fails or times out; `failed` offers `retry`.
 */
export function useContent<T extends PublicTable>(table: T) {
  const query = useQuery(contentQuery(table));
  return { rows: query.data ?? [], loading: query.isPending, failed: query.isError, retry: () => void query.refetch() };
}

/** Contact details and other values the company entered in the panel; unset keys return "". */
export function useSettings() {
  const map = new Map(useContent("site_settings").rows.map((r) => [r.key, r.value.trim()]));
  return (key: string) => map.get(key) ?? "";
}

/** Social networks shown on the site, in display order. */
export const SOCIAL_KEYS = ["facebook", "instagram", "linkedin", "tiktok", "youtube"] as const;
export const isHttps = (value: string) => /^https:\/\/[^\s]+$/.test(value);
/** Only links to Google Maps are accepted as the office directions link. */
export const isMapLink = (value: string) => /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\/?[^\s]*$/.test(value);

/** Picks the visitor's language, falling back to another language that has text. */
export function useTx() {
  const { lang } = useI18n();
  return (text: Tx) => text?.[lang] || text?.en || text?.fa || text?.ps || "";
}

/** Formats a stored date for the visitor's language. */
export function useDate() {
  const { lang } = useI18n();
  const locale = lang === "en" ? "en-GB" : lang === "fa" ? "fa-AF" : "ps-AF";
  return (value: string | null | undefined) => {
    if (!value) return "";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(d);
  };
}

/** Temporary address of a published image kept in storage. */
export function useMediaUrl(path: string | null | undefined) {
  const query = useQuery({
    queryKey: ["media", path],
    enabled: !!path,
    staleTime: 4 * 60_000,
    queryFn: async () => {
      const { url } = await getPublishedMediaUrl({ data: { path: path ?? "" } });
      return url;
    },
  });
  return query.data ?? null;
}

/** Days before expiry at which a document is flagged as expiring soon. */
export const EXPIRY_SOON_DAYS = 90;
export function expiryState(expiry: string | null, today = new Date()): "none" | "valid" | "expiring" | "expired" {
  if (!expiry) return "none";
  const days = (new Date(expiry).getTime() - today.getTime()) / 86_400_000;
  return days < 0 ? "expired" : days <= EXPIRY_SOON_DAYS ? "expiring" : "valid";
}
